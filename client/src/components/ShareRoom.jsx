import { useState } from "react";
import { QrCode, X, Check } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";

export default function ShareRoom({ roomLink, copyRoomLink, onClose }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(roomLink);
      copyRoomLink?.(); // optional external handler
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  const encodedLink = encodeURIComponent(roomLink);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close share dialog"
        >
          <X size={20} />
        </button>

        <div className="modal-icon">
          <QrCode size={30} />
        </div>

        <h2>Share Meeting Room</h2>
        <p>Invite people using link, QR code or social sharing.</p>

        <div className="qr-box">
          <QRCodeCanvas value={roomLink} size={160} />
        </div>

        <div className="copy-box">
          <input value={roomLink} readOnly />

          <button type="button" onClick={handleCopy}>
            {copied ? <Check size={16} /> : "Copy"}
          </button>
        </div>

        <div className="share-buttons">
          <a
            href={`mailto:?subject=Join my MeetNova room&body=${encodedLink}`}
          >
            Gmail
          </a>

          <a
            href={`https://wa.me/?text=${encodedLink}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>

          <a
            href={`https://outlook.live.com/mail/0/deeplink/compose?body=${encodedLink}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Outlook
          </a>
        </div>
      </div>
    </div>
  );
}