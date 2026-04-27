import { io } from "socket.io-client";

/**
 * 🌐 Backend URL (Production + Local fallback)
 */
const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  "https://meetnova-0kf1.onrender.com"; // 👉 your render backend

/**
 * 🔌 Create socket instance
 */
const socket = io(SOCKET_URL, {
  autoConnect: false,
  transports: ["websocket"],
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
  timeout: 20000
});

/**
 * ✅ Connect socket safely
 */
export const connectSocket = () => {
  if (!socket.connected) {
    socket.connect();
    console.log("🔌 Socket connecting...");
  }
};

/**
 * ❌ Disconnect socket safely
 */
export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
    console.log("❌ Socket disconnected");
  }
};

/**
 * 📡 Debug (important for CodeCanyon quality)
 */
socket.on("connect", () => {
  console.log("✅ Connected:", socket.id);
});

socket.on("disconnect", () => {
  console.log("⚠️ Disconnected");
});

socket.on("connect_error", (err) => {
  console.error("❌ Connection error:", err.message);
});

/**
 * 📤 Export
 */
export default socket;