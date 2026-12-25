import { useState } from "react";

import {
  Target,
  Trophy,
  LockKeyhole,
  ArrowRight,
  LoaderCircle,
  CheckCircle2,
  TrendingUp,
  Activity,
  Zap,
} from "lucide-react";

import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import { useAuth } from "../../hooks/useAuth";
import {
  submitPrediction,
} from "../../services/predictionService";

const options = [
  {
    bucket: "0-5",
    label: "Low scoring",
    description: "A controlled over",
    icon: Activity,
    color: "#86B8B5",
  },
  {
    bucket: "6-10",
    label: "Moderate scoring",
    description: "Steady run flow",
    icon: TrendingUp,
    color: "#B8A5D6",
  },
  {
    bucket: "11+",
    label: "High scoring",
    description: "An explosive over",
    icon: Zap,
    color: "#E5B9A5",
  },
];

export default function PredictionPanel({
  match,
  connectionStatus,
}) {
  const {
    user,
    isAuthenticated,
    isAdmin,
    loading,
  } = useAuth();

  const [selected, setSelected] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState({});
  const [error, setError] = useState(null);

  // Backend uses zero-based over numbers
  const currentOver = Math.floor(
    match.legalBalls / 6
  );

  // Predict the next over, before it starts
  const nextOver = currentOver + 1;

  const predictionKey = [
    user?.id || user?._id,
    match.matchId,
    match.cycle,
    match.innings,
    nextOver,
  ].join(":");

  const existingPrediction =
    submitted[predictionKey];

  const available = nextOver < match.maxOvers;

  const connected =
    connectionStatus === "connected";

  const selectedBucket =
    selected?.key === predictionKey
      ? selected.bucket
      : null;

  const currentError =
    error?.key === predictionKey
      ? error.message
      : "";

  const handleSubmit = async () => {
    if (
      !selectedBucket ||
      submitting ||
      !available ||
      !connected ||
      !isAuthenticated ||
      isAdmin ||
      existingPrediction
    ) {
      return;
    }

    const requestKey = predictionKey;
    const requestBucket = selectedBucket;

    setSubmitting(true);
    setError(null);

    try {
      await submitPrediction(match.matchId, {
        innings: match.innings,
        over: nextOver,
        bucket: requestBucket,
      });

      setSubmitted((previous) => ({
        ...previous,
        [requestKey]: requestBucket,
      }));

      toast.success("Prediction submitted!");

    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Unable to submit prediction.";

      setError({
        key: requestKey,
        message,
      });

      toast.error(message);

    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="predictions"
      className="glass-card soft-glow p-5 md:p-6"
    >

      {/* Heading */}

      <div className="flex items-center gap-3 mb-6">

        <div className="w-11 h-11 rounded-xl
          bg-[#B8A5D6]/10 flex items-center
          justify-center shrink-0">

          <Target
            size={22}
            className="text-[#B8A5D6]"
          />

        </div>

        <div>

          <h2 className="page-title text-xl">
            Predict the next over
          </h2>

          <p className="text-xs text-[#A5A4B2] mt-1">
            Trust your cricket instincts
          </p>

        </div>

      </div>

      {/* Points information */}

      <div className="flex items-center gap-3
        rounded-xl bg-[#E5B9A5]/10 p-4 mb-6">

        <Trophy
          size={21}
          className="text-[#E5B9A5] shrink-0"
        />

        <div>

          <p className="text-sm font-semibold
            text-[#E5B9A5]">

            Earn up to 10 points

          </p>

          <p className="text-xs text-[#A5A4B2] mt-1">
            Correct: +10 · Adjacent: +3
          </p>

        </div>

      </div>

      {loading ? (

        <p role="status"
          className="text-sm text-[#A5A4B2]">
          Checking your account...
        </p>

      ) : !isAuthenticated ? (

        /* Guest state */

        <div className="text-center py-7">

          <LockKeyhole
            size={30}
            className="text-[#B8A5D6] mx-auto mb-4"
          />

          <h3 className="font-semibold">
            Join the prediction game
          </h3>

          <p className="text-sm text-[#A5A4B2]
            mt-2 mb-5">

            Sign in to make predictions and
            climb the leaderboard.

          </p>

          <Link
            to="/login"
            className="inline-flex items-center gap-2
              bg-[#B8A5D6] text-[#171923]
              rounded-xl px-5 py-3 text-sm
              font-semibold"
          >

            Sign in to predict
            <ArrowRight size={16} />

          </Link>

        </div>

      ) : isAdmin ? (

        /* Admin state */

        <div className="rounded-xl
          bg-[#171923]/60 p-5 text-center">

          <LockKeyhole
            size={25}
            className="text-[#A5A4B2] mx-auto mb-3"
          />

          <p className="text-sm text-[#A5A4B2]">
            Predictions are available to fan accounts only.
          </p>

        </div>

      ) : !available ? (

        /* Final over state */

        <div className="rounded-xl
          bg-[#171923]/60 p-5 text-center">

          <LockKeyhole
            size={25}
            className="text-[#E5B9A5] mx-auto mb-3"
          />

          <p className="text-sm text-[#E5B9A5]">
            Predictions are closed for this innings.
          </p>

          <p className="text-xs text-[#A5A4B2] mt-2">
            Wait for the next innings to begin.
          </p>

        </div>

      ) : (

        <>

          {/* Upcoming over information */}

          <div className="flex flex-wrap
            items-center justify-between
            gap-3 mb-5">

            <div>

              <p className="text-xs text-[#A5A4B2]">
                Predicting
              </p>

              <p className="font-semibold mt-1">
                Over {nextOver + 1}
              </p>

            </div>

            <span className="text-xs rounded-full
              bg-[#A3BFA8]/10 text-[#A3BFA8]
              px-3 py-2">

              Innings {match.innings}

            </span>

          </div>

          <p className="text-sm text-[#A5A4B2] mb-4">
            How many runs will {match.battingTeam}
            {" "}score in the next over?
          </p>

          {/* Prediction options */}

          <fieldset
            disabled={
              submitting ||
              Boolean(existingPrediction) ||
              !connected
            }
            className="space-y-3"
          >

            <legend className="sr-only">
              Choose a runs prediction
            </legend>

            {options.map((option) => {
              const Icon = option.icon;

              const active =
                existingPrediction
                  ? existingPrediction === option.bucket
                  : selectedBucket === option.bucket;

              return (
                <button
                  key={option.bucket}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelected({
                      key: predictionKey,
                      bucket: option.bucket,
                    });

                    setError(null);
                  }}
                  style={{
                    borderColor: active
                      ? option.color
                      : "#414354",

                    backgroundColor: active
                      ? `${option.color}15`
                      : "#17192380",
                  }}
                  className="w-full flex items-center
                    gap-4 rounded-xl border p-4
                    text-left transition
                    hover:brightness-110
                    disabled:cursor-not-allowed"
                >

                  <div
                    style={{
                      color: option.color,
                      backgroundColor:
                        `${option.color}15`,
                    }}
                    className="w-11 h-11 rounded-xl
                      flex items-center justify-center
                      shrink-0"
                  >

                    <Icon size={20} />

                  </div>

                  <div className="flex-1">

                    <p className="font-semibold text-sm">
                      {option.label}
                    </p>

                    <p className="text-xs
                      text-[#A5A4B2] mt-1">

                      {option.description}

                    </p>

                  </div>

                  <span
                    style={{ color: option.color }}
                    className="font-bold page-title text-xl"
                  >

                    {option.bucket}

                  </span>

                </button>
              );
            })}

          </fieldset>

          {/* Connection warning */}

          {!connected && (
            <p role="status"
              className="text-xs text-[#E5B9A5] mt-4">

              Waiting for live connection.
              Predictions are temporarily disabled.

            </p>
          )}

          {/* Submission error */}

          {currentError && (

            <div
              role="alert"
              className="rounded-xl p-3 mt-4
                bg-[#E5A5AE]/10 text-[#E5A5AE]
                text-sm"
            >

              {currentError}

            </div>

          )}

          {/* Submitted state */}

          {existingPrediction ? (

            <div
              role="status"
              className="flex items-center gap-3
                rounded-xl bg-[#A3BFA8]/10
                p-4 mt-5 text-[#A3BFA8]"
            >

              <CheckCircle2
                size={22}
                className="shrink-0"
              />

              <div>

                <p className="text-sm font-semibold">
                  Prediction locked!
                </p>

                <p className="text-xs mt-1">
                  Your prediction: {existingPrediction} runs
                </p>

              </div>

            </div>

          ) : (

            <button
              type="button"
              onClick={handleSubmit}
              disabled={
                !selectedBucket ||
                submitting ||
                !connected
              }
              className="w-full mt-5 py-3.5
                rounded-xl bg-[#B8A5D6]
                text-[#171923] font-semibold
                text-sm flex items-center
                justify-center gap-2
                hover:bg-[#C8B9E0] transition
                disabled:opacity-40
                disabled:cursor-not-allowed"
            >

              {submitting ? (

                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                  Submitting...
                </>

              ) : (

                <>
                  <Target size={18} />
                  Submit prediction
                </>

              )}

            </button>

          )}

          <p className="text-xs text-[#A5A4B2]
            text-center mt-4">

            Predictions lock when the selected over begins.

          </p>

        </>

      )}

    </section>
  );
}