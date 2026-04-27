require("dotenv").config();

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

app.use(
  cors({
    origin: CLIENT_URL,
    methods: ["GET", "POST"]
  })
);

app.use(express.json({ limit: "2mb" }));

const io = new Server(server, {
  cors: {
    origin: CLIENT_URL,
    methods: ["GET", "POST"]
  }
});

const rooms = new Map();
const users = new Map();

function getRoom(roomId) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Set());
  }

  return rooms.get(roomId);
}

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "MeetNova backend running"
  });
});

app.get("/health", (req, res) => {
  res.json({
    success: true,
    status: "healthy",
    timestamp: new Date().toISOString()
  });
});

app.post("/api/translate", async (req, res) => {
  try {
    const { text, targetLanguage } = req.body;

    if (!text || !targetLanguage) {
      return res.status(400).json({
        success: false,
        translatedText: text || "",
        message: "Text and target language are required"
      });
    }

    if (targetLanguage === "en") {
      return res.json({
        success: true,
        translatedText: text
      });
    }

    const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;

    if (!apiKey) {
      return res.json({
        success: true,
        translatedText: `[Demo ${targetLanguage}] ${text}`,
        provider: "demo"
      });
    }

    const response = await fetch(
      `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          q: text,
          target: targetLanguage,
          format: "text"
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({
        success: false,
        translatedText: text,
        message: data.error?.message || "Google translation failed"
      });
    }

    return res.json({
      success: true,
      translatedText: data.data.translations[0].translatedText,
      provider: "google"
    });
  } catch (error) {
    console.error("Translation error:", error);

    return res.status(500).json({
      success: false,
      translatedText: req.body?.text || "",
      message: "Translation service unavailable"
    });
  }
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join-room", ({ roomId, userName }) => {
    if (!roomId || !userName) return;

    socket.join(roomId);

    users.set(socket.id, {
      roomId,
      userName
    });

    const room = getRoom(roomId);
    room.add(socket.id);

    const otherUsers = [...room]
      .filter((id) => id !== socket.id)
      .map((id) => ({
        socketId: id,
        userName: users.get(id)?.userName || "Guest"
      }));

    socket.emit("existing-users", otherUsers);

    socket.to(roomId).emit("user-joined", {
      socketId: socket.id,
      userName
    });
  });

  socket.on("chat-message", (payload) => {
    const user = users.get(socket.id);

    if (!user || !payload) return;

    const text = payload.text || payload.message;

    if (!text) return;

    socket.to(user.roomId).emit("chat-message", {
      id: payload.id || `${socket.id}-${Date.now()}`,
      senderId: socket.id,
      sender: user.userName,
      text,
      originalText: payload.originalText || "",
      language: payload.language || "en",
      type: payload.type || "text",
      time:
        payload.time ||
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit"
        }),
      createdAt: payload.createdAt || Date.now()
    });
  });

  socket.on("offer", ({ target, sdp }) => {
    if (!target || !sdp) return;

    const user = users.get(socket.id);

    io.to(target).emit("offer", {
      from: socket.id,
      sdp,
      userName: user?.userName || "Guest"
    });
  });

  socket.on("answer", ({ target, sdp }) => {
    if (!target || !sdp) return;

    io.to(target).emit("answer", {
      from: socket.id,
      sdp
    });
  });

  socket.on("ice-candidate", ({ target, candidate }) => {
    if (!target || !candidate) return;

    io.to(target).emit("ice-candidate", {
      from: socket.id,
      candidate
    });
  });

  socket.on("disconnect", () => {
    const user = users.get(socket.id);

    if (user) {
      const room = rooms.get(user.roomId);

      if (room) {
        room.delete(socket.id);
        socket.to(user.roomId).emit("user-left", socket.id);

        if (room.size === 0) {
          rooms.delete(user.roomId);
        }
      }

      users.delete(socket.id);
    }

    console.log("User disconnected:", socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`MeetNova server running on port ${PORT}`);
});