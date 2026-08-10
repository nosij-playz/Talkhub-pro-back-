# 💬 TalkHub – Real-Time Chat Application

A full-featured real-time chat application built with React Native (Expo) and Node.js + Socket.io.

## 🚀 Features

- ✅ **Real-time messaging** with Socket.io
- ✅ **User authentication** (JWT-based login/register)
- ✅ **Private one-to-one chats**
- ✅ **Online/offline user status**
- ✅ **Typing indicators**
- ✅ **Message history** stored in MongoDB Atlas
- ✅ **Profile management** – edit display name & change password
- ✅ **Search users** to start new chats
- ✅ **Beautiful WhatsApp-inspired UI**
- ✅ **Toast notifications** for error/success messages

## 🛠️ Tech Stack

### Backend
- Node.js + Express
- MongoDB Atlas (cloud database)
- Socket.io (real-time communication)
- JWT (authentication)
- Bcrypt (password hashing)

### Frontend
- React Native (Expo)
- React Navigation
- Socket.io Client
- AsyncStorage (token persistence)
- Ionicons (icons)

## 📁 Project Structure

```
talkhub/
├── backend/
│   ├── src/
│   │   ├── config/          # Database connection
│   │   ├── models/          # User & Message schemas
│   │   ├── controllers/     # Business logic
│   │   ├── routes/          # API endpoints
│   │   ├── middleware/      # JWT authentication
│   │   └── services/        # Socket.io logic
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── screens/         # Login, ChatList, Chat, Profile
    │   ├── components/      # MessageBubble, Toast, etc.
    │   ├── context/         # Auth, Socket, Toast providers
    │   ├── navigation/      # Stack navigator
    │   ├── services/        # API & Socket helpers
    │   └── theme/           # Colors & styling
    ├── .env.example
    └── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16+)
- npm or yarn
- MongoDB Atlas account (free tier)
- Expo CLI (for frontend)

### Backend Setup

1. Navigate to backend folder:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your values:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_atlas_uri
   JWT_SECRET=your_secret_key
   CORS_ORIGIN=http://localhost:19006
   ```

5. Start the backend:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to frontend folder:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your backend URL:
   ```env
   API_URL=http://localhost:5000/api
   SOCKET_URL=http://localhost:5000
   ```

5. Start the app:
   ```bash
   npm start
   ```
   Press `w` for web, or scan QR with Expo Go.

## 📱 Building APK

### Using EAS Build (Recommended)
```bash
cd frontend
eas login
eas build --platform android
```

### Using Expo Classic
```bash
expo build:android
```

## 🌐 Deployment

### Backend (Render)
1. Push code to GitHub
2. Create a Web Service on Render
3. Add environment variables
4. Deploy

### Frontend (Expo Web)
```bash
npm run web
```
Deploy the build folder to Vercel/Netlify.

## 🔗 Live Demo

- **Backend API**: https://talkhub-pro-back.onrender.com
- **Frontend Web**: https://talkhub.vercel.app (if deployed)

## 📸 Screenshots

| Login | Chat List | Chat Screen | Profile |
|-------|-----------|-------------|---------|
| (Add screenshot) | (Add screenshot) | (Add screenshot) | (Add screenshot) |

## 🐛 Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| **MongoDB connection error** | Add `0.0.0.0/0` to Atlas IP whitelist |
| **Socket not connecting** | Check `SOCKET_URL` in frontend `.env` |
| **401 Unauthorized** | Ensure token is being sent in headers |
| **Profile not loading** | Backend routes missing – check `authRoutes.js` |

## 📝 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/profile` | Get user profile |
| PUT | `/api/auth/profile/name` | Update display name |
| PUT | `/api/auth/profile/password` | Change password |
| GET | `/api/messages/conversations` | Get chat list |
| GET | `/api/messages/:userId` | Get messages with user |
| POST | `/api/messages` | Send message |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

MIT License – feel free to use for learning and personal projects.

## 👨‍💻 Author

- GitHub: [@nosij-playz](https://github.com/nosij-playz)
- Project: [TalkHub](https://github.com/nosij-playz/Talkhub-pro-back)

---

**Made using React Native & Node.js**
