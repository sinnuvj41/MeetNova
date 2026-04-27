import { useEffect, useMemo, useRef, useState } from "react";
import {
  Video,
  Mic,
  MicOff,
  VideoOff,
  MonitorUp,
  MessageCircle,
  Settings,
  PhoneOff,
  Copy,
  Share2,
  Smile,
  X,
  Trash2,
  Download,
  Upload,
  CheckCheck,
  Circle,
  Send
} from "lucide-react";
import EmojiPicker from "emoji-picker-react";

import socket from "../socket";
import useMediaStream from "../hooks/useMediaStream";
import useScreenShare from "../hooks/useScreenShare";
import useWebRTC from "../hooks/useWebRTC";
import { downloadChatAsText } from "../utils/chatExport";
import { translateText } from "../utils/translateText";
import DemoRemoteVideo from "./DemoRemoteVideo";

const CHAT_EVENT = "chat-message";

const createSystemMessage = () => ({
  id: crypto.randomUUID(),
  sender: "MeetNova",
  text: "Welcome to premium meeting room 🚀",
  originalText: "",
  language: "system",
  time: "Just now",
  createdAt: Date.now(),
  system: true,
  status: "seen"
});

const formatTime = () =>
  new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });

export default function CallInterface({
  roomId,
  name,
  cameraOn,
  setCameraOn,
  micOn,
  setMicOn,
  selectedLanguage,
  selectedCamera,
  selectedMic,
  copyRoomLink,
  openShare,
  openSettings,
  openFeedback
}) {
  const {
    localVideoRef,
    localStream,
    mediaError,
    toggleCamera,
    toggleMic
  } = useMediaStream(selectedCamera, selectedMic);

  const { screenSharing, toggleScreenShare } = useScreenShare(localVideoRef);
  const { remoteStreams } = useWebRTC(roomId, name, localStream);

  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const [chatOpen, setChatOpen] = useState(true);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [chatMessages, setChatMessages] = useState(() => [createSystemMessage()]);

  const displayName = useMemo(() => {
    return name?.trim() || "Guest User";
  }, [name]);

  useEffect(() => {
    const handleIncomingMessage = (data) => {
      if (!data) return;

      const normalizedMessage = {
        id: data.id || crypto.randomUUID(),
        sender: data.sender || "Guest User",
        text: data.text || data.message || "",
        originalText: data.originalText || "",
        language: data.language || selectedLanguage,
        time: data.time || formatTime(),
        createdAt: data.createdAt || Date.now(),
        system: Boolean(data.system),
        status: "seen"
      };

      if (!normalizedMessage.text.trim()) return;

      setChatMessages((prev) => [...prev, normalizedMessage]);
    };

    socket.on(CHAT_EVENT, handleIncomingMessage);

    return () => {
      socket.off(CHAT_EVENT, handleIncomingMessage);
    };
  }, [selectedLanguage]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isSending]);

  const handleCameraToggle = async () => {
    try {
      const isEnabled = await toggleCamera();
      setCameraOn(isEnabled);
    } catch (error) {
      console.error("Camera toggle failed:", error);
    }
  };

  const handleMicToggle = () => {
    try {
      const isEnabled = toggleMic();
      setMicOn(isEnabled);
    } catch (error) {
      console.error("Microphone toggle failed:", error);
    }
  };

  const buildMessagePayload = ({ text, originalText = "", type = "text" }) => ({
    id: crypto.randomUUID(),
    roomId,
    sender: displayName,
    text,
    originalText,
    language: selectedLanguage,
    type,
    time: formatTime(),
    createdAt: Date.now(),
    status: "sent"
  });

  const sendMessage = async () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || isSending) return;

    setMessage("");
    setEmojiOpen(false);
    setIsSending(true);

    try {
      const translatedMessage = await translateText(
        trimmedMessage,
        selectedLanguage
      );

      const payload = buildMessagePayload({
        text: translatedMessage || trimmedMessage,
        originalText:
          translatedMessage && translatedMessage !== trimmedMessage
            ? trimmedMessage
            : ""
      });

      socket.emit(CHAT_EVENT, payload);
      setChatMessages((prev) => [...prev, payload]);
    } catch (error) {
      console.error("Message send failed:", error);

      const fallbackPayload = buildMessagePayload({
        text: trimmedMessage,
        originalText: "",
        type: "text"
      });

      socket.emit(CHAT_EVENT, fallbackPayload);
      setChatMessages((prev) => [...prev, fallbackPayload]);
    } finally {
      setIsSending(false);
    }
  };

  const deleteMessage = (messageId) => {
    setChatMessages((prev) => prev.filter((item) => item.id !== messageId));
  };

  const clearChat = () => {
    setChatMessages([createSystemMessage()]);
  };

  const saveChat = () => {
    downloadChatAsText(chatMessages, roomId);
  };

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const payload = buildMessagePayload({
      text: `📎 ${file.name}`,
      originalText: `Uploaded file: ${file.name}`,
      type: "file"
    });

    socket.emit(CHAT_EVENT, payload);
    setChatMessages((prev) => [...prev, payload]);

    event.target.value = "";
  };

  const handleEnterKey = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="call-page">
      <header className="call-header">
        <div className="brand-mini">
          <div className="brand-logo small">
            <Video size={22} />
          </div>

          <div>
            <h3>MeetNova Room</h3>
            <p>{roomId || "Private room"}</p>
          </div>
        </div>

        <button className="share-header-btn" type="button" onClick={openShare}>
          <Share2 size={18} />
          Share Room
        </button>
      </header>

      <main className={`call-layout ${chatOpen ? "with-chat" : ""}`}>
        <section className="video-area">
          {mediaError && <div className="media-error">{mediaError}</div>}

          <div className="video-grid">
            <div className="video-card main-video">
              {localStream && (
                <video
                  ref={localVideoRef}
                  className="local-video"
                  autoPlay
                  muted
                  playsInline
                />
              )}

              {!cameraOn && (
                <div className="camera-off-overlay">
                  <div className="video-avatar">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                </div>
              )}

              <span className="video-name">{displayName}</span>
              <span className="live-pill">You</span>
            </div>

            {remoteStreams.map((item) => (
              <div className="video-card" key={item.id}>
                <video
                  className="remote-video"
                  autoPlay
                  playsInline
                  ref={(video) => {
                    if (video && item.stream) {
                      video.srcObject = item.stream;
                    }
                  }}
                />

                <span className="video-name">{item.name || "Guest User"}</span>
              </div>
            ))}

            {remoteStreams.length === 0 && <DemoRemoteVideo />}
          </div>

          <div className="toolbar">
            <button type="button" onClick={openShare} aria-label="Share room">
              <Share2 size={20} />
            </button>

            <button type="button" onClick={copyRoomLink} aria-label="Copy room link">
              <Copy size={20} />
            </button>

            <button
              type="button"
              className={!cameraOn ? "danger" : ""}
              onClick={handleCameraToggle}
              aria-label={cameraOn ? "Turn off camera" : "Turn on camera"}
            >
              {cameraOn ? <Video size={20} /> : <VideoOff size={20} />}
            </button>

            <button
              type="button"
              className={!micOn ? "danger" : ""}
              onClick={handleMicToggle}
              aria-label={micOn ? "Mute microphone" : "Unmute microphone"}
            >
              {micOn ? <Mic size={20} /> : <MicOff size={20} />}
            </button>

            <button
              type="button"
              className={screenSharing ? "active-share" : ""}
              onClick={toggleScreenShare}
              aria-label="Toggle screen share"
            >
              <MonitorUp size={20} />
            </button>

            <button
              type="button"
              onClick={() => setChatOpen((prev) => !prev)}
              aria-label="Toggle chat"
            >
              <MessageCircle size={20} />
            </button>

            <button type="button" onClick={openSettings} aria-label="Open settings">
              <Settings size={20} />
            </button>

            <button
              type="button"
              className="end-call"
              onClick={openFeedback}
              aria-label="End call"
            >
              <PhoneOff size={20} />
            </button>
          </div>
        </section>

        {chatOpen && (
          <aside className="chat-panel">
            <div className="panel-header">
              <div>
                <h3>Live Chat</h3>
                <p className="online-status">
                  <Circle size={8} fill="currentColor" />
                  Online · seen just now
                </p>
              </div>

              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close chat"
              >
                <X size={18} />
              </button>
            </div>

            <div className="chat-actions">
              <button type="button" onClick={saveChat}>
                <Download size={17} />
                Save
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={17} />
                Upload
              </button>

              <button type="button" onClick={clearChat}>
                <Trash2 size={17} />
                Clear
              </button>

              <input
                ref={fileInputRef}
                type="file"
                className="hidden-file"
                onChange={handleFileUpload}
              />
            </div>

            <div className="messages whatsapp-messages">
              {chatMessages.length === 0 ? (
                <div className="empty-chat">No messages yet</div>
              ) : (
                chatMessages.map((item) => {
                  const isMe = item.sender === displayName;

                  return (
                    <div
                      className={`wa-row ${isMe ? "me" : "other"} ${
                        item.system ? "system" : ""
                      }`}
                      key={item.id}
                    >
                      <div className="wa-bubble">
                        {!isMe && !item.system && (
                          <strong className="wa-sender">{item.sender}</strong>
                        )}

                        <span className="wa-text">{item.text}</span>

                        {item.originalText && item.originalText !== item.text && (
                          <small className="translated-note">
                            Original: {item.originalText}
                          </small>
                        )}

                        <div className="wa-meta">
                          <span>{item.time || "Just now"}</span>
                          {isMe && (
                            <CheckCheck className="blue-tick" size={15} />
                          )}
                        </div>

                        {!item.system && (
                          <button
                            type="button"
                            className="wa-delete"
                            onClick={() => deleteMessage(item.id)}
                            aria-label="Delete message"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {isSending && (
                <div className="wa-row me">
                  <div className="wa-bubble sending-bubble">
                    <span className="typing-loader">
                      <i />
                      <i />
                      <i />
                    </span>

                    <div className="wa-meta">
                      <span>Sending</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {emojiOpen && (
              <div className="emoji-box">
                <EmojiPicker
                  onEmojiClick={(emoji) =>
                    setMessage((prev) => `${prev}${emoji.emoji}`)
                  }
                  theme="dark"
                />
              </div>
            )}

            <div className="chat-input wa-input">
              <button
                type="button"
                onClick={() => setEmojiOpen((prev) => !prev)}
                aria-label="Open emoji picker"
              >
                <Smile size={20} />
              </button>

              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={handleEnterKey}
                placeholder="Message..."
                disabled={isSending}
              />

              <button
                type="button"
                onClick={sendMessage}
                disabled={!message.trim() || isSending}
              >
                {isSending ? "..." : <Send size={18} />}
              </button>
            </div>
          </aside>
        )}
      </main>
    </div>
  );
}