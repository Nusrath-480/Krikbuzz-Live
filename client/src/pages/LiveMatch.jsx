import {
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";

import {
  ArrowLeft,
  RefreshCw,
  Zap,
} from "lucide-react";

import { Link } from "react-router-dom";
import toast from "react-hot-toast";

// Match components
import Scoreboard from "../components/match/Scoreboard";
import ConnectionStatus from "../components/match/ConnectionStatus";
import CommentaryFeed from "../components/match/CommentaryFeed";
import RecentDeliveries from "../components/match/RecentDeliveries";

// Interactive components
import PredictionPanel from "../components/predictions/PredictionPanel";
import Leaderboard from "../components/leaderboard/Leaderboard";
import FanChat from "../components/chat/FanChat";
import AskMatch from "../components/ai/AskMatch";

// Common components
import Loader from "../components/common/Loader";
import ErrorState from "../components/common/ErrorState";

// Services
import {
  getMatches,
  getBalls,
  getLeaderboard,
  simulateBall,
} from "../services/matchService";

import {
  getChatMessages,
} from "../services/chatService";

// Authentication and WebSocket
import { useAuth } from "../hooks/useAuth";
import useMatchWebSocket from "../hooks/useMatchWebSocket";

import {
  saveOfflineScore,
  getOfflineScore,
} from "../utils/offlineScore";

import { WifiOff } from "lucide-react";

// ==========================================
// MERGE BALLS WITHOUT DUPLICATES
// ==========================================

const mergeBalls = (existing, incoming) => {
  const unique = new Map();

  for (const ball of [...incoming, ...existing]) {
    const previous = unique.get(ball.seq);

    if (
      previous?.commentaryStatus === "generated" &&
      ball.commentaryStatus !== "generated"
    ) {
      continue;
    }

    unique.set(ball.seq, ball);
  }

  return [...unique.values()]
    .sort((a, b) => b.seq - a.seq)
    .slice(0, 100);
};

// ==========================================
// MERGE CHAT MESSAGES WITHOUT DUPLICATES
// ==========================================

const mergeMessages = (existing, incoming) => {
  const unique = new Map();

  for (const message of [...existing, ...incoming]) {
    const id = message._id || message.id;

    if (!id) continue;

    unique.set(String(id), message);
  }

  return [...unique.values()]
    .sort((a, b) => {
      const difference =
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime();

      return (
        difference ||
        String(a._id || a.id).localeCompare(
          String(b._id || b.id)
        )
      );
    })
    .slice(-100);
};

export default function LiveMatch() {
  const { isAdmin } = useAuth();

  // Match state
  const [match, setMatch] = useState(null);
  const [initialSeq, setInitialSeq] = useState(null);
  const [online, setOnline] = useState(navigator.onLine);
const [offlineSnapshot, setOfflineSnapshot] = useState(
  getOfflineScore
);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [simulating, setSimulating] = useState(false);

  // Commentary state
  const [latestBall, setLatestBall] = useState(null);
  const [balls, setBalls] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");

  // Leaderboard state
  const [leaderboard, setLeaderboard] = useState([]);

  const [leaderboardLoading, setLeaderboardLoading] =
    useState(true);

  const [leaderboardError, setLeaderboardError] =
    useState("");

  // Chat state
  const [messages, setMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(true);
  const [chatError, setChatError] = useState("");

  // References
  const initializedRef = useRef(false);
  const latestSeqRef = useRef(0);
  const fetchingRef = useRef(false);
  const leaderboardRequestRef = useRef(0);
  const chatRequestRef = useRef(0);
  useEffect(() => {
  const handleOnline = () => setOnline(true);
  const handleOffline = () => setOnline(false);

  window.addEventListener("online", handleOnline);
  window.addEventListener("offline", handleOffline);

  return () => {
    window.removeEventListener("online", handleOnline);
    window.removeEventListener("offline", handleOffline);
  };
}, []);

useEffect(() => {
  if (match && navigator.onLine) {
    saveOfflineScore(match);
  }
}, [match]);

  // ==========================================
  // FETCH MATCH STATE
  // ==========================================

  const fetchMatch = useCallback(async () => {
    if (!navigator.onLine || fetchingRef.current) return;

    fetchingRef.current = true;

    setRefreshing(true);
    setError("");

    try {
      const matches = await getMatches();

      const demoMatch = matches.find(
        (item) => item.matchId === "demo"
      );

      if (!demoMatch) {
        throw new Error("Demo match not found.");
      }

      latestSeqRef.current = Math.max(
        latestSeqRef.current,
        demoMatch.lastSeq
      );

      setMatch((previous) => {
        if (
          previous &&
          previous.lastSeq > demoMatch.lastSeq
        ) {
          return previous;
        }

        return demoMatch;
      });

      if (!initializedRef.current) {
        setInitialSeq(demoMatch.lastSeq);
        initializedRef.current = true;
      }

    } catch (error) {
      setError(
        error.response?.data?.message ||
        error.message ||
        "Unable to load the live match."
      );

    } finally {
      fetchingRef.current = false;
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
  if (online) {
    fetchMatch();
  }
}, [fetchMatch, online]);

useEffect(() => {
  if (!online) {
    setOfflineSnapshot(getOfflineScore());
  }
}, [online]);

  // ==========================================
  // FETCH COMMENTARY HISTORY
  // ==========================================

  const fetchHistory = useCallback(async () => {
    if (!navigator.onLine || initialSeq === null) return;

    setHistoryLoading(true);
    setHistoryError("");

    try {
      const since = Math.max(
        0,
        latestSeqRef.current - 100
      );

      const history = await getBalls("demo", since);

      setBalls((previous) =>
        mergeBalls(previous, history)
      );

    } catch (error) {
      setHistoryError(
        error.response?.data?.message ||
        "Unable to load previous deliveries."
      );

    } finally {
      setHistoryLoading(false);
    }
  }, [initialSeq]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // ==========================================
  // FETCH LEADERBOARD
  // ==========================================

  const fetchLeaderboard = useCallback(async () => {
    if (!navigator.onLine) return;
    const requestId = ++leaderboardRequestRef.current;

    setLeaderboardLoading(true);
    setLeaderboardError("");

    try {
      const data = await getLeaderboard("demo");

      const entries = Array.isArray(data)
        ? data
        : data.leaderboard;

      if (!Array.isArray(entries)) {
        throw new Error("Invalid leaderboard response.");
      }

      if (requestId === leaderboardRequestRef.current) {
        setLeaderboard(entries);
      }

    } catch (error) {
      if (requestId === leaderboardRequestRef.current) {
        setLeaderboardError(
          error.response?.data?.message ||
          error.message ||
          "Unable to load leaderboard."
        );
      }

    } finally {
      if (requestId === leaderboardRequestRef.current) {
        setLeaderboardLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  // ==========================================
  // FETCH CHAT HISTORY
  // ==========================================

  const fetchChat = useCallback(async () => {
    if (!navigator.onLine) return;
    const requestId = ++chatRequestRef.current;

    setChatLoading(true);
    setChatError("");

    try {
      const history = await getChatMessages("demo");

      if (!Array.isArray(history)) {
        throw new Error("Invalid chat history response.");
      }

      if (requestId === chatRequestRef.current) {
        setMessages((previous) =>
          mergeMessages(previous, history)
        );
      }

    } catch (error) {
      if (requestId === chatRequestRef.current) {
        setChatError(
          error.response?.data?.message ||
          "Unable to load chat messages."
        );
      }

    } finally {
      if (requestId === chatRequestRef.current) {
        setChatLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchChat();
  }, [fetchChat]);

  // ==========================================
  // HANDLE LIVE BALL DELIVERY
  // ==========================================

  const handleBall = useCallback((ball) => {
    latestSeqRef.current = Math.max(
      latestSeqRef.current,
      ball.seq
    );

    setLatestBall((previous) =>
      !previous || ball.seq > previous.seq
        ? ball
        : previous
    );

    setBalls((previous) =>
      mergeBalls(previous, [ball])
    );

    setMatch((previous) => {
      if (!previous) return previous;

      if (ball.seq <= previous.lastSeq) {
        return previous;
      }

      if (
        ball.innings !== previous.innings ||
        ball.cycle !== previous.cycle
      ) {
        return previous;
      }

      return {
        ...previous,

        runs: ball.score.runs,
        wickets: ball.score.wickets,
        legalBalls: ball.score.legalBalls,
        overs: ball.score.overs,
        runRate: ball.score.runRate,

        extras:
          (previous.extras || 0) +
          (ball.extraRuns || 0),

        lastSeq: ball.seq,
      };
    });
  }, []);

  // ==========================================
  // HANDLE AI COMMENTARY UPDATES
  // ==========================================

  const handleCommentaryUpdate = useCallback((data) => {
    setLatestBall((previous) => {
      if (!previous || previous.seq !== data.seq) {
        return previous;
      }

      return {
        ...previous,
        commentary: data.commentary,
        commentaryStatus: data.commentaryStatus,
      };
    });

    setBalls((previous) =>
      previous.map((ball) =>
        ball.seq === data.seq
          ? {
              ...ball,
              commentary: data.commentary,
              commentaryStatus: data.commentaryStatus,
            }
          : ball
      )
    );
  }, []);

  // ==========================================
  // HANDLE LIVE CHAT MESSAGES
  // ==========================================

  const handleChat = useCallback((message) => {
    if (!message || (!message._id && !message.id)) {
      return;
    }

    setMessages((previous) =>
      mergeMessages(previous, [message])
    );
  }, []);

  // ==========================================
  // WEBSOCKET CONNECTION
  // ==========================================

  const { connectionStatus } = useMatchWebSocket({
    matchId: "demo",
    initialSeq,
    enabled: initialSeq !== null && online,

    onBall: handleBall,
    onCommentaryUpdate: handleCommentaryUpdate,
    onLeaderboardUpdate: fetchLeaderboard,
    onChat: handleChat,
  });

  // ==========================================
  // HANDLE INNINGS AND MATCH TRANSITIONS
  // ==========================================

  useEffect(() => {
    if (!latestBall || !match) return;

    if (latestBall.seq < match.lastSeq) return;

    const inningsChanged =
      latestBall.innings !== match.innings ||
      latestBall.cycle !== match.cycle;

    if (
      inningsChanged &&
      latestBall.seq === match.lastSeq
    ) {
      return;
    }

    const inningsCompleted =
      latestBall.score.legalBalls >=
        match.maxOvers * 6 ||
      latestBall.score.wickets >= 10 ||
      (
        latestBall.innings === 2 &&
        match.target !== null &&
        latestBall.score.runs >= match.target
      );

    if (inningsChanged || inningsCompleted) {
      fetchMatch();
    }
  }, [latestBall, match, fetchMatch]);

  // ==========================================
  // HANDLE RECONNECTION
  // ==========================================

  useEffect(() => {
    if (connectionStatus === "connected") {
      fetchMatch();
      fetchLeaderboard();
      fetchHistory();
      fetchChat();
    }
  }, [
    connectionStatus,
    fetchMatch,
    fetchLeaderboard,
    fetchHistory,
    fetchChat,
  ]);

  // ==========================================
  // MANUAL REFRESH
  // ==========================================

  const handleRefresh = async () => {
    await Promise.all([
      fetchMatch(),
      fetchLeaderboard(),
      fetchHistory(),
      fetchChat(),
    ]);
  };

  // ==========================================
  // ADMIN MANUAL SIMULATION
  // ==========================================

  const handleSimulation = async () => {
    if (simulating) return;

    setSimulating(true);

    try {
      await simulateBall("demo");

      toast.success("Delivery simulated");

      await fetchMatch();

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Simulation failed."
      );

    } finally {
      setSimulating(false);
    }
  };

  // ==========================================
  // PAGE UI
  // ==========================================
  if (!online) {
  return (
    <main className="max-w-[1450px] mx-auto px-4 md:px-10 py-8">

      <Link
        to="/"
        className="inline-flex items-center gap-2
          text-sm text-[#A5A4B2] mb-6"
      >
        <ArrowLeft size={16} />
        Back to home
      </Link>

      <h1 className="page-title text-3xl mb-6">
        Offline Match Centre
      </h1>

      <div
        role="status"
        className="rounded-xl p-4 mb-5
          bg-[#E5B9A5]/10 text-[#E5B9A5]"
      >
        <div className="flex items-center gap-2 font-semibold">
          <WifiOff size={20} />
          You are offline
        </div>

        <p className="text-sm mt-2">
          Showing the last saved score.
          Live updates will resume when you reconnect.
        </p>

        {offlineSnapshot && (
          <p className="text-xs mt-2">
            Last updated:{" "}
            {new Date(
              offlineSnapshot.savedAt
            ).toLocaleString()}
          </p>
        )}
      </div>

      {offlineSnapshot ? (
        <div className="glass-card p-6">

          <p className="text-xs text-[#E5B9A5] mb-3">
            CACHED SCORE — NOT LIVE
          </p>

          <h2 className="text-xl font-semibold mb-4">
            {offlineSnapshot.match.battingTeam}
          </h2>

          <div className="text-4xl font-bold text-[#F0EDF4]">
            {offlineSnapshot.match.runs}/
            {offlineSnapshot.match.wickets}
          </div>

          <p className="text-sm text-[#A5A4B2] mt-3">
            Overs: {offlineSnapshot.match.overs}
          </p>

          <p className="text-sm text-[#A5A4B2] mt-2">
            Run rate: {offlineSnapshot.match.runRate}
          </p>

          <p className="text-sm text-[#A5A4B2] mt-2">
            Innings: {offlineSnapshot.match.innings}
          </p>

        </div>
      ) : (
        <div className="glass-card p-6 text-center">
          <p className="text-[#A5A4B2]">
            No saved score is available.
            Connect to the internet and open a live match first.
          </p>
        </div>
      )}

      <p className="text-xs text-[#A5A4B2] mt-5">
        Predictions, fan chat and AI assistance
        require an internet connection.
      </p>

    </main>
  );
}
  return (
    
    <main className="max-w-[1450px] mx-auto
      px-4 md:px-10 py-8">

      {/* Back navigation */}

      <Link
        to="/"
        className="inline-flex items-center gap-2
          text-sm text-[#A5A4B2]
          hover:text-[#B8A5D6] mb-6"
      >

        <ArrowLeft size={16} />

        Back to home

      </Link>

      {/* Page heading */}

      <div className="flex flex-wrap items-center
        justify-between gap-4 mb-6">

        <div>

          <h1 className="page-title text-3xl">
            Live Match Centre
          </h1>

          <p className="text-sm text-[#A5A4B2] mt-2">
            Every delivery. Every moment.
          </p>

        </div>

        <div className="flex flex-wrap items-center gap-3">

          <ConnectionStatus
            status={connectionStatus}
          />

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2
              bg-[#282C3B] text-[#A5A4B2]
              px-4 py-2.5 rounded-xl text-sm
              hover:text-[#F0EDF4]
              disabled:opacity-50"
          >

            <RefreshCw
              size={16}
              className={
                refreshing ? "animate-spin" : ""
              }
            />

            Refresh

          </button>

          {/* Admin controls */}

          {isAdmin && (

            <button
              type="button"
              onClick={handleSimulation}
              disabled={simulating}
              className="flex items-center gap-2
                bg-[#B8A5D6] text-[#171923]
                px-4 py-2.5 rounded-xl text-sm
                font-semibold disabled:opacity-50"
            >

              <Zap size={16} />

              {simulating
                ? "Simulating..."
                : "Simulate ball"}

            </button>

          )}

        </div>

      </div>

      {/* Loading state */}

      {loading ? (

        <Loader message="Loading live match..." />

      ) : !match ? (

        <ErrorState
          message={error || "No live match available."}
          onRetry={fetchMatch}
        />

      ) : (

        <div className="space-y-5">

          {/* Refresh error */}

          {error && (

            <div
              role="alert"
              className="rounded-xl p-4 text-sm
                bg-[#E5B9A5]/10 text-[#E5B9A5]"
            >

              Unable to refresh. Showing last known score.

            </div>

          )}

          {/* Connection warning */}

          {connectionStatus !== "connected" && (

            <div
              role="status"
              className="rounded-xl p-4 text-sm
                bg-[#E5B9A5]/10 text-[#E5B9A5]"
            >

              Connecting to the live match.
              Showing the last available score.

            </div>

          )}

          {/* Live scoreboard */}

          <Scoreboard match={match} />

          {/* Recent deliveries */}

          <RecentDeliveries
            balls={balls}
            match={match}
          />

          {/* Responsive dashboard */}

          <div className="grid grid-cols-1
            xl:grid-cols-3 gap-5 items-start">

            {/* Left column */}

            <div className="xl:col-span-2
              space-y-5 min-w-0">

              {/* Ball-by-ball commentary */}

              <CommentaryFeed
                balls={balls}
                loading={historyLoading}
                error={historyError}
                onRetry={fetchHistory}
              />

              {/* AI Ask the Match */}

              <AskMatch
                matchId="demo"
                connectionStatus={connectionStatus}
              />

              {/* Real-time fan chat */}

              <FanChat
                matchId="demo"
                messages={messages}
                loading={chatLoading}
                error={chatError}
                connectionStatus={connectionStatus}
                onRefresh={fetchChat}
                onMessageSent={handleChat}
              />

            </div>

            {/* Right column */}

            <div className="space-y-5 min-w-0">

              {/* Prediction panel */}

              <PredictionPanel
                match={match}
                connectionStatus={connectionStatus}
              />

              {/* Live leaderboard */}

              <Leaderboard
                entries={leaderboard}
                loading={leaderboardLoading}
                error={leaderboardError}
                onRefresh={fetchLeaderboard}
              />

            </div>

          </div>

        </div>

      )}

    </main>
  );
}