const teams = {
  India: {
    abbreviation: "IND",
    background: "#86A9D6",
    color: "#171923",
  },

  Australia: {
    abbreviation: "AUS",
    background: "#D6C58B",
    color: "#171923",
  },
};

export default function TeamBadge({
  team,
  size = "large",
}) {
  const details = teams[team] || {
    abbreviation: team?.slice(0, 3).toUpperCase() || "---",
    background: "#B8A5D6",
    color: "#171923",
  };

  return (
    <div
      aria-label={team}
      style={{
        backgroundColor: details.background,
        color: details.color,
      }}
      className={`flex items-center justify-center
        rounded-2xl font-bold page-title shrink-0
        ${
          size === "large"
            ? "w-16 h-16 text-xl"
            : "w-10 h-10 text-xs"
        }`}
    >
      {details.abbreviation}
    </div>
  );
}