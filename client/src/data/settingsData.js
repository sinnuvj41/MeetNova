export const cameras = [
  { label: "Default Camera", value: "default" },
  { label: "External Camera", value: "external" },
  { label: "Virtual Camera", value: "virtual" }
];

export const qualities = [
  { label: "Auto", value: "default" },
  { label: "HD 720p", value: "720p" },
  { label: "Full HD 1080p", value: "1080p" }
];

export const frameRates = [
  { label: "Auto", value: "default" },
  { label: "30 FPS", value: 30 },
  { label: "60 FPS", value: 60 }
];

export const microphones = [
  { label: "Default Microphone", value: "default" },
  { label: "External Microphone", value: "external" },
  { label: "Studio Microphone", value: "studio" }
];

// ❌ REMOVE THIS (already proper file irukku)
// export const languages = [...]

export const aspectRatios = [
  { label: "Auto", value: "default" },
  { label: "16:9", value: "16:9" },
  { label: "4:3", value: "4:3" }
];

export const DEFAULT_SETTINGS = {
  camera: "default",
  microphone: "default",
  quality: "default",
  frameRate: "default",
  aspectRatio: "default"
};