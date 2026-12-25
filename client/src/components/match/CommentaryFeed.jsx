import {
  Radio,
  Sparkles,
  MessageSquareText,
} from "lucide-react";

import DeliveryBadge from "./DeliveryBadge";

export default function CommentaryFeed({
  balls = [],
  loading = false,
  error = "",
  onRetry,
}) {
  return (
    <section
      id="commentary"
      className="glass-card soft-glow p-5 md:p-6"
    >

      {/* Section heading */}

      <div className="flex items-center
        justify-between gap-3 mb-6">

        <div className="flex items-center gap-3">

          <div className="w-10 h-10 rounded-xl
            bg-[#B8A5D6]/10 flex items-center
            justify-center shrink-0">

            <MessageSquareText
              size={20}
              className="text-[#B8A5D6]"
            />

          </div>

          <div>

            <h2 className="page-title text-xl">
              Ball-by-ball
            </h2>

            <p className="text-xs text-[#A5A4B2] mt-1">
              Every delivery, as it happens
            </p>

          </div>

        </div>

        <span className="flex items-center gap-2
          text-xs text-[#A3BFA8]">

          <Radio size={15} />
          Live feed

        </span>

      </div>

      {/* Loading state */}

      {loading && (
        <p
          role="status"
          className="text-sm text-[#A5A4B2]
            text-center py-6"
        >
          Loading commentary...
        </p>
      )}

      {/* Error state */}

      {error && (
        <div
          role="alert"
          className="rounded-xl p-4 mb-4
            bg-[#E5B9A5]/10 text-[#E5B9A5]
            text-sm"
        >
          {error}

          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="block underline mt-2"
            >
              Retry history
            </button>
          )}
        </div>
      )}

      {/* Empty state */}

      {!loading && !error && balls.length === 0 && (
        <div className="text-center py-12">

          <Radio
            size={30}
            className="mx-auto text-[#A5A4B2] mb-3"
          />

          <p className="text-sm text-[#A5A4B2]">
            Waiting for the next delivery...
          </p>

        </div>
      )}

      {/* Commentary history */}

      <div
        role="log"
        aria-label="Ball-by-ball commentary"
        aria-live="off"
        tabIndex={0}
        className="max-h-[600px] overflow-y-auto pr-2
          space-y-3"
      >

        {balls.map((ball) => (

          <article
            key={ball.seq}
            className={`rounded-xl p-4 border
              ${
                ball.isWicket
                  ? "bg-[#E5A5AE]/5 border-[#E5A5AE]/15"
                  : "bg-[#171923]/60 border-white/5"
              }`}
          >

            <div className="flex items-start gap-3">

              <DeliveryBadge ball={ball} />

              <div className="flex-1 min-w-0">

                <div className="flex flex-wrap
                  items-center justify-between gap-2">

                  <span className="text-xs
                    font-semibold text-[#B8A5D6]">

                    {ball.over}.{ball.ball}

                  </span>

                  <span className="text-xs text-[#A5A4B2]">
                    Innings {ball.innings} · #{ball.seq}
                  </span>

                </div>

                <p className="text-sm font-semibold mt-2">

                  {ball.bowler} to {ball.batsman}

                </p>

                <p className="text-sm text-[#A5A4B2]
                  leading-6 mt-1">

                  {ball.commentary ||
                    `${ball.batsman}: ${ball.event}`}

                </p>

                <div className="flex flex-wrap
                  items-center justify-between
                  gap-2 mt-3">

                  <span className="text-xs
                    text-[#A5A4B2]">

                    {ball.battingTeam}{" "}
                    {ball.score?.runs}/
                    {ball.score?.wickets}

                  </span>

                  {ball.commentaryStatus === "generated" ||
                   ball.commentaryStatus === "ai_template" ? (

                    <span className="flex items-center
                      gap-1 text-[10px] text-[#B8A5D6]">

                      <Sparkles size={12} />

                      {ball.commentaryStatus === "generated"
                        ? "AI commentary"
                        : "AI template"}

                    </span>

                  ) : (

                    <span className="text-[10px]
                      text-[#A5A4B2]">

                      Match commentary

                    </span>

                  )}

                </div>

              </div>

            </div>

          </article>

        ))}

      </div>

      <p className="text-xs text-[#A5A4B2]
        text-center mt-5">

        Showing the latest {balls.length} deliveries

      </p>

    </section>
  );
}