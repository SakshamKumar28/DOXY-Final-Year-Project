import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";

// ----- ICE Server Configuration -----
// Google public STUN servers + a placeholder TURN server.
// Replace the TURN credentials with your own (e.g. from Twilio, Metered, or Coturn).
const iceServers = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" },
    { urls: "stun:stun3.l.google.com:19302" },
    { urls: "stun:stun4.l.google.com:19302" },
    {
        urls: "turn:turn.example.com:3478",
        username: process.env.TURN_USERNAME || "doxy",
        credential: process.env.TURN_CREDENTIAL || "doxy-turn-secret",
    },
];

// ----- Types -----
interface RoomUser {
    socketId: string;
    userId: string;
    role: "doctor" | "patient";
}

interface CallOffer {
    sdp: RTCSessionDescriptionInit;
    to: string;
}

interface CallAnswer {
    sdp: RTCSessionDescriptionInit;
    to: string;
}

interface IceCandidate {
    candidate: RTCIceCandidateInit;
    to: string;
}

// ----- State -----
// roomId → list of users in the room
const rooms = new Map<string, RoomUser[]>();

// socketId → roomId (for quick lookup on disconnect)
const socketToRoom = new Map<string, string>();

// ----- Initialise Socket.IO -----
export default function initSocket(httpServer: HttpServer): Server {
    const io = new Server(httpServer, {
        cors: {
            origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
            methods: ["GET", "POST"],
            credentials: true,
        },
        transports: ["websocket", "polling"],
    });

    io.on("connection", (socket: Socket) => {
        console.log(`⚡ Socket connected: ${socket.id}`);

        // ---------- ICE servers ----------
        // Clients request the ICE config before creating an RTCPeerConnection.
        socket.on("get-ice-servers", (callback: (servers: typeof iceServers) => void) => {
            if (typeof callback === "function") {
                callback(iceServers);
            }
        });

        // ---------- Room management ----------
        socket.on(
            "join-room",
            ({ roomId, userId, role }: { roomId: string; userId: string; role: "doctor" | "patient" }) => {
                // Cap each room at 2 participants (1 doctor + 1 patient).
                const existingRoom = rooms.get(roomId) || [];
                if (existingRoom.length >= 2) {
                    socket.emit("room-full", { roomId });
                    return;
                }

                socket.join(roomId);

                const user: RoomUser = { socketId: socket.id, userId, role };
                existingRoom.push(user);
                rooms.set(roomId, existingRoom);
                socketToRoom.set(socket.id, roomId);

                // Let the other participant know someone joined.
                socket.to(roomId).emit("user-joined", {
                    socketId: socket.id,
                    userId,
                    role,
                });

                // Send back the list of users already in the room (excluding self).
                const otherUsers = existingRoom.filter((u) => u.socketId !== socket.id);
                socket.emit("room-users", { roomId, users: otherUsers });

                console.log(`👤 ${role} ${userId} joined room ${roomId}`);
            }
        );

        // ---------- WebRTC signalling ----------
        socket.on("call-offer", ({ sdp, to }: CallOffer) => {
            io.to(to).emit("call-offer", {
                sdp,
                from: socket.id,
            });
        });

        socket.on("call-answer", ({ sdp, to }: CallAnswer) => {
            io.to(to).emit("call-answer", {
                sdp,
                from: socket.id,
            });
        });

        socket.on("ice-candidate", ({ candidate, to }: IceCandidate) => {
            io.to(to).emit("ice-candidate", {
                candidate,
                from: socket.id,
            });
        });

        // ---------- Call controls ----------
        socket.on("toggle-audio", ({ roomId, enabled }: { roomId: string; enabled: boolean }) => {
            socket.to(roomId).emit("remote-audio-toggle", {
                socketId: socket.id,
                enabled,
            });
        });

        socket.on("toggle-video", ({ roomId, enabled }: { roomId: string; enabled: boolean }) => {
            socket.to(roomId).emit("remote-video-toggle", {
                socketId: socket.id,
                enabled,
            });
        });

        socket.on("end-call", ({ roomId }: { roomId: string }) => {
            socket.to(roomId).emit("call-ended", { socketId: socket.id });
            leaveRoom(socket);
        });

        // ---------- Disconnect ----------
        socket.on("disconnect", () => {
            console.log(`🔌 Socket disconnected: ${socket.id}`);
            leaveRoom(socket);
        });
    });

    return io;
}

// ----- Helpers -----
function leaveRoom(socket: Socket) {
    const roomId = socketToRoom.get(socket.id);
    if (!roomId) return;

    const room = rooms.get(roomId);
    if (room) {
        const updated = room.filter((u) => u.socketId !== socket.id);
        if (updated.length === 0) {
            rooms.delete(roomId);
        } else {
            rooms.set(roomId, updated);
        }
    }

    socket.to(roomId).emit("user-left", { socketId: socket.id });
    socket.leave(roomId);
    socketToRoom.delete(socket.id);
}
