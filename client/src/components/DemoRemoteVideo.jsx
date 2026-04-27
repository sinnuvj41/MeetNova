import { Wifi, Mic, Video } from "lucide-react";

export default function DemoRemoteVideo({
  name = "Demo Guest",
  label = "Demo Mode",
  quality = "HD",
  micStatus = "Active"
}) {
  const initial = name?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="video-card demo-remote-card">
      
      {/* Avatar */}
      <div className="demo-user-avatar" aria-label="Demo user avatar">
        <span>{initial}</span>
      </div>

      {/* Pulse animation */}
      <div className="demo-pulse-ring" />

      {/* User name */}
      <span className="video-name">{name}</span>

      {/* Status pill */}
      <span className="live-pill remote-pill">
        <Wifi size={13} />
        {label}
      </span>

      {/* Bottom status */}
      <div className="demo-status-row">
        <span>
          <Video size={14} />
          {quality}
        </span>

        <span>
          <Mic size={14} />
          {micStatus}
        </span>
      </div>
    </div>
  );
}