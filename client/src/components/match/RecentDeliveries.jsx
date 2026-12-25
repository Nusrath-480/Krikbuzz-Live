import { Activity } from "lucide-react";
import DeliveryBadge from "./DeliveryBadge";

export default function RecentDeliveries({
  balls = [],
  match,
}) {
  const recentBalls = balls
    .filter(
      (ball) =>
        ball.cycle === match.cycle &&
        ball.innings === match.innings
    )
    .slice(0, 12)
    .reverse();

  return (
    <section className="glass-card p-5">

      <div className="flex items-center gap-2 mb-4">

        <Activity
          size={18}
          className="text-[#A3BFA8]"
        />

        <h2 className="page-title text-lg">
          Recent deliveries
        </h2>

      </div>

      {recentBalls.length === 0 ? (

        <p className="text-sm text-[#A5A4B2]">
          Waiting for deliveries...
        </p>

      ) : (

        <div className="flex items-center
          flex-wrap gap-2">

          {recentBalls.map((ball) => (

            <DeliveryBadge
              key={ball.seq}
              ball={ball}
              small
            />

          ))}

        </div>

      )}

      <div className="flex flex-wrap gap-4 mt-4
        text-[10px] text-[#A5A4B2]">

        <span className="text-[#E5A5AE]">
          W · Wicket
        </span>

        <span className="text-[#86B8B5]">
          4 · Boundary
        </span>

        <span className="text-[#A3BFA8]">
          6 · Six
        </span>

        <span className="text-[#E5B9A5]">
          WD · Wide
        </span>

        <span className="text-[#E5B9A5]">
          NB · No-ball
        </span>

      </div>

    </section>
  );
}