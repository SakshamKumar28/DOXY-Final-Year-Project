import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import patientService from "@/features/patient/patient.service";

export async function POST(request: Request) {
    try {
        await connectDB();

        const body = await request.json();
        const { fullName, age, phoneNumber, email, password } = body;

        if (!fullName || !age || !phoneNumber || !email || !password) {
            return NextResponse.json(
                { success: false, message: "All fields are required: fullName, age, phoneNumber, email, password." },
                { status: 400 }
            );
        }

        const result = await patientService.registerPatient({
            fullName,
            age: Number(age),
            phoneNumber,
            email,
            password,
        });

        const response = NextResponse.json(
            {
                success: true,
                message: "Patient registered successfully.",
                patient: result.patient,
            },
            { status: 201 }
        );

        response.cookies.set("accessToken", result.accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 15 * 60,
            path: "/",
        });

        response.cookies.set("refreshToken", result.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60,
            path: "/",
        });

        return response;
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Internal server error.";
        const status = message.includes("already exists") ? 409 : 500;
        return NextResponse.json(
            { success: false, message },
            { status }
        );
    }
}
