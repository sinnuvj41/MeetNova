export const languages = [
  { label: "English", code: "en" },
  { label: "Tamil", code: "ta" },
  { label: "Hindi", code: "hi" },
  { label: "Kannada", code: "kn" },
  { label: "Malayalam", code: "ml" },
  { label: "Telugu", code: "te" },
  { label: "Spanish", code: "es" },
  { label: "French", code: "fr" },
  { label: "German", code: "de" },
  { label: "Arabic", code: "ar" },
  { label: "Chinese Simplified", code: "zh-CN" },
  { label: "Japanese", code: "ja" },
  { label: "Korean", code: "ko" }
];

export const DEFAULT_LANGUAGE = "en";

export const getLanguageLabel = (code) => {
  return languages.find((language) => language.code === code)?.label || "English";
};