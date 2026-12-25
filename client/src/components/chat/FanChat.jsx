import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  MessageCircle,
  Send,
  ShieldCheck,
  LoaderCircle,
  LockKeyhole,
  RefreshCw,
  Users,
} from "lucide-react";

import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import { useAuth } from "../../hooks/useAuth";

import {
  sendChatMessage,
} from "../../services/chatService";

const formatTime = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function FanChat({
  matchId,
  messages = [],
  loading = false,
  error = "",
  connectionStatus,
  onRefresh,
  onMessageSent,
}) {
  const {
    user,
    isAuthenticated,
    loading: authLoading,
  } = useAuth();

  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const scrollRef = useRef(null);
  const autoScrollRef = useRef(true);

  const connected =
    connectionStatus === "connected";

  // Scroll to latest messages if the user is near the bottom
  useEffect(() => {
    if (scrollRef.current && autoScrollRef.current) {
      scrollRef.current.scrollTop =
        scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleScroll = () => {
    const container = scrollRef.current;

    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight -
      container.scrollTop -
      container.clientHeight;

    autoScrollRef.current =
      distanceFromBottom < 80;
  };

  const handleSend = async (event) => {
    event.preventDefault();

    const message = text.trim();

    if (
      !message ||
      sending ||
      !isAuthenticated ||
      !connected
    ) {
      return;
    }

    if (message.length > 300) {
      setSendError(
        "Messages cannot exceed 300 characters."
      );

      return;
    }

    setSending(true);
    setSendError("");

    try {
      const response = await sendChatMessage(
        matchId,
        message
      );

      autoScrollRef.current = true;

      // Merge API response with WebSocket messages
      if (response.chat) {
        onMessageSent?.(response.chat);
      }

      setText("");

    } catch (error) {
      const status = error.response?.status;

      let message =
        error.response?.data?.message ||
        "Unable to send message.";

      if (status === 422) {
        message =
          "Your message was blocked by moderation. Please keep the discussion respectful.";
      }

      if (status === 429) {
        message =
          "Too many messages. Please wait a few seconds.";
      }

      if (status === 503) {
        message =
          "AI moderation is temporarily unavailable. Please try again later.";
      }

      if (status === 401) {
        message =
          "Your session has expired. Please sign in again.";
      }

      setSendError(message);
      toast.error(message);

    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="chat"
      className="glass-card soft-glow p-5 md:p-6"
    >

      {/* Heading */}

      <div className="flex items-center
        justify-between gap-3 mb-5">

        <div className="flex items-center gap-3">

          <div className="w-11 h-11 rounded-xl
            bg-[#86B8B5]/10 flex items-center
            justify-center shrink-0">

            <MessageCircle
              size={22}
              className="text-[#86B8B5]"
            />

          </div>

          <div>

            <h2 className="page-title text-xl">
              Fan Zone
            </h2>

            <p className="text-xs text-[#A5A4B2] mt-1">
              Cricket is better together
            </p>

          </div>

        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          aria-label="Refresh chat"
          className="p-2 rounded-lg
            text-[#A5A4B2] hover:bg-white/5
            disabled:opacity-50"
        >

          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />

        </button>

      </div>

      {/* Moderation notice */}

      <div className="flex items-center gap-2
        rounded-xl bg-[#A3BFA8]/10
        text-[#A3BFA8] px-3 py-3 mb-4">

        <ShieldCheck
          size={17}
          className="shrink-0"
        />

        <p className="text-xs leading-5">
          AI-moderated community.
          Keep conversations respectful.
        </p>

      </div>

      {/* Connection indicator */}

      <div className="flex items-center
        justify-between mb-3">

        <span className="flex items-center gap-2
          text-xs text-[#A5A4B2]">

          <Users size={15} />

          Match discussion

        </span>

        <span
          role="status"
          className={`text-xs ${
            connected
              ? "text-[#A3BFA8]"
              : "text-[#E5B9A5]"
          }`}
        >

          {connected ? "● Live" : "● Reconnecting"}

        </span>

      </div>

      {/* History error */}

      {error && (

        <div
          role="alert"
          className="rounded-xl p-3 mb-3
            bg-[#E5A5AE]/10
            text-[#E5A5AE] text-xs"
        >

          {error}

          <button
            type="button"
            onClick={onRefresh}
            className="block underline mt-2"
          >
            Retry
          </button>

        </div>

      )}

      {/* Chat messages */}

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        role="log"
        aria-label="Fan chat messages"
        aria-live="polite"
        tabIndex={0}
        className="h-[350px] overflow-y-auto
          rounded-xl bg-[#171923]/60
          border border-white/5
          p-4 space-y-4"
      >

        {loading && messages.length === 0 && (

          <div
            role="status"
            className="flex flex-col items-center
              justify-center h-full gap-3"
          >

            <LoaderCircle
              size={25}
              className="animate-spin text-[#B8A5D6]"
            />

            <p className="text-xs text-[#A5A4B2]">
              Loading conversation...
            </p>

          </div>

        )}

        {!loading && !error && messages.length === 0 && (

          <div className="flex flex-col
            items-center justify-center
            h-full text-center">

            <MessageCircle
              size={35}
              className="text-[#A5A4B2] mb-3"
            />

            <h3 className="text-sm font-semibold">
              Start the conversation
            </h3>

            <p className="text-xs text-[#A5A4B2]
              mt-2 leading-5">

              Share your thoughts about the match.

            </p>

          </div>

        )}

        {messages.map((message) => {
          const ownMessage =
            Boolean(user) &&
            String(message.userId) ===
              String(user.id || user._id);

          return (
            <article
              key={message._id || message.id}
              className={`flex items-start gap-3 ${
                ownMessage
                  ? "flex-row-reverse"
                  : ""
              }`}
            >

              {/* Avatar */}

              <div
                className={`w-9 h-9 rounded-xl
                  flex items-center justify-center
                  text-xs font-bold shrink-0
                  ${
                    ownMessage
                      ? "bg-[#B8A5D6]/15 text-[#B8A5D6]"
                      : "bg-[#86B8B5]/15 text-[#86B8B5]"
                  }`}
              >

                {message.name
                  ?.charAt(0)
                  .toUpperCase() || "F"}

              </div>

              <div className="max-w-[80%] min-w-0">

                {/* Sender information */}

                <div
                  className={`flex flex-wrap
                    items-center gap-2 mb-1 ${
                      ownMessage ? "justify-end" : ""
                    }`}
                >

                  <span className="text-xs font-semibold">

                    {ownMessage
                      ? "You"
                      : message.name || "Cricket fan"}

                  </span>

                  <span className="text-[10px]
                    text-[#A5A4B2]">

                    {formatTime(message.createdAt)}

                  </span>

                </div>

                {/* Message bubble */}

                <div
                  className={`rounded-xl px-4 py-3
                    text-sm leading-6 break-words
                    whitespace-pre-wrap
                    ${
                      ownMessage
                        ? "bg-[#B8A5D6]/15 text-[#F0EDF4]"
                        : "bg-[#282C3B] text-[#F0EDF4]"
                    }`}
                >

                  {message.text}

                </div>

              </div>

            </article>
          );
        })}

      </div>

      {/* Authentication and message composer */}

      {authLoading ? (

        <p
          role="status"
          className="text-xs text-[#A5A4B2] mt-4"
        >
          Checking your account...
        </p>

      ) : !isAuthenticated ? (

        <div className="flex flex-wrap items-center
          justify-between gap-3
          bg-[#282C3B] rounded-xl p-4 mt-4">

          <div className="flex items-center gap-2">

            <LockKeyhole
              size={17}
              className="text-[#B8A5D6]"
            />

            <p className="text-xs text-[#A5A4B2]">
              Sign in to join the discussion.
            </p>

          </div>

          <Link
            to="/login"
            className="rounded-lg bg-[#B8A5D6]
              text-[#171923] px-4 py-2
              text-xs font-semibold"
          >

            Sign in

          </Link>

        </div>

      ) : (

        <form
          onSubmit={handleSend}
          className="mt-4"
        >

          <label
            htmlFor="fan-chat-message"
            className="sr-only"
          >
            Write a chat message
          </label>

          <div className="flex items-center gap-2">

            <input
              id="fan-chat-message"
              type="text"
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                setSendError("");
              }}
              maxLength={300}
              disabled={sending || !connected}
              placeholder="Share your thoughts..."
              autoComplete="off"
              className="flex-1 min-w-0
                rounded-xl bg-[#171923]
                border border-[#414354]
                px-4 py-3 text-sm
                text-[#F0EDF4]
                placeholder:text-[#A5A4B2]
                outline-none
                focus:border-[#B8A5D6]
                disabled:opacity-50"
            />

            <button
              type="submit"
              aria-label="Send message"
              disabled={
                !text.trim() ||
                sending ||
                !connected
              }
              className="w-12 h-12 shrink-0
                rounded-xl bg-[#B8A5D6]
                text-[#171923]
                flex items-center justify-center
                hover:bg-[#C8B9E0]
                disabled:opacity-40
                disabled:cursor-not-allowed"
            >

              {sending ? (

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
            justify-between gap-3 mt-2">

            <p
              role="status"
              className="text-[10px] text-[#A5A4B2]"
            >

              {sending
                ? "Checking message with AI..."
                : "Maximum 5 messages per 10 seconds"}

            </p>

            <span className="text-[10px]
              text-[#A5A4B2]">

              {text.length}/300

            </span>

          </div>

          {sendError && (

            <p
              role="alert"
              className="text-xs text-[#E5A5AE]
                mt-3 leading-5"
            >

              {sendError}

            </p>

          )}

          {!connected && (

            <p className="text-xs
              text-[#E5B9A5] mt-3">

              Sending is disabled until the
              live connection is restored.

            </p>

          )}

        </form>

      )}

    </section>
  );
}