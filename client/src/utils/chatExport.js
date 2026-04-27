export function downloadChatAsText(messages = [], roomId = "room") {
  if (!messages.length) {
    alert("No messages to export.");
    return;
  }

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    return new Date(timestamp).toLocaleString();
  };

  const lines = messages
    .filter((item) => item && item.text) // safety
    .map((item) => {
      const time = formatTime(item.createdAt);
      const sender = item.sender || "User";

      let line = `[${time}] ${sender}: ${item.text}`;

      if (item.originalText && item.originalText !== item.text) {
        line += `\n   (Original: ${item.originalText})`;
      }

      return line;
    });

  const content = [
    "=== MeetNova Chat Export ===",
    `Room ID: ${roomId}`,
    `Total Messages: ${messages.length}`,
    `Exported At: ${new Date().toLocaleString()}`,
    "----------------------------------------",
    "",
    ...lines
  ].join("\n");

  const blob = new Blob([content], {
    type: "text/plain;charset=utf-8"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `meetnova-chat-${roomId}.txt`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}