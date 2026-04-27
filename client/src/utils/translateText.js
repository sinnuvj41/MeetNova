const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export async function translateText(text, targetLanguage = "en") {
  const cleanText = text?.trim();

  if (!cleanText || targetLanguage === "en") {
    return text;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/translate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text: cleanText,
        targetLanguage
      })
    });

    if (!response.ok) {
      return text;
    }

    const data = await response.json();

    if (!data?.success || !data?.translatedText) {
      return text;
    }

    return data.translatedText;
  } catch (error) {
    console.error("Translation failed:", error);
    return text;
  }
}