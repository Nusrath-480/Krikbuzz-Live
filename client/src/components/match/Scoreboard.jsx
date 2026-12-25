import {
  Activity,
  Target,
  TrendingUp,
  Clock3,
} from "lucide-react";

import TeamBadge from "./TeamBadge";

function ScoreStat({ icon: Icon, label, value }) {
  return (
    <div className="bg-[#171923]/60 rounded-xl p-4">

      <div className="flex items-center gap-2
        text-xs text-[#A5A4B2] mb-2">

        <Icon size={15} />
        {label}

      </div>

      <p className="text-xl font-bold page-title">
        {value}
      </p>

    </div>
  );
}

export default function Scoreboard({ match }) {
  const remainingBalls = Math.max(
    0,
    match.maxOvers * 6 - match.legalBalls
  );

  const runsRequired =
    match.innings === 2 && match.target != null
      ? Math.max(0, match.target - match.runs)
      : null;

  const requiredRunRate =
    runsRequired !== null && remainingBalls > 0
      ? ((runsRequired * 6) / remainingBalls).toFixed(2)
      : "—";

  return (
    <section
      id="live"
      className="glass-card soft-glow p-5 md:p-8"
    >

      {/* Match information */}

      <div className="flex flex-wrap items-center
        justify-between gap-3 mb-8">

        <div>

          <div className="flex items-center gap-2 mb-2">

            <span className="live-dot" />

            <span className="text-xs font-semibold
              text-[#A3BFA8] tracking-wider">
              {match.status?.toUpperCase()}
            </span>

          </div>

          <h2 className="page-title text-2xl">
            {match.title}
          </h2>

          <p className="text-xs text-[#A5A4B2] mt-2">
            T20 · Simulated demo · Cycle {match.cycle}
          </p>

        </div>

        <span className="bg-[#B8A5D6]/10
          text-[#B8A5D6] rounded-full
          px-4 py-2 text-xs font-semibold">
          Innings {match.innings}
        </span>

      </div>

      {/* Batting team and current score */}

      <div className="flex flex-wrap items-center
        justify-between gap-6 pb-6">

        <div className="flex items-center gap-4">

          <TeamBadge team={match.battingTeam} />

          <div>

            <p className="text-lg font-semibold">
              {match.battingTeam}
            </p>

            <p className="text-xs text-[#A3BFA8] mt-1">
              Currently batting
            </p>

          </div>

        </div>

        <div>

          <div className="flex items-baseline gap-3">

            <span className="page-title text-5xl
              md:text-6xl text-[#F0EDF4]">

              {match.runs}/{match.wickets}

            </span>

            <span className="text-sm text-[#A5A4B2]">
              ({match.overs} ov)
            </span>

          </div>

          <p className="text-xs text-[#A5A4B2] mt-2">
            Current innings score
          </p>

        </div>

      </div>

      {/* Bowling team */}

      <div className="border-t border-white/5
        pt-5 flex items-center gap-3">

        <TeamBadge
          team={match.bowlingTeam}
          size="small"
        />

        <div>

          <p className="text-sm font-semibold">
            {match.bowlingTeam}
          </p>

          <p className="text-xs text-[#A5A4B2]">
            Bowling team
          </p>

        </div>

      </div>

      {/* Previous innings */}

      {match.inningsScores?.length > 0 && (

        <div className="mt-5 space-y-2">

          {match.inningsScores.map((innings) => (

            <div
              key={innings.innings}
              className="flex justify-between
                items-center bg-[#171923]/60
                rounded-xl p-4 text-sm"
            >

              <span className="text-[#A5A4B2]">
                {innings.team} · Previous innings
              </span>

              <span className="font-semibold">
                {innings.runs}/{innings.wickets}
              </span>

            </div>

          ))}

        </div>

      )}

      {/* Match statistics */}

      <div className="grid grid-cols-2
        lg:grid-cols-4 gap-3 mt-6">

        <ScoreStat
          icon={TrendingUp}
          label="Current run rate"
          value={Number(match.runRate || 0).toFixed(2)}
        />

        <ScoreStat
          icon={Activity}
          label="Extras"
          value={match.extras}
        />

        <ScoreStat
          icon={Clock3}
          label="Balls remaining"
          value={remainingBalls}
        />

        <ScoreStat
          icon={Target}
          label="Target"
          value={match.target ?? "—"}
        />

      </div>

      {/* Chase information */}

      {runsRequired !== null && (

        <div className="mt-5 rounded-xl
          bg-[#A3BFA8]/10 border border-[#A3BFA8]/15
          p-4">

          <p className="text-sm font-medium text-[#A3BFA8]">

            {match.battingTeam} need {runsRequired} runs
            from {remainingBalls} balls.

          </p>

          <p className="text-xs text-[#A5A4B2] mt-2">
            Required run rate: {requiredRunRate}
          </p>

        </div>

      )}

    </section>
  );
}