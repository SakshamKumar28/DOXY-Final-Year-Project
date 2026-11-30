# DOXY - Telemedicine Platform 
DOXY is a web-based telemedicine platform developed using Next.js and TypeScript to make healthcare more accessible and convenient. It enables patients to connect with healthcare professionals, book appointments, and attend online consultations through real-time video calling powered by WebRTC. The platform incorporates secure authentication and real-time communication to provide a seamless healthcare experience. Its primary objective is to reduce geographical barriers, travel expenses, and waiting time, particularly for people in rural and underserved communities.

## Features
- User-friendly interface for patients and doctors.
- Secure authentication and authorization for both patients and doctors (JWT-based with httpOnly cookies).
- Role-based route protection via a server-side `ProtectedRoute` component.
- Real-time video calling for online consultations using **WebRTC + Socket.IO** signalling.
- Room management with 1-on-1 doctor–patient video rooms.
- In-call controls: mute/unmute audio, toggle video, end call.
- ICE server configuration with **Google STUN servers** and a configurable **TURN server**.
- Custom 404 page with navigation back to login.
- Appointment scheduling and management. *(planned)*
- Prescription management and history tracking. *(planned)*

## Technologies Used
| Technology | Purpose |
|------------|---------|
| **Next.js 16** | React framework with App Router and server components |
| **TypeScript** | Static typing for improved code quality |
| **Tailwind CSS** | Utility-first CSS framework |
| **MongoDB + Mongoose** | NoSQL database with an ODM for data modelling |
| **bcryptjs** | Password hashing for secure credential storage |
| **jsonwebtoken (JWT)** | Access token (15 min) + refresh token (7 days) authentication |
| **Socket.IO** | Real-time bidirectional communication for WebRTC signalling |
| **WebRTC** | Peer-to-peer video & audio calls in the browser |
| **Google STUN + TURN** | ICE servers for NAT traversal during video calls |

## Folder Structure
```
DOXY/
├── server.ts                                # Custom HTTP server (Next.js + Socket.IO)
├── app/
│   ├── layout.tsx                           # Root layout
│   ├── page.tsx                             # Home page
│   ├── not-found.tsx                        # Custom 404 page
│   └── api/
│       └── (auth)/
│           ├── doctor/
│           │   ├── login/route.ts           # Doctor login endpoint
│           │   └── register/route.ts        # Doctor registration endpoint
│           ├── patient/
│           │   ├── login/route.ts           # Patient login endpoint
│           │   └── register/route.ts        # Patient registration endpoint
│           └── logout/route.ts              # Shared logout endpoint
├── features/
│   ├── doctor/
│   │   ├── doctor.types.ts                  # Doctor TypeScript interface
│   │   ├── doctor.model.ts                  # Mongoose schema & model
│   │   ├── doctor.repository.ts             # Database access layer
│   │   └── doctor.service.ts                # Business logic (register, login)
│   └── patient/
│       ├── patient.types.ts                 # Patient TypeScript interface
│       ├── patient.model.ts                 # Mongoose schema & model
│       ├── patient.repository.ts            # Database access layer
│       └── patient.service.ts               # Business logic (register, login)
├── lib/
│   ├── config.ts                            # Environment variables & config
│   ├── db.ts                                # MongoDB connection helper
│   └── socket.ts                            # Socket.IO server & WebRTC signalling
├── utils/
│   └── ProtectedRoute.tsx                   # Server-side role-based route guard
├── public/                                  # Static assets (images, fonts, etc.)
├── documentations/                          # Documentation files
│   └── SCHEMA.md                            # Database schema definitions
```

## API Endpoints

### Authentication

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| POST | `/api/doctor/register` | Register a new doctor | `{ fullName, email, password, speciality, phoneNumber, experience }` |
| POST | `/api/doctor/login` | Login as a doctor | `{ email, password }` |
| POST | `/api/patient/register` | Register a new patient | `{ fullName, age, phoneNumber, email, password }` |
| POST | `/api/patient/login` | Login as a patient | `{ email, password }` |
| POST | `/api/logout` | Logout (clears cookies) | — |

