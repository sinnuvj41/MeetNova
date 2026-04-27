import { useCallback, useRef, useState } from "react";

const isScreenShareSupported = () => {
  return Boolean(
    typeof navigator !== "undefined" &&
      navigator.mediaDevices &&
      navigator.mediaDevices.getDisplayMedia
  );
};

export default function useScreenShare(localVideoRef) {
  const screenStreamRef = useRef(null);
  const originalStreamRef = useRef(null);

  const [screenSharing, setScreenSharing] = useState(false);
  const [screenShareError, setScreenShareError] = useState("");

  const stopScreenTracks = useCallback(() => {
    if (!screenStreamRef.current) return;

    screenStreamRef.current.getTracks().forEach((track) => {
      track.stop();
    });

    screenStreamRef.current = null;
  }, []);

  const stopScreenShare = useCallback(() => {
    if (!localVideoRef.current) return;

    stopScreenTracks();

    if (originalStreamRef.current) {
      localVideoRef.current.srcObject = originalStreamRef.current;
    }

    setScreenSharing(false);
  }, [localVideoRef, stopScreenTracks]);

  const startScreenShare = useCallback(async () => {
    if (!isScreenShareSupported()) {
      setScreenShareError("Screen sharing is not supported in this browser.");
      return;
    }

    if (!localVideoRef.current) return;

    setScreenShareError("");

    try {
      originalStreamRef.current = localVideoRef.current.srcObject;

      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });

      screenStreamRef.current = screenStream;
      localVideoRef.current.srcObject = screenStream;
      setScreenSharing(true);

      const screenTrack = screenStream.getVideoTracks()[0];

      if (screenTrack) {
        screenTrack.onended = () => {
          stopScreenShare();
        };
      }
    } catch (error) {
      console.warn("Screen share cancelled or failed:", error);

      if (error?.name !== "NotAllowedError") {
        setScreenShareError("Unable to start screen sharing.");
      }

      setScreenSharing(false);
    }
  }, [localVideoRef, stopScreenShare]);

  const toggleScreenShare = useCallback(() => {
    if (screenSharing) {
      stopScreenShare();
    } else {
      startScreenShare();
    }
  }, [screenSharing, startScreenShare, stopScreenShare]);

  return {
    screenSharing,
    screenShareError,
    startScreenShare,
    stopScreenShare,
    toggleScreenShare
  };
}