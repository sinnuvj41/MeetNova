import { useState } from "react";
import { ThumbsDown, ThumbsUp, X } from "lucide-react";

export default function FeedbackPopup({ onExit, onCancel }) {
  const [selectedFeedback, setSelectedFeedback] = useState(null);

  const handleExit = () => {
    onExit?.(selectedFeedback);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="feedback-card">
        <button
          type="button"
          className="modal-close-btn"
          onClick={onCancel}
          aria-label="Close feedback popup"
        >
          <X size={18} />
        </button>

        <h2>How was your call?</h2>
        <p>Your feedback helps improve the meeting experience.</p>

        <div className="feedback-icons">
          <button
            type="button"
            className={selectedFeedback === "positive" ? "selected" : ""}
            onClick={() => setSelectedFeedback("positive")}
            aria-label="Good call experience"
          >
            <ThumbsUp size={34} />
          </button>

          <button
            type="button"
            className={selectedFeedback === "negative" ? "selected" : ""}
            onClick={() => setSelectedFeedback("negative")}
            aria-label="Poor call experience"
          >
            <ThumbsDown size={34} />
          </button>
        </div>

        <div className="feedback-actions">
          <button type="button" onClick={handleExit}>
            End Call
          </button>

          <button type="button" onClick={onCancel}>
            Stay in Call
          </button>
        </div>
      </div>
    </div>
  );
}