import { useCallback, useEffect, useRef, useState } from "react";

const getMediaErrorMessage = (error) => {
  if (!error) return "Unable to access camera or microphone.";

  switch (error.name) {
    case "NotAllowedError":
    case "PermissionDeniedError":
      return "Camera or microphone permission was denied.";
    case "NotFoundError":
    case "DevicesNotFoundError":
      return "No camera or microphone device was found.";
    case "NotReadableError":
    case "TrackStartError":
      return "Camera or microphone is already in use by another app.";
    case "OverconstrainedError":
    case "ConstraintNotSatisfiedError":
      return "Selected camera or microphone is not available.";
    case "SecurityError":
      return "Camera and microphone require HTTPS or localhost.";
    default:
      return "Unable to access camera or microphone.";
  }
};

const isMediaSupported = () => {
  return Boolean(
    typeof navigator !== "undefined" &&
      navigator.mediaDevices &&
      navigator.mediaDevices.getUserMedia
  );
};

export default function useMediaStream(selectedCameraId, selectedMicrophoneId) {
  const localVideoRef = useRef(null);
  const streamRef = useRef(null);
  const requestIdRef = useRef(0);

  const [localStream, setLocalStream] = useState(null);
  const [mediaError, setMediaError] = useState("");
  const [isMediaLoading, setIsMediaLoading] = useState(false);

  const stopMediaTracks = useCallback((stream) => {
    if (!stream) return;

    stream.getTracks().forEach((track) => {
      track.stop();
    });
  }, []);

  const attachStreamToVideo = useCallback(async (stream) => {
    const videoElement = localVideoRef.current;

    if (!videoElement || !stream) return;

    if (videoElement.srcObject !== stream) {
      videoElement.srcObject = stream;
    }

    try {
      await videoElement.play();
    } catch (error) {
      console.warn("Video autoplay is waiting for user interaction:", error);
    }
  }, []);

  const startMedia = useCallback(async () => {
    if (!isMediaSupported()) {
      setMediaError("Media devices are not supported in this browser.");
      return null;
    }

    const currentRequestId = requestIdRef.current + 1;
    requestIdRef.current = currentRequestId;

    setIsMediaLoading(true);
    setMediaError("");

    try {
      stopMediaTracks(streamRef.current);

      const constraints = {
        video: selectedCameraId
          ? { deviceId: { exact: selectedCameraId } }
          : true,
        audio: selectedMicrophoneId
          ? {
              deviceId: { exact: selectedMicrophoneId },
              echoCancellation: true,
              noiseSuppression: true
            }
          : {
              echoCancellation: true,
              noiseSuppression: true
            }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);

      if (requestIdRef.current !== currentRequestId) {
        stopMediaTracks(stream);
        return null;
      }

      streamRef.current = stream;
      setLocalStream(stream);

      await attachStreamToVideo(stream);

      return stream;
    } catch (error) {
      console.error("Media access error:", error);

      setMediaError(getMediaErrorMessage(error));
      streamRef.current = null;
      setLocalStream(null);

      return null;
    } finally {
      if (requestIdRef.current === currentRequestId) {
        setIsMediaLoading(false);
      }
    }
  }, [
    selectedCameraId,
    selectedMicrophoneId,
    attachStreamToVideo,
    stopMediaTracks
  ]);

  const stopMedia = useCallback(() => {
    stopMediaTracks(streamRef.current);

    streamRef.current = null;
    setLocalStream(null);
  }, [stopMediaTracks]);

  const toggleCamera = useCallback(async () => {
    const stream = streamRef.current;

    if (!stream) {
      const newStream = await startMedia();
      return Boolean(newStream?.getVideoTracks()?.[0]?.enabled);
    }

    const videoTrack = stream.getVideoTracks()[0];

    if (!videoTrack) {
      const newStream = await startMedia();
      return Boolean(newStream?.getVideoTracks()?.[0]?.enabled);
    }

    videoTrack.enabled = !videoTrack.enabled;
    await attachStreamToVideo(stream);

    return videoTrack.enabled;
  }, [attachStreamToVideo, startMedia]);

  const toggleMic = useCallback(() => {
    const stream = streamRef.current;

    if (!stream) return false;

    const audioTrack = stream.getAudioTracks()[0];

    if (!audioTrack) return false;

    audioTrack.enabled = !audioTrack.enabled;

    return audioTrack.enabled;
  }, []);

  useEffect(() => {
    startMedia();

    return () => {
      requestIdRef.current += 1;
      stopMediaTracks(streamRef.current);
      streamRef.current = null;
    };
  }, [startMedia, stopMediaTracks]);

  useEffect(() => {
    if (localStream) {
      attachStreamToVideo(localStream);
    }
  }, [localStream, attachStreamToVideo]);

  return {
    localVideoRef,
    localStream,
    mediaError,
    isMediaLoading,
    startMedia,
    stopMedia,
    toggleCamera,
    toggleMic
  };
}