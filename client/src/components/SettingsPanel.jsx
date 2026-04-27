import { useState } from "react";
import { X, Camera, Mic, Languages, SlidersHorizontal } from "lucide-react";
import useDevices from "../hooks/useDevices";
import { languages } from "../data/languages";

export default function SettingsPanel({
  selectedLanguage,
  setSelectedLanguage,
  selectedCamera,
  setSelectedCamera,
  selectedMic,
  setSelectedMic,
  onClose
}) {
  const { cameras, microphones } = useDevices();

  const [videoQuality, setVideoQuality] = useState("default");
  const [frameRate, setFrameRate] = useState("default");
  const [preferences, setPreferences] = useState({
    noiseSuppression: true,
    bestQuality: false,
    wideAspectRatio: false
  });

  const updatePreference = (key) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="settings-card">
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close settings"
        >
          <X size={20} />
        </button>

        <h2>Meeting Settings</h2>
        <p>Camera, audio, Google Translate and meeting preferences.</p>

        <div className="settings-section-title">
          <Camera size={17} />
          VIDEO
        </div>

        <div className="settings-grid">
          <div>
            <label htmlFor="cameraDevice">Camera</label>
            <select
              id="cameraDevice"
              value={selectedCamera || ""}
              onChange={(event) => setSelectedCamera(event.target.value)}
            >
              <option value="">Default Camera</option>
              {cameras.map((camera, index) => (
                <option key={camera.deviceId || index} value={camera.deviceId}>
                  {camera.label || `Camera ${index + 1}`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="videoQuality">Quality</label>
            <select
              id="videoQuality"
              value={videoQuality}
              onChange={(event) => setVideoQuality(event.target.value)}
            >
              <option value="default">Default</option>
              <option value="720p">HD 720p</option>
              <option value="1080p">Full HD 1080p</option>
            </select>
          </div>

          <div>
            <label htmlFor="frameRate">Frame rate</label>
            <select
              id="frameRate"
              value={frameRate}
              onChange={(event) => setFrameRate(event.target.value)}
            >
              <option value="default">Default</option>
              <option value="30">30 FPS</option>
              <option value="60">60 FPS</option>
            </select>
          </div>
        </div>

        <div className="settings-section-title">
          <Mic size={17} />
          AUDIO
        </div>

        <div className="settings-grid">
          <div>
            <label htmlFor="microphoneDevice">Microphone</label>
            <select
              id="microphoneDevice"
              value={selectedMic || ""}
              onChange={(event) => setSelectedMic(event.target.value)}
            >
              <option value="">Default Microphone</option>
              {microphones.map((microphone, index) => (
                <option
                  key={microphone.deviceId || index}
                  value={microphone.deviceId}
                >
                  {microphone.label || `Microphone ${index + 1}`}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="settings-section-title">
          <Languages size={17} />
          LANGUAGE
        </div>

        <div className="settings-grid">
          <div>
            <label htmlFor="translateLanguage">Google Translate</label>
            <select
              id="translateLanguage"
              value={selectedLanguage}
              onChange={(event) => setSelectedLanguage(event.target.value)}
            >
              {languages.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>

            <small className="translate-powered">
              Demo translation is included. Real Google Translate API can be
              connected from the backend.
            </small>
          </div>
        </div>

        <div className="settings-section-title">
          <SlidersHorizontal size={17} />
          PREFERENCES
        </div>

        <div className="premium-toggle-row">
          <span>Noise suppression</span>
          <label className="switch">
            <input
              type="checkbox"
              checked={preferences.noiseSuppression}
              onChange={() => updatePreference("noiseSuppression")}
            />
            <i />
          </label>
        </div>

        <div className="premium-toggle-row">
          <span>Best quality</span>
          <label className="switch">
            <input
              type="checkbox"
              checked={preferences.bestQuality}
              onChange={() => updatePreference("bestQuality")}
            />
            <i />
          </label>
        </div>

        <div className="premium-toggle-row">
          <span>Wide aspect ratio</span>
          <label className="switch">
            <input
              type="checkbox"
              checked={preferences.wideAspectRatio}
              onChange={() => updatePreference("wideAspectRatio")}
            />
            <i />
          </label>
        </div>

        <div className="settings-save-footer">
          <button type="button" className="save-btn" onClick={onClose}>
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}