import { useMemo, useState } from "react";
import { ShieldCheck, X } from "lucide-react";

export default function Landing({
  roomId,
  setRoomId,
  name,
  setName,
  joinCall
}) {
  const [agree, setAgree] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);
  const [error, setError] = useState("");

  const canJoin = useMemo(() => {
    return roomId.trim().length >= 3 && name.trim().length >= 2 && agree;
  }, [roomId, name, agree]);

  const handleJoin = (event) => {
    event.preventDefault();

    if (!roomId.trim()) {
      setError("Please enter a room ID.");
      return;
    }

    if (roomId.trim().length < 3) {
      setError("Room ID must be at least 3 characters.");
      return;
    }

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }

    if (!agree) {
      setError("Please accept the Privacy Policy.");
      return;
    }

    setError("");
    joinCall();
  };

  return (
    <div className="landing-page">
      <div className="landing-card">
        <div className="hero-content">
          <span className="badge">Premium Video Calling</span>

          <h2>MeetNova</h2>

          <p>
            Secure, fast and modern video meetings with chat, screen share and
            AI-powered experience.
          </p>
        </div>

        <form className="form-box" onSubmit={handleJoin}>
          <label htmlFor="roomId">Room ID</label>
          <input
            id="roomId"
            value={roomId}
            onChange={(event) => {
              setRoomId(event.target.value);
              setError("");
            }}
            placeholder="Enter room id"
            autoComplete="off"
          />

          <label htmlFor="name">Your Name</label>
          <input
            id="name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
            placeholder="Enter your name"
            autoComplete="name"
          />

          <div className="policy-row">
            <input
              id="privacyAgreement"
              type="checkbox"
              checked={agree}
              onChange={() => {
                setAgree((prev) => !prev);
                setError("");
              }}
            />

            <label htmlFor="privacyAgreement">
              I agree to{" "}
              <button
                type="button"
                className="policy-link-btn"
                onClick={() => setShowPolicy(true)}
              >
                Privacy Policy
              </button>
            </label>
          </div>

          {error && <p className="form-error">{error}</p>}

          <button className="join-btn" type="submit" disabled={!canJoin}>
            Join Meeting
          </button>
        </form>
      </div>

      {showPolicy && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="policy-card">
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setShowPolicy(false)}
              aria-label="Close privacy policy"
            >
              <X size={18} />
            </button>

            <div className="policy-header">
              <ShieldCheck size={22} />
              <h3>Privacy Policy</h3>
            </div>

            <div className="policy-content">
              <p>
                MeetNova respects your privacy. This demo application does not
                permanently store or sell your personal data.
              </p>

              <p>
                Camera and microphone access is used only for live communication
                during meetings.
              </p>

              <p>
                Chat messages and shared file names are used within the active
                meeting session for demonstration purposes.
              </p>

              <p>
                Buyers can connect their own backend, database, and production
                privacy policy before publishing a live service.
              </p>
            </div>

            <button
              type="button"
              className="save-btn"
              onClick={() => setShowPolicy(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}