# MeetNova – Premium WebRTC Video Call App

MeetNova is a modern, premium-quality WebRTC video calling application built using React, Node.js, and Socket.io. It includes real-time video, chat, screen sharing, and a beautiful UI designed for professional usage.

---

## 🚀 Features

- 🎥 Real-time video calling (WebRTC)
- 💬 WhatsApp-style live chat
- 📎 File upload in chat
- 🌐 Multi-language chat (translation ready)
- 🖥 Screen sharing
- 🎛 Camera & microphone controls
- ⚙ Settings panel (device selection)
- 🔗 Room sharing (copy link / QR ready)
- 🧪 Demo mode (for preview/testing)
- 🎨 Premium modern UI design

---

## 🛠 Tech Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Realtime: Socket.io
- WebRTC for video communication

---

## 📦 Project Structure

MeetNova/
├── client/ # React frontend
├── server/ # Node.js backend
├── README.md
└── documentation/


---

## ⚙ Installation Guide

### 1. Download Project

Download ZIP file and extract.

---

### 2. Setup Backend

cd server
npm install
npm run dev


Server runs on:
http://localhost:5000


---

### 3. Setup Frontend

cd client
npm install
npm run dev


Frontend runs on:
http://localhost:5173


---

## 🌐 Environment Variables

Create `.env` inside **server/**

PORT=5000
GOOGLE_TRANSLATE_API_KEY=YOUR_KEY_HERE


👉 If no API key:
- App will automatically use **free demo translation mode**

---

## 📡 How It Works

1. User enters Room ID + Name  
2. Joins meeting  
3. WebRTC connection established via Socket.io signaling  
4. Video + Chat sync in real-time  

---

## 🧪 Demo Mode

If no users are available:
- A demo remote user will be shown  
- Useful for preview / CodeCanyon demo  

---

## ⚠ Demo Note

This project includes demo simulation for preview purposes.  
Real multi-user WebRTC functionality works when multiple users join the same room.

---

## 🔐 Privacy

- No data stored permanently  
- Camera & mic used only during session  
- Chat is session-based  

---

## 📱 Browser Support

- Chrome (Recommended)  
- Edge  
- Brave  

⚠ Safari not fully supported (WebRTC limitations)

---

## 📌 Notes

- Uses public STUN server for peer connection  
- For production, TURN server is recommended  

---

## 🔮 Upcoming Updates (V2)

- AI meeting summary  
- Admin / host controls  
- Recording feature  
- Advanced WebRTC production mode  
- Authentication system  
- Google Translate Integrated

---

## 💬 Support

For help or questions:

📧 Email: vjsinnu75@gmail.com  

---

## ⭐ Credits

Developed by: **SINNU V J**

---

## 📜 License

This project is licensed under the MIT License.