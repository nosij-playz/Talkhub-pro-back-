# TalkHub Backend

Real-time chat backend with Socket.io, MongoDB, and JWT authentication.

## Setup

```bash
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT_SECRET
npm run dev
```

## API Routes

### Auth
- `POST /api/auth/register` – Register
- `POST /api/auth/login` – Login
- `GET /api/auth/profile` – Get profile
- `PUT /api/auth/profile/name` – Update name
- `PUT /api/auth/profile/password` – Change password

### Messages
- `GET /api/messages/conversations` – Get chat list
- `GET /api/messages/:userId` – Get messages
- `POST /api/messages` – Send message

## Environment Variables

```env
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_secret_key
CORS_ORIGIN=frontend_url
```

## Deployment

Deploy on Render as a Node.js web service.
