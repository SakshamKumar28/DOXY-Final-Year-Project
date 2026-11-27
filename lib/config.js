"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mongoUri = void 0;
var dotenv_1 = require("dotenv");
(0, dotenv_1.config)();
var mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/doxy";
exports.mongoUri = mongoUri;
try {
    if (!mongoUri) {
        throw new Error("Envionment variables are not defined.");
    }
}
catch (err) {
    var message = err instanceof Error ? err.message : String(err);
    console.error("Error loading environment variables: ".concat(message));
}
