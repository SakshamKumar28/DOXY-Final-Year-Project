const mongoUri =
    process.env.MONGO_URI || "mongodb://localhost:27017/doxy";
const jwtSecret = process.env.JWT_SECRET || "doxy-secret-key";
const jwtRefreshSecret =
    process.env.JWT_REFRESH_SECRET || "doxy-refresh-secret-key";

if (!mongoUri) {
    throw new Error("MONGO_URI environment variable is not defined.");
}

export { mongoUri, jwtSecret, jwtRefreshSecret };