### Response Format
All endpoints return JSON in this format:
```json
{
  "success": true,
  "message": "Description of the result.",
  "doctor": { ... }
}
```

### Authentication Flow
1. On **register** or **login**, the server hashes the password (bcrypt), generates JWT tokens, and sets `accessToken` (15 min) and `refreshToken` (7 days) as **httpOnly secure cookies**.
2. Protected pages use the `ProtectedRoute` server component to verify the token and check the user's role. Unauthorized access renders the **404 page**.
3. On **logout**, both cookies are cleared.

## Real-Time Video Calling

### Architecture
The app uses a **custom HTTP server** (`server.ts`) that runs both Next.js and Socket.IO on the same port. Socket.IO handles WebRTC signalling — exchanging SDP offers/answers and ICE candidates between peers.

### ICE Server Configuration
- **5 × Google STUN servers**: `stun.l.google.com:19302` through `stun4.l.google.com:19302`
- **1 × TURN server**: Configurable via `TURN_USERNAME` and `TURN_CREDENTIAL` env vars

### Socket Events

| Event | Direction | Payload | Description |
|-------|-----------|---------|-------------|
| `get-ice-servers` | Client → Server | callback | Returns ICE server config |
| `join-room` | Client → Server | `{ roomId, userId, role }` | Join a video room (max 2 users) |
| `room-users` | Server → Client | `{ roomId, users[] }` | Users already in the room |
| `user-joined` | Server → Client | `{ socketId, userId, role }` | A peer joined the room |
| `room-full` | Server → Client | `{ roomId }` | Room is at capacity |
| `call-offer` | Client ↔ Server | `{ sdp, to/from }` | Forward SDP offer |
| `call-answer` | Client ↔ Server | `{ sdp, to/from }` | Forward SDP answer |
| `ice-candidate` | Client ↔ Server | `{ candidate, to/from }` | Relay ICE candidate |
| `toggle-audio` | Client → Server | `{ roomId, enabled }` | Notify peer of mute/unmute |
| `toggle-video` | Client → Server | `{ roomId, enabled }` | Notify peer of camera on/off |
| `end-call` | Client → Server | `{ roomId }` | End the call and leave the room |
| `user-left` | Server → Client | `{ socketId }` | A peer disconnected |

### Client Usage Example
```ts
import { io } from "socket.io-client";

const socket = io("http://localhost:3000");

// 1. Get ICE servers
socket.emit("get-ice-servers", (servers) => {
    const pc = new RTCPeerConnection({ iceServers: servers });
    // ... set up media tracks, create offer, etc.
});

// 2. Join a consultation room
socket.emit("join-room", {
    roomId: "appointment-123",
    userId: "doc-1",
    role: "doctor",
});

// 3. Listen for a peer joining
socket.on("user-joined", ({ socketId, role }) => {
    // Send WebRTC offer to socketId
});
```

## Environment Variables
Create a `.env` file in the project root:
```env
MONGO_URI=mongodb://localhost:27017/doxy
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret-key
TURN_USERNAME=doxy
TURN_CREDENTIAL=your-turn-credential
CLIENT_ORIGIN=http://localhost:3000
```

## Getting Started
1. **Clone** the repository:
   ```bash
   git clone <repository-url>
   ```
2. **Navigate** to the project directory:
   ```bash
   cd DOXY
   ```
3. **Install** dependencies:
   ```bash
   npm install
   ```  
4. **Configure** your `.env` file with your MongoDB URI, JWT secrets, and TURN credentials.
5. **Start** the development server:
   ```bash
   npm run dev
   ```
   This runs the custom server (`server.ts`) which boots Next.js **and** Socket.IO on port 3000.

## Contributers
1. [Saksham Kumar](https://github.com/SakshamKumar28)
2. [Mahima Sharma](https://github.com/mahimacs23)
3. [Divyansh Mishra](https://github.com/DivyanshMishra-2315000780⁠)
4. [Ayushman Yadav](https://github.com/AyushmanYadav-2315000586)
5. [Yash Raj Srivastava](https://github.com/YashRajCs23)
