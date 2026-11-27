import { Doctor } from "./doctor.types";
import doctorRepository from "./doctor.repository";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "doxy-secret-key";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "doxy-refresh-secret-key";

class DoctorService {
    async registerDoctor(doctorData: Doctor): Promise<{ doctor: Omit<Doctor, "password">; accessToken: string; refreshToken: string }> {
        const existingDoctor = await doctorRepository.getDoctorByEmail(doctorData.email);
        if (existingDoctor) {
            throw new Error("Doctor with this email already exists.");
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(doctorData.password, salt);

        const newDoctor = await doctorRepository.createDoctor({
            ...doctorData,
            password: hashedPassword,
        });

        const accessToken = jwt.sign(
            { email: newDoctor.email, role: "doctor" },
            JWT_SECRET,
            { expiresIn: "15m" }
        );

        const refreshToken = jwt.sign(
            { email: newDoctor.email, role: "doctor" },
            JWT_REFRESH_SECRET,
            { expiresIn: "7d" }
        );

        const { password: _, ...doctorWithoutPassword } = newDoctor as Doctor & { password: string };

        return { doctor: doctorWithoutPassword, accessToken, refreshToken };
    }

    async loginDoctor(email: string, password: string): Promise<{ doctor: Omit<Doctor, "password">; accessToken: string; refreshToken: string }> {
        const doctor = await doctorRepository.getDoctorByEmail(email);
        if (!doctor) {
            throw new Error("Invalid email or password.");
        }

        const isPasswordValid = await bcrypt.compare(password, doctor.password);
        if (!isPasswordValid) {
            throw new Error("Invalid email or password.");
        }

        const accessToken = jwt.sign(
            { email: doctor.email, role: "doctor" },
            JWT_SECRET,
            { expiresIn: "15m" }
        );

        const refreshToken = jwt.sign(
            { email: doctor.email, role: "doctor" },
            JWT_REFRESH_SECRET,
            { expiresIn: "7d" }
        );

        const { password: _, ...doctorWithoutPassword } = doctor as Doctor & { password: string };

        return { doctor: doctorWithoutPassword, accessToken, refreshToken };
    }
}

const doctorService = new DoctorService();
export default doctorService;
