import { Patient } from "./patient.types";
import patientRepository from "./patient.repository";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "doxy-secret-key";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "doxy-refresh-secret-key";

class PatientService {
    async registerPatient(patientData: Patient): Promise<{ patient: Omit<Patient, "password">; accessToken: string; refreshToken: string }> {
        const existingPatient = await patientRepository.getPatientByEmail(patientData.email);
        if (existingPatient) {
            throw new Error("Patient with this email already exists.");
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(patientData.password, salt);

        const newPatient = await patientRepository.createPatient({
            ...patientData,
            password: hashedPassword,
        });

        const accessToken = jwt.sign(
            { email: newPatient.email, role: "patient" },
            JWT_SECRET,
            { expiresIn: "15m" }
        );

        const refreshToken = jwt.sign(
            { email: newPatient.email, role: "patient" },
            JWT_REFRESH_SECRET,
            { expiresIn: "7d" }
        );

        const { password: _, ...patientWithoutPassword } = newPatient as Patient & { password: string };

        return { patient: patientWithoutPassword, accessToken, refreshToken };
    }

    async loginPatient(email: string, password: string): Promise<{ patient: Omit<Patient, "password">; accessToken: string; refreshToken: string }> {
        const patient = await patientRepository.getPatientByEmail(email);
        if (!patient) {
            throw new Error("Invalid email or password.");
        }

        const isPasswordValid = await bcrypt.compare(password, patient.password);
        if (!isPasswordValid) {
            throw new Error("Invalid email or password.");
        }

        const accessToken = jwt.sign(
            { email: patient.email, role: "patient" },
            JWT_SECRET,
            { expiresIn: "15m" }
        );

        const refreshToken = jwt.sign(
            { email: patient.email, role: "patient" },
            JWT_REFRESH_SECRET,
            { expiresIn: "7d" }
        );

        const { password: _, ...patientWithoutPassword } = patient as Patient & { password: string };

        return { patient: patientWithoutPassword, accessToken, refreshToken };
    }
}

const patientService = new PatientService();
export default patientService;
