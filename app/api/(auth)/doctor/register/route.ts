import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import doctorService from "@/features/doctor/doctor.service";

export async function POST(request: Request) {
    try {
        await connectDB();

        const body = await request.json();
        const { fullName, email, password, speciality, phoneNumber, experience } = body;

        if (!fullName || !email || !password || !speciality || !phoneNumber || experience === undefined) {
            return NextResponse.json(
                { success: false, message: "All fields are required: fullName, email, password, speciality, phoneNumber, experience." },
                { status: 400 }
            );
        }

        const result = await doctorService.registerDoctor({
            fullName,
            email,
            password,
            speciality,
            phoneNumber,
            experience: Number(experience),
        });

        const response = NextResponse.json(
            {
                success: true,
                message: "Doctor registered successfully.",
                doctor: result.doctor,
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
