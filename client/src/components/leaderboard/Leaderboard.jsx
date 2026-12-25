import {
  Trophy,
  Medal,
  Crown,
  Users,
  RefreshCw,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

const rankColors = {
  1: "#D6C58B",
  2: "#B8A5D6",
  3: "#E5B9A5",
};

export default function Leaderboard({
  entries = [],
  loading = false,
  error = "",
  onRefresh,
}) {
  const { user } = useAuth();

  return (
    <section
      id="leaderboard"
      className="glass-card soft-glow p-5 md:p-6"
    >
      {/* Heading */}

      <div className="flex items-center
        justify-between gap-3 mb-6">

        <div className="flex items-center gap-3">

          <div className="w-11 h-11 rounded-xl
            bg-[#E5B9A5]/10 flex items-center
            justify-center shrink-0">

            <Trophy
              size={22}
              className="text-[#E5B9A5]"
            />

          </div>

          <div>

            <h2 className="page-title text-xl">
              Leaderboard
            </h2>

            <p className="text-xs text-[#A5A4B2] mt-1">
              The cricket prediction champions
            </p>

          </div>

        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          aria-label="Refresh leaderboard"
          className="p-2 rounded-lg
            text-[#A5A4B2] hover:bg-white/5
            hover:text-[#B8A5D6]
            disabled:opacity-50"
        >

          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />

        </button>

      </div>

      {/* Loading state */}

      {loading && entries.length === 0 && (

        <div
          role="status"
          className="flex flex-col items-center
            gap-3 py-8"
        >

          <LoaderCircle
            size={26}
            className="animate-spin text-[#B8A5D6]"
          />

          <p className="text-xs text-[#A5A4B2]">
            Loading rankings...
          </p>

        </div>

      )}

      {/* Error state */}

      {error && (

        <div
          role="alert"
          className="rounded-xl p-4 mb-4
            bg-[#E5A5AE]/10 text-[#E5A5AE]
            text-sm"
        >

          {error}

          <button
            type="button"
            onClick={onRefresh}
            className="block underline mt-2"
          >
            Try again
          </button>

        </div>

      )}

      {/* Empty state */}

      {!loading && !error && entries.length === 0 && (

        <div className="text-center py-8">

          <Users
            size={32}
            className="mx-auto mb-4 text-[#A5A4B2]"
          />

          <h3 className="font-semibold text-sm">
            No rankings yet
          </h3>

          <p className="text-xs text-[#A5A4B2]
            mt-2 leading-5">

            Make a prediction to become one
            of our first champions.

          </p>

        </div>

      )}

      {/* Ranking list */}

      {entries.length > 0 && (

        <div>

          <div className="grid grid-cols-[36px_1fr_auto]
            gap-3 px-3 pb-3 text-[10px]
            uppercase tracking-wider text-[#A5A4B2]">

            <span>Rank</span>
            <span>Player</span>
            <span>Points</span>

          </div>

          <ol className="space-y-2 max-h-[440px]
            overflow-y-auto pr-1">

            {entries.map((entry, index) => {
              const rank = entry.rank ?? index + 1;

              const color =
                rankColors[rank] || "#A5A4B2";

              const isCurrentUser =
                String(entry.userId) ===
                String(user?.id || user?._id);

              return (
                <li
                  key={entry.userId}
                  className={`grid
                    grid-cols-[36px_1fr_auto]
                    items-center gap-3 p-3
                    rounded-xl border
                    ${
                      isCurrentUser
                        ? "bg-[#B8A5D6]/10 border-[#B8A5D6]/30"
                        : "bg-[#171923]/60 border-white/5"
                    }`}
                >

                  {/* Rank */}

                  <div
                    style={{ color }}
                    className="flex items-center
                      justify-center font-bold"
                  >

                    {rank === 1 ? (

                      <Crown size={21} aria-label="Rank 1" />

                    ) : rank <= 3 ? (

                      <Medal
                        size={20}
                        aria-label={`Rank ${rank}`}
                      />

                    ) : (

                      <span className="text-sm">
                        {rank}
                      </span>

                    )}

                  </div>

                  {/* Player details */}

                  <div className="flex items-center
                    gap-3 min-w-0">

                    <div
                      style={{
                        color,
                        backgroundColor: `${color}15`,
                      }}
                      className="w-9 h-9 rounded-xl
                        flex items-center justify-center
                        font-bold text-sm shrink-0"
                    >

                      {entry.name?.charAt(0).toUpperCase() || "F"}

                    </div>

                    <div className="min-w-0">

                      <p className="text-sm font-semibold
                        truncate">

                        {entry.name || "Cricket fan"}

                        {isCurrentUser && (

                          <span className="ml-1 text-[10px]
                            text-[#B8A5D6]">

                            (You)

                          </span>

                        )}

                      </p>

                      <p className="text-[10px]
                        text-[#A5A4B2] mt-1">

                        {entry.predictions ?? 0} predictions
                        {" · "}
                        {entry.correctPredictions ?? 0} correct

                      </p>

                    </div>

                  </div>

                  {/* Points */}

                  <div className="text-right">

                    <p
                      style={{ color }}
                      className="font-bold page-title text-lg"
                    >

                      {entry.points ?? 0}

                    </p>

                    <p className="text-[10px]
                      text-[#A5A4B2]">

                      pts

                    </p>

                  </div>

                </li>
              );
            })}

          </ol>

        </div>

      )}

      <div className="border-t border-white/5
        mt-5 pt-4 text-center">

        <p className="text-[11px] text-[#A5A4B2]">
          Rankings update automatically after completed overs.
        </p>

      </div>

    </section>
  );
}