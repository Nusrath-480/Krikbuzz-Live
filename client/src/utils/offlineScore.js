const STORAGE_KEY = "krikbuzz_offline_score_v1";

export const saveOfflineScore = (match) => {
  if (!match || match.matchId !== "demo") return;

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        match,
        savedAt: new Date().toISOString(),
      })
    );
  } catch {
    // Storage may be unavailable.
  }
};

export const getOfflineScore = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return null;

    const data = JSON.parse(stored);

    if (
      data?.match?.matchId !== "demo" ||
      !Number.isFinite(data.match.lastSeq) ||
      !Number.isFinite(Date.parse(data.savedAt))
    ) {
      return null;
    }

    return data;
  } catch {
    return null;
  }
};