import {
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";

import {
  Activity,
  ArrowRight,
  Radio,
  Trophy,
  MessageCircle,
  Sparkles,
  Zap,
  RefreshCw,
  WifiOff,
} from "lucide-react";

import { Link } from "react-router-dom";

import { getMatches } from "../services/matchService";

import useMatchWebSocket from "../hooks/useMatchWebSocket";

import TeamBadge from "../components/match/TeamBadge";

const features = [
  {
    title: "Live Scores",
    description: "Follow every delivery in real time.",
    icon: Activity,
    color: "#86B8B5",
    to: "/match/demo",
  },
  {
    title: "Predict & Compete",
    description: "Predict runs and climb the leaderboard.",
    icon: Trophy,
    color: "#D6C58B",
    to: "/match/demo#predictions",
  },
  {
    title: "Fan Community",
    description: "Discuss the match with fellow fans.",
    icon: MessageCircle,
    color: "#E5B9A5",
    to: "/match/demo#chat",
  },
  {
    title: "Ask the Match",
    description: "Explore match statistics with AI.",
    icon: Sparkles,
    color: "#B8A5D6",
    to: "/match/demo#ask-match",
  },
];

export default function Home() {
  const [match, setMatch] = useState(null);
  const [initialSeq, setInitialSeq] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchingRef = useRef(false);
  const initializedRef = useRef(false);
  const matchRef = useRef(null);

  // Fetch authoritative match data
  const fetchMatch = useCallback(async () => {
    if (fetchingRef.current) return;

    fetchingRef.current = true;
    setError("");

    try {
      const matches = await getMatches();

      const demo = matches.find(
        (item) => item.matchId === "demo"
      );

      if (!demo) {
        throw new Error("Demo match not found.");
      }

      if (
        !matchRef.current ||
        demo.lastSeq >= matchRef.current.lastSeq
      ) {
        matchRef.current = demo;
        setMatch(demo);
      }

      if (!initializedRef.current) {
        setInitialSeq(demo.lastSeq);
        initializedRef.current = true;
      }

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to load the live match."
      );

    } finally {
      fetchingRef.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMatch();
  }, [fetchMatch]);

  // Update homepage scores through WebSocket
  const handleBall = useCallback((ball) => {
    const previous = matchRef.current;

    if (!previous || ball.seq <= previous.lastSeq) {
      return;
    }

    const inningsChanged =
      ball.innings !== previous.innings ||
      ball.cycle !== previous.cycle;

    const inningsCompleted =
      ball.score.legalBalls >=
        previous.maxOvers * 6 ||
      ball.score.wickets >= 10 ||
      (
        ball.innings === 2 &&
        previous.target !== null &&
        ball.score.runs >= previous.target
      );

    if (inningsChanged || inningsCompleted) {
      fetchMatch();
      return;
    }

    const updated = {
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

    matchRef.current = updated;
    setMatch(updated);

  }, [fetchMatch]);

  const { connectionStatus } = useMatchWebSocket({
    matchId: "demo",
    initialSeq,
    enabled: initialSeq !== null,
    onBall: handleBall,
  });

  useEffect(() => {
    if (connectionStatus === "connected") {
      fetchMatch();
    }
  }, [connectionStatus, fetchMatch]);

  const connected =
    connectionStatus === "connected";

  return (
    <main className="max-w-[1450px] mx-auto
      px-4 md:px-10 py-8 md:py-12">

      {/* Hero section */}

      <section className="relative overflow-hidden
        rounded-[28px] border border-[#414354]/60
        bg-gradient-to-br from-[#282C3B]
        via-[#202331] to-[#171923]
        px-6 py-12 md:px-12 md:py-20">

        {/* Decorative glow */}

        <div
          aria-hidden="true"
          className="absolute top-0 right-0
            w-80 h-80 rounded-full
            bg-[#B8A5D6]/10 blur-[100px]
            pointer-events-none"
        />

        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0
            w-64 h-64 rounded-full
            bg-[#86B8B5]/10 blur-[90px]
            pointer-events-none"
        />

        <div className="relative max-w-3xl">

          <div className="inline-flex items-center
            gap-2 rounded-full
            border border-[#B8A5D6]/20
            bg-[#B8A5D6]/10
            text-[#B8A5D6]
            px-4 py-2 text-xs mb-6">

            <Zap size={14} />

            Your real-time cricket experience

          </div>

          <h1 className="page-title
            text-4xl sm:text-5xl lg:text-7xl
            leading-[1.12] tracking-tight">

            Cricket, without

            <br className="hidden sm:block" />

            <span className="text-[#B8A5D6]">
              {" "}missing a moment.
            </span>

          </h1>

          <p className="text-[#A5A4B2]
            text-sm md:text-base leading-7
            max-w-xl mt-6">

            Experience live cricket scores,
            ball-by-ball commentary, interactive
            predictions and AI-powered match insights,
            all in one place.

          </p>

          <div className="flex flex-wrap
            items-center gap-4 mt-8">

            <Link
              to="/match/demo"
              className="inline-flex items-center
                justify-center gap-3
                bg-[#B8A5D6] text-[#171923]
                rounded-xl px-6 py-3.5
                text-sm font-semibold
                hover:bg-[#C8B9E0] transition"
            >

              Open Live Match

              <ArrowRight size={18} />

            </Link>

            <Link
              to="/match/demo#ask-match"
              className="inline-flex items-center
                justify-center gap-2
                border border-[#414354]
                rounded-xl px-6 py-3.5
                text-sm text-[#F0EDF4]
                hover:bg-white/5 transition"
            >

              <Sparkles
                size={17}
                className="text-[#B8A5D6]"
              />

              Ask AI

            </Link>

          </div>

        </div>

      </section>

      {/* Feature cards */}

      <section className="grid grid-cols-1
        sm:grid-cols-2 xl:grid-cols-4
        gap-4 mt-6">

        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <Link
              key={feature.title}
              to={feature.to}
              className="glass-card p-5
                hover:border-[#B8A5D6]/40
                transition group"
            >

              <div
                style={{
                  color: feature.color,
                  backgroundColor:
                    `${feature.color}15`,
                }}
                className="w-11 h-11 rounded-xl
                  flex items-center justify-center
                  mb-4"
              >

                <Icon size={22} />

              </div>

              <h2 className="font-semibold
                text-base flex items-center
                justify-between gap-2">

                {feature.title}

                <ArrowRight
                  size={16}
                  className="text-[#A5A4B2]
                    group-hover:text-[#B8A5D6]"
                />

              </h2>

              <p className="text-xs
                text-[#A5A4B2]
                leading-6 mt-2">

                {feature.description}

              </p>

            </Link>
          );
        })}

      </section>

      {/* Live matches section */}

      <section
        id="live-matches"
        className="mt-12"
      >

        <div className="flex items-center
          justify-between gap-4 mb-6">

          <div>

            <h2 className="page-title text-2xl
              md:text-3xl">

              Live Matches

            </h2>

            <p className="text-sm
              text-[#A5A4B2] mt-2">

              Follow the action as it happens.

            </p>

          </div>

          <span className="rounded-full
            bg-[#B8A5D6]/10 text-[#B8A5D6]
            px-3 py-2 text-xs">

            {match ? "1 Match" : "Demo Match"}

          </span>

        </div>

        {/* Loading */}

        {loading && (

          <div
            role="status"
            className="glass-card p-12
              flex items-center justify-center
              gap-3 text-[#A5A4B2] text-sm"
          >

            <RefreshCw
              size={20}
              className="animate-spin"
            />

            Loading live match...

          </div>

        )}

        {/* Error */}

        {error && (

          <div
            role="alert"
            className="glass-card p-5 mb-4
              text-sm text-[#E5A5AE]"
          >

            {error}

            <button
              type="button"
              onClick={fetchMatch}
              className="block mt-3 underline"
            >

              Try again

            </button>

          </div>

        )}

        {/* Dynamic match card */}

        {match && (

          <article className="glass-card
            soft-glow p-5 md:p-8">

            <div className="flex flex-wrap
              items-center justify-between
              gap-3 mb-6">

              <div>

                <h3 className="page-title
                  text-xl md:text-2xl">

                  {match.title}

                </h3>

                <p className="text-xs
                  text-[#A5A4B2] mt-2">

                  Simulated T20 · Match cycle {match.cycle}

                </p>

              </div>

              <span
                role="status"
                className={`flex items-center
                  gap-2 rounded-full px-3 py-2
                  text-xs font-semibold
                  ${
                    connected
                      ? "bg-[#A3BFA8]/10 text-[#A3BFA8]"
                      : "bg-[#E5B9A5]/10 text-[#E5B9A5]"
                  }`}
              >

                {connected ? (

                  <Radio size={15} />

                ) : (

                  <WifiOff size={15} />

                )}

                {connected
                  ? "Live"
                  : "Reconnecting"}

              </span>

            </div>

            <div className="grid grid-cols-1
              md:grid-cols-2 gap-4">

              {/* Batting team */}

              <div className="rounded-2xl
                bg-[#171923]/60
                border border-[#86B8B5]/20
                p-5">

                <div className="flex
                  items-center gap-4">

                  <TeamBadge
                    team={match.battingTeam}
                    size="large"
                  />

                  <div className="min-w-0">

                    <p className="text-xs
                      text-[#86B8B5] mb-1">

                      Currently batting

                    </p>

                    <h4 className="font-semibold
                      text-lg">

                      {match.battingTeam}

                    </h4>

                  </div>

                </div>

                <div className="mt-5">

                  <p className="page-title
                    text-4xl font-bold">

                    {match.runs}/{match.wickets}

                  </p>

                  <p className="text-xs
                    text-[#A5A4B2] mt-2">

                    {match.overs} overs
                    {" · "}
                    RR {match.runRate}

                  </p>

                </div>

              </div>

              {/* Bowling team */}

              <div className="rounded-2xl
                bg-[#171923]/60
                border border-white/5
                p-5">

                <div className="flex
                  items-center gap-4">

                  <TeamBadge
                    team={match.bowlingTeam}
                    size="large"
                  />

                  <div className="min-w-0">

                    <p className="text-xs
                      text-[#A5A4B2] mb-1">

                      Currently bowling

                    </p>

                    <h4 className="font-semibold
                      text-lg">

                      {match.bowlingTeam}

                    </h4>

                  </div>

                </div>

                <div className="mt-5">

                  {match.innings === 2 &&
                  match.target !== null ? (

                    <>

                      <p className="page-title
                        text-3xl font-bold
                        text-[#D6C58B]">

                        {match.target}

                      </p>

                      <p className="text-xs
                        text-[#A5A4B2] mt-2">

                        Target to win

                      </p>

                    </>

                  ) : (

                    <p className="text-sm
                      text-[#A5A4B2]">

                      Yet to bat

                    </p>

                  )}

                </div>

              </div>

            </div>

            <div className="flex flex-wrap
              items-center justify-between
              gap-4 border-t border-white/5
              mt-6 pt-6">

              <p className="text-xs
                text-[#A5A4B2]">

                Innings {match.innings}
                {" · "}
                Ball-by-ball updates

              </p>

              <Link
                to="/match/demo"
                className="inline-flex items-center
                  gap-3 rounded-xl
                  bg-[#B8A5D6]
                  text-[#171923]
                  px-5 py-3
                  text-sm font-semibold
                  hover:bg-[#C8B9E0]"
              >

                Open Live Centre

                <ArrowRight size={17} />

              </Link>

            </div>

          </article>

        )}

      </section>

      {/* Footer */}

      <footer className="border-t
        border-[#414354]/50
        mt-12 pt-6 pb-2
        flex flex-wrap items-center
        justify-between gap-3">

        <p className="page-title
          text-sm font-semibold">

          Krikbuzz
          <span className="text-[#B8A5D6]">
            .
          </span>

        </p>

        <p className="text-xs text-[#A5A4B2]">

          A real-time cricket simulation platform.

        </p>

      </footer>

    </main>
  );
}