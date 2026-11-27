import mongoose from "mongoose";
import { Patient } from "./patient.types";

const PatientSchema: mongoose.Schema<Patient> = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
            trim: true,
            minLength: [3, "Full name must be at least 3 characters long."],
            maxLength: [70, "Full name cannot exceed 70 characters."],
        },
        age: {
            type: Number,
            required: true,
            min: [0, "Age must be a positive number."],
        },
        phoneNumber: {
            type: String,
            required: true,
            trim: true,
            minLength: [10, "Phone number must be at least 10 characters long."],
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            match: [
                /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                "Please fill a valid email address",
            ],
        },
        password: {
            type: String,
            required: true,
            trim: true,
            minLength: [6, "Password must be at least 6 characters long."],
        },
    },
    { timestamps: true }
);

const PatientModel: mongoose.Model<Patient> =
    mongoose.models.Patient || mongoose.model<Patient>("Patient", PatientSchema);

export default PatientModel;
