export const formatOvers = (legalBalls) => {
  const overs = Math.floor(legalBalls / 6);
  const balls = legalBalls % 6;

  return `${overs}.${balls}`;
};

export const calculateRunRate = (runs, legalBalls) => {
  if (legalBalls === 0) return 0;

  return Number(
    ((runs * 6) / legalBalls).toFixed(2)
  );
};

export const getRunsBucket = (runs) => {
  if (runs <= 5) return "0-5";
  if (runs <= 10) return "6-10";

  return "11+";
};

export const calculatePredictionPoints = (
  predictedBucket,
  actualBucket
) => {
  const buckets = ["0-5", "6-10", "11+"];

  const predicted = buckets.indexOf(predictedBucket);
  const actual = buckets.indexOf(actualBucket);

  if (predicted === -1 || actual === -1) return 0;

  const difference = Math.abs(predicted - actual);

  if (difference === 0) return 10;
  if (difference === 1) return 3;

  return 0;
};