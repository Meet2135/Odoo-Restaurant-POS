import { NextResponse } from "next/server";

export async function POST() {
	return NextResponse.json(
		{ error: "Use /api/login or /api/register for auth." },
		{ status: 404 },
	);
}

