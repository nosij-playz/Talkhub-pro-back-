# TalkHub Frontend

React Native (Expo) chat app.

## Setup

```bash
npm install
cp .env.example .env
# Edit .env with your backend URL
npm start
```

## Build APK

```bash
eas build --platform android
```

## Environment Variables

```env
API_URL=http://localhost:5000/api
SOCKET_URL=http://localhost:5000
```
