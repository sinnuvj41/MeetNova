import { useEffect, useMemo, useRef, useState } from "react";
import Landing from "./components/Landing";
import LoadingScreen from "./components/LoadingScreen";
import CallInterface from "./components/CallInterface";
import ShareRoom from "./components/ShareRoom";
import SettingsPanel from "./components/SettingsPanel";
import FeedbackPopup from "./components/FeedbackPopup";
import Toast from "./components/Toast";
import "./index.css";

export default function App() {
  const loadingTimerRef = useRef(null);

  const [screen, setScreen] = useState("landing");
  const [roomId, setRoomId] = useState("");
  const [name, setName] = useState("");

  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);

  const [shareOpen, setShareOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const [toast, setToast] = useState({
    message: "",
    type: "success"
  });

  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [selectedCamera, setSelectedCamera] = useState("");
  const [selectedMic, setSelectedMic] = useState("");

  const cleanRoomId = roomId.trim();
  const cleanName = name.trim();

  const roomLink = useMemo(() => {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "http://localhost:5173";

    return `${origin}/room/${cleanRoomId || "demo-room"}`;
  }, [cleanRoomId]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const joinCall = () => {
    if (!cleanRoomId || !cleanName) {
      showToast("Please enter Room ID and Name", "warning");
      return;
    }

    setScreen("loading");

    loadingTimerRef.current = setTimeout(() => {
      setScreen("call");
      showToast("Meeting room joined successfully", "success");
    }, 1200);
  };

  const copyRoomLink = async () => {
    try {
      await navigator.clipboard.writeText(roomLink);
      showToast("Room link copied", "success");
    } catch (error) {
      console.error("Copy failed:", error);
      showToast("Unable to copy room link", "error");
    }
  };

  const exitCall = () => {
    setFeedbackOpen(false);
    setShareOpen(false);
    setSettingsOpen(false);
    setScreen("landing");
    showToast("Call ended", "success");
  };

  useEffect(() => {
    return () => {
      if (loadingTimerRef.current) {
        clearTimeout(loadingTimerRef.current);
      }
    };
  }, []);

  return (
    <>
      {screen === "landing" && (
        <Landing
          roomId={roomId}
          setRoomId={setRoomId}
          name={name}
          setName={setName}
          joinCall={joinCall}
        />
      )}

      {screen === "loading" && <LoadingScreen />}

      {screen === "call" && (
        <CallInterface
          roomId={cleanRoomId}
          name={cleanName}
          roomLink={roomLink}
          cameraOn={cameraOn}
          setCameraOn={setCameraOn}
          micOn={micOn}
          setMicOn={setMicOn}
          selectedLanguage={selectedLanguage}
          selectedCamera={selectedCamera}
          selectedMic={selectedMic}
          copyRoomLink={copyRoomLink}
          openShare={() => setShareOpen(true)}
          openSettings={() => setSettingsOpen(true)}
          openFeedback={() => setFeedbackOpen(true)}
        />
      )}

      {shareOpen && (
        <ShareRoom
          roomLink={roomLink}
          copyRoomLink={copyRoomLink}
          onClose={() => setShareOpen(false)}
        />
      )}

      {settingsOpen && (
        <SettingsPanel
          selectedLanguage={selectedLanguage}
          setSelectedLanguage={setSelectedLanguage}
          selectedCamera={selectedCamera}
          setSelectedCamera={setSelectedCamera}
          selectedMic={selectedMic}
          setSelectedMic={setSelectedMic}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {feedbackOpen && (
        <FeedbackPopup
          onExit={exitCall}
          onCancel={() => setFeedbackOpen(false)}
        />
      )}

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </>
  );
}