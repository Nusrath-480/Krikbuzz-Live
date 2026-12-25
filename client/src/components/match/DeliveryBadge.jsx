export default function DeliveryBadge({
  ball,
  small = false,
}) {
  const configurations = {
    dot: {
      label: "0",
      color: "bg-[#A5A4B2]/10 text-[#A5A4B2]",
    },

    single: {
      label: "1",
      color: "bg-[#B8A5D6]/10 text-[#B8A5D6]",
    },

    double: {
      label: "2",
      color: "bg-[#B8A5D6]/10 text-[#B8A5D6]",
    },

    triple: {
      label: "3",
      color: "bg-[#B8A5D6]/10 text-[#B8A5D6]",
    },

    four: {
      label: "4",
      color: "bg-[#86B8B5]/20 text-[#86B8B5]",
    },

    six: {
      label: "6",
      color: "bg-[#A3BFA8]/20 text-[#A3BFA8]",
    },

    wicket: {
      label: "W",
      color: "bg-[#E5A5AE]/20 text-[#E5A5AE]",
    },

    wide: {
      label: "WD",
      color: "bg-[#E5B9A5]/15 text-[#E5B9A5]",
    },

    "no-ball": {
      label: "NB",
      color: "bg-[#E5B9A5]/15 text-[#E5B9A5]",
    },
  };

  const config = configurations[ball.event] || {
    label: String(ball.runs ?? 0),
    color: "bg-white/5 text-[#A5A4B2]",
  };

  return (
    <span
      aria-label={`${ball.event} delivery`}
      title={ball.event}
      className={`inline-flex items-center justify-center
        shrink-0 font-bold rounded-xl
        ${config.color}
        ${
          small
            ? "w-8 h-8 text-xs"
            : "w-11 h-11 text-sm"
        }`}
    >
      {config.label}
    </span>
  );
}