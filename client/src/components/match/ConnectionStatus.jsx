import {
  Wifi,
  WifiOff,
  RefreshCw,
} from "lucide-react";

export default function ConnectionStatus({ status }) {
  const configurations = {
    connected: {
      label: "Live connection",
      icon: Wifi,
      color: "text-[#A3BFA8]",
      background: "bg-[#A3BFA8]/10",
    },

    connecting: {
      label: "Connecting...",
      icon: RefreshCw,
      color: "text-[#B8A5D6]",
      background: "bg-[#B8A5D6]/10",
    },

    reconnecting: {
      label: "Reconnecting...",
      icon: RefreshCw,
      color: "text-[#E5B9A5]",
      background: "bg-[#E5B9A5]/10",
    },

    disconnected: {
      label: "Disconnected",
      icon: WifiOff,
      color: "text-[#E5A5AE]",
      background: "bg-[#E5A5AE]/10",
    },
  };

  const config =
    configurations[status] ||
    configurations.disconnected;

  const Icon = config.icon;

  return (
    <div
      role="status"
      className={`inline-flex items-center gap-2
        px-3 py-2 rounded-full text-xs font-medium
        ${config.color} ${config.background}`}
    >
      <Icon
        size={15}
        aria-hidden="true"
        className={
          status === "connecting" ||
          status === "reconnecting"
            ? "animate-spin"
            : ""
        }
      />

      {config.label}
    </div>
  );
}