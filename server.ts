import { createServer } from "http";
import next from "next";
import initSocket from "./lib/socket";

const port = parseInt(process.env.PORT || "3000", 10);
const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
    const httpServer = createServer((req, res) => {
        handle(req, res);
    });

    // Attach Socket.IO to the same HTTP server
    const io = initSocket(httpServer);

    httpServer.listen(port, () => {
        console.log(
            `> Server listening at http://localhost:${port} as ${
                dev ? "development" : process.env.NODE_ENV
            }`
        );
        console.log(`> Socket.IO attached and ready for video calls`);
    });
});
