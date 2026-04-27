import { useEffect, useState } from "react";

export default function useDevices() {
  const [cameras, setCameras] = useState([]);
  const [microphones, setMicrophones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isSupported =
    typeof navigator !== "undefined" &&
    navigator.mediaDevices &&
    navigator.mediaDevices.enumerateDevices;

  const loadDevices = async () => {
    if (!isSupported) {
      setError("Media devices not supported in this browser.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Try without forcing permission first
      let devices = await navigator.mediaDevices.enumerateDevices();

      // If labels empty → request permission once
      const hasLabels = devices.some((d) => d.label);

      if (!hasLabels) {
        await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });

        devices = await navigator.mediaDevices.enumerateDevices();
      }

      const videoDevices = devices.filter(
        (device) => device.kind === "videoinput"
      );

      const audioDevices = devices.filter(
        (device) => device.kind === "audioinput"
      );

      setCameras(videoDevices);
      setMicrophones(audioDevices);
    } catch (err) {
      console.error("Device load error:", err);
      setError("Unable to access camera/microphone.");
      setCameras([]);
      setMicrophones([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDevices();

    if (!isSupported) return;

    const handleDeviceChange = () => {
      loadDevices();
    };

    navigator.mediaDevices.addEventListener(
      "devicechange",
      handleDeviceChange
    );

    return () => {
      navigator.mediaDevices.removeEventListener(
        "devicechange",
        handleDeviceChange
      );
    };
  }, []);

  return {
    cameras,
    microphones,
    loading,
    error,
    loadDevices,
    isSupported
  };
}