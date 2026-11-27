import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import doctorService from "@/features/doctor/doctor.service";

export async function POST(request: Request) {
    try {
        await connectDB();

        const body = await request.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json(
                { success: false, message: "Email and password are required." },
                { status: 400 }
            );
        }

        const result = await doctorService.loginDoctor(email, password);

        const response = NextResponse.json(
            {
                success: true,
                message: "Doctor logged in successfully.",
                doctor: result.doctor,
            },
            { status: 200 }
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
        const status = message.includes("Invalid") ? 401 : 500;
        return NextResponse.json(
            { success: false, message },
            { status }
        );
    }
}
