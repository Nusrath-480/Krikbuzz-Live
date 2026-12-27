import { useState, useRef, useEffect } from "react";

import {
  Sparkles,
  Send,
  Bot,
  UserRound,
  LoaderCircle,
  ShieldCheck,
  MessageSquare,
  Trash2,
  ArrowUpRight,
  Mic,
  MicOff,
} from "lucide-react";

import { askMatch } from "../../services/askService";

const suggestedQuestions = [
  "What is the current score?",
  "Who is the highest run scorer?",
  "What is the current run rate?",
  "Who has taken the most wickets?",
];

export default function AskMatch({
  matchId,
  connectionStatus,
}) {
  const [question, setQuestion] = useState("");
  const [conversation, setConversation] = useState([]);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const [listening, setListening] = useState(false);
const recognitionRef = useRef(null);

const SpeechRecognition =
  typeof window !== "undefined"
    ? window.SpeechRecognition ||
      window.webkitSpeechRecognition
    : null;

const voiceSupported = Boolean(SpeechRecognition);

useEffect(() => {
  return () => {
    const recognition = recognitionRef.current;

    if (recognition) {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      recognition.abort();
      recognitionRef.current = null;
    }
  };
}, []);

  const connected =
    connectionStatus === "connected";
    const toggleVoiceInput = () => {
  if (recognitionRef.current) {
    recognitionRef.current.stop();
    return;
  }

  if (!connected || asking) return;

  if (!SpeechRecognition) {
    setError(
      "Voice input is not supported in this browser. Please type your question."
    );
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = "en-IN";
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    setListening(true);
    setError("");
  };

  recognition.onresult = (event) => {
    const transcript =
      event.results[0][0].transcript.trim();

    setQuestion(transcript.slice(0, 300));
  };

  recognition.onerror = (event) => {
    const messages = {
      "not-allowed":
        "Microphone permission denied. Please allow microphone access.",
      "no-speech":
        "No speech detected. Please try again.",
      "audio-capture":
        "No microphone was detected.",
      network:
        "Voice recognition requires a working connection.",
    };

    if (event.error !== "aborted") {
      setError(
        messages[event.error] ||
          "Voice recognition failed. Please try again."
      );
    }
  };

  recognition.onend = () => {
    setListening(false);
    recognitionRef.current = null;
  };

  recognitionRef.current = recognition;

  try {
    recognition.start();
  } catch {
    recognitionRef.current = null;
    setListening(false);
    setError("Unable to start voice recognition.");
  }
};

  const handleAsk = async (value) => {
    const text = value.trim();

    if (
      text.length < 3 ||
      text.length > 300 ||
      asking ||
      !connected
    ) {
      return;
    }

    setAsking(true);
    setError("");
    setQuestion("");

    const id = crypto.randomUUID();

    setConversation((previous) =>
      [
        ...previous,
        {
          id,
          question: text,
          answer: null,
          status: "loading",
        },
      ].slice(-10)
    );

    try {
      const response = await askMatch(
        matchId,
        text
      );

      if (
        typeof response.answer !== "string" ||
        !response.answer.trim()
      ) {
        throw new Error("Invalid AI response.");
      }

      setConversation((previous) =>
        previous.map((item) =>
          item.id === id
            ? {
                ...item,
                answer: response.answer,
                status: "completed",
              }
            : item
        )
      );

    } catch (error) {
      const status = error.response?.status;

      let message =
        error.response?.data?.message ||
        "Unable to answer your question. Please try again.";

      if (status === 429) {
        message =
          "Too many questions. Please wait before asking again.";
      }

      if (status === 503) {
        message =
          "The AI assistant is temporarily unavailable. Please try again later.";
      }

      setError(message);
      setQuestion(text);

      setConversation((previous) =>
        previous.map((item) =>
          item.id === id
            ? {
                ...item,
                status: "failed",
                answer: message,
              }
            : item
        )
      );

    } finally {
      setAsking(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    handleAsk(question);
  };

  const clearConversation = () => {
    if (asking) return;

    setConversation([]);
    setQuestion("");
    setError("");
  };

  return (
    <section
      id="ask-match"
      className="glass-card soft-glow p-5 md:p-6"
    >

      {/* Heading */}

      <div className="flex items-center
        justify-between gap-3 mb-5">

        <div className="flex items-center gap-3">

          <div className="w-11 h-11 rounded-xl
            bg-[#B8A5D6]/15 flex items-center
            justify-center shrink-0">

            <Sparkles
              size={23}
              className="text-[#B8A5D6]"
            />

          </div>

          <div>

            <h2 className="page-title text-xl">
              Ask the Match
            </h2>

            <p className="text-xs text-[#A5A4B2] mt-1">
              Your intelligent cricket companion
            </p>

          </div>

        </div>

        <span className="flex items-center gap-1
          rounded-full px-3 py-1.5 text-[10px]
          bg-[#B8A5D6]/10 text-[#B8A5D6]">

          <Sparkles size={12} />
          AI

        </span>

      </div>

      {/* Grounding notice */}

      <div className="flex items-start gap-2
        rounded-xl bg-[#A3BFA8]/10
        text-[#A3BFA8] p-3 mb-5">

        <ShieldCheck
          size={18}
          className="shrink-0 mt-0.5"
        />

        <p className="text-xs leading-5">
          Answers are based on stored match data.
          Information may change as the match progresses.
        </p>

      </div>

      {/* Welcome message */}

      {conversation.length === 0 && (

        <div className="rounded-xl
          bg-[#171923]/60 border border-white/5
          p-5 text-center mb-5">

          <div className="w-14 h-14 mx-auto
            rounded-2xl bg-[#B8A5D6]/10
            flex items-center justify-center mb-4">

            <Bot
              size={30}
              className="text-[#B8A5D6]"
            />

          </div>

          <h3 className="font-semibold text-sm">
            Curious about the match?
          </h3>

          <p className="text-xs text-[#A5A4B2]
            leading-6 mt-2">

            Ask about scores, players, wickets,
            run rates or match statistics.

          </p>

        </div>

      )}

      {/* Suggested questions */}

      <div className="mb-5">

        <p className="text-xs font-semibold
          text-[#A5A4B2] mb-3">

          Suggested questions

        </p>

        <div className="grid grid-cols-1
          sm:grid-cols-2 gap-2">

          {suggestedQuestions.map((item) => (

            <button
              key={item}
              type="button"
              disabled={asking || !connected}
              onClick={() => handleAsk(item)}
              className="flex items-center
                justify-between gap-2 text-left
                rounded-xl border border-[#414354]
                bg-[#171923]/50 p-3 text-xs
                text-[#A5A4B2]
                hover:border-[#B8A5D6]
                hover:text-[#B8A5D6]
                transition disabled:opacity-40"
            >

              <span>{item}</span>

              <ArrowUpRight
                size={14}
                className="shrink-0"
              />

            </button>

          ))}

        </div>

      </div>

      {/* Conversation history */}

      {conversation.length > 0 && (

        <div className="mb-5">

          <div className="flex items-center
            justify-between mb-3">

            <span className="flex items-center gap-2
              text-xs text-[#A5A4B2]">

              <MessageSquare size={14} />

              Conversation

            </span>

            <button
              type="button"
              onClick={clearConversation}
              disabled={asking}
              className="flex items-center gap-1
                text-xs text-[#A5A4B2]
                hover:text-[#E5A5AE]
                disabled:opacity-40"
            >

              <Trash2 size={13} />
              Clear

            </button>

          </div>

          <div
            role="log"
            aria-label="AI match conversation"
            aria-live="polite"
            tabIndex={0}
            className="max-h-[450px] overflow-y-auto
              space-y-5 pr-1"
          >

            {conversation.map((item) => (

              <article
                key={item.id}
                className="space-y-3"
              >

                {/* User question */}

                <div className="flex items-start
                  justify-end gap-3">

                  <div className="max-w-[85%]
                    min-w-0 rounded-xl
                    bg-[#B8A5D6]/10 p-3">

                    <p className="text-xs
                      text-[#B8A5D6] font-semibold
                      mb-1">

                      You

                    </p>

                    <p className="text-sm
                      break-words leading-6">

                      {item.question}

                    </p>

                  </div>

                  <div className="w-9 h-9
                    rounded-xl bg-[#B8A5D6]/15
                    flex items-center
                    justify-center shrink-0">

                    <UserRound
                      size={17}
                      className="text-[#B8A5D6]"
                    />

                  </div>

                </div>

                {/* AI answer */}

                <div className="flex items-start gap-3">

                  <div className="w-9 h-9
                    rounded-xl bg-[#86B8B5]/15
                    flex items-center
                    justify-center shrink-0">

                    <Bot
                      size={19}
                      className="text-[#86B8B5]"
                    />

                  </div>

                  <div className="flex-1 min-w-0
                    rounded-xl bg-[#171923]/60
                    border border-white/5 p-4">

                    <p className="flex items-center
                      gap-1 text-xs font-semibold
                      text-[#86B8B5] mb-2">

                      <Sparkles size={12} />
                      Krikbuzz AI

                    </p>

                    {item.status === "loading" ? (

                      <div
                        role="status"
                        className="flex items-center gap-2
                          text-xs text-[#A5A4B2]"
                      >

                        <LoaderCircle
                          size={16}
                          className="animate-spin"
                        />

                        Analyzing match data...

                      </div>

                    ) : (

                      <p className={`text-sm leading-6
                        whitespace-pre-wrap break-words
                        ${
                          item.status === "failed"
                            ? "text-[#E5A5AE]"
                            : "text-[#F0EDF4]"
                        }`}>

                        {item.answer}

                      </p>

                    )}

                  </div>

                </div>

              </article>

            ))}

          </div>

        </div>

      )}

      {/* Question input */}

      <form onSubmit={handleSubmit}>

        <label
          htmlFor="ask-match-question"
          className="sr-only"
        >

          Ask a question about the match

        </label>

        <div className="flex items-center gap-2">

          <input
            id="ask-match-question"
            type="text"
            value={question}
            onChange={(event) => {
              setQuestion(event.target.value);
              setError("");
            }}
            maxLength={300}
            disabled={asking || !connected}
            placeholder="Ask anything about the match..."
            autoComplete="off"
            className="flex-1 min-w-0 rounded-xl
              bg-[#171923] border border-[#414354]
              px-4 py-3 text-sm text-[#F0EDF4]
              placeholder:text-[#A5A4B2]
              outline-none
              focus:border-[#B8A5D6]
              disabled:opacity-50"
          />
          <button
  type="button"
  onClick={toggleVoiceInput}
  disabled={
    !voiceSupported ||
    (!listening && (asking || !connected))
  }
  aria-label={
    listening ? "Stop listening" : "Ask using voice"
  }
  aria-pressed={listening}
  title={
    !voiceSupported
      ? "Voice input unavailable in this browser"
      : listening
        ? "Stop listening"
        : "Speak your question"
  }
  className={`w-12 h-12 rounded-xl shrink-0
    flex items-center justify-center
    border transition disabled:opacity-40
    ${
      listening
        ? "bg-[#E5A5AE]/20 text-[#E5A5AE] border-[#E5A5AE] animate-pulse"
        : "bg-[#171923] text-[#B8A5D6] border-[#414354] hover:border-[#B8A5D6]"
    }`}
>
  {listening ? <MicOff size={19} /> : <Mic size={19} />}
</button>

          <button
            type="submit"
            aria-label="Ask AI"
            disabled={
              question.trim().length < 3 ||
              asking ||
              !connected
            }
            className="w-12 h-12 rounded-xl
              shrink-0 bg-[#B8A5D6]
              text-[#171923] flex items-center
              justify-center hover:bg-[#C8B9E0]
              disabled:opacity-40
              disabled:cursor-not-allowed"
          >

            {asking ? (

              <LoaderCircle
                size={19}
                className="animate-spin"
              />

            ) : (

              <Send size={19} />

            )}

          </button>

        </div>

        <div className="flex items-center
          justify-between gap-2 mt-3">

          <p className="text-[10px] text-[#A5A4B2]">

            {asking
              ? "Generating your answer..."
              : "Maximum 5 questions per minute"}

          </p>

          <span className="text-[10px]
            text-[#A5A4B2]">

            {question.length}/300

          </span>

        </div>

      </form>
      {listening && (
  <p
    role="status"
    className="text-xs text-[#E5A5AE] mt-3"
  >
    Listening... Speak your cricket question.
  </p>
)}

{!voiceSupported && (
  <p className="text-xs text-[#A5A4B2] mt-3">
    Voice input is unavailable in this browser.
    You can still type your questions.
  </p>
)}

      {error && (

        <p
          role="alert"
          className="text-xs text-[#E5A5AE]
            leading-5 mt-3"
        >

          {error}

        </p>

      )}

      {!connected && (

        <p
          role="status"
          className="text-xs text-[#E5B9A5] mt-3"
        >

          Waiting for the live match connection.

        </p>

      )}

      {/* Footer */}

      <div className="border-t border-white/5
        mt-5 pt-4">

        <p className="text-[10px] text-[#A5A4B2]
          text-center leading-5">

          AI-generated answers may contain errors.
          Refer to the live scoreboard for official
          demo match statistics.

        </p>

      </div>

    </section>
  );
}