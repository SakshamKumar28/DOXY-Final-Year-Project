import mongoose from "mongoose";
import { mongoUri } from "./config";

let isConnected = false;

async function connectDB() {
    if (isConnected) {
        return;
    }

    try {
        const connection = await mongoose.connect(mongoUri);
        isConnected = true;
        console.log(
            `Connected to the database: ${connection.connection.host}`
        );
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(`Error connecting to the database: ${message}`);
        throw new Error(`Database connection failed: ${message}`);
    }
}

export default connectDB;
