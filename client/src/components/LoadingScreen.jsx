import { Video, Mic, ShieldCheck } from "lucide-react";

export default function LoadingScreen({
  title = "Preparing your meeting room",
  subtitle = "Please allow camera & microphone access to continue"
}) {
  return (
    <div className="loading-page" role="status" aria-live="polite">
      <div className="loading-card">
        <div className="loading-logo" aria-hidden="true">
          <Video size={34} />
        </div>

        <div className="loader-ring" aria-hidden="true" />

        <h2>{title}</h2>
        <p>{subtitle}</p>

        <div className="loading-permissions">
          <span>
            <Video size={16} />
            Camera
          </span>

          <span>
            <Mic size={16} />
            Microphone
          </span>

          <span>
            <ShieldCheck size={16} />
            Secure
          </span>
        </div>

        <div className="loading-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
      </div>
    </div>
  );
}