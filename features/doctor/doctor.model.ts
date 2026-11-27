import mongoose from "mongoose";
import { Doctor } from "./doctor.types";

const DoctorSchema: mongoose.Schema<Doctor> = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
            trim: true,
            minLength: [3, "Full name must be at least 3 characters long."],
            maxLength: [70, "Full name cannot exceed 70 characters."],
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
        speciality: {
            type: String,
            required: true,
            trim: true,
        },
        phoneNumber: {
            type: String,
            required: true,
            trim: true,
            minLength: [10, "Phone number must be at least 10 characters long."],
        },
        experience: {
            type: Number,
            required: true,
            min: [0, "Experience must be a positive number."],
        },
    },
    { timestamps: true }
);

const DoctorModel: mongoose.Model<Doctor> = mongoose.model<Doctor>(
    "Doctor",
    DoctorSchema
);

export default DoctorModel;
