import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE_NAME } from "@/lib/auth/config";
import { verifyToken } from "@/app/(auth)/api/helpers";

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (!token) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = verifyToken(token);
    if (!user) {
         return NextResponse.json({ error: "Invalid Session" }, { status: 401 });
    }

    const body = await req.json();
    const { name, address, phone } = body;

    if (!name || typeof name !== 'string' || name.trim() === '') {
      return NextResponse.json({ error: "Restaurant Name is required" }, { status: 400 });
    }

    // 1. Fetch available payment methods to link by default
    const allPaymentMethods = await prisma.paymentMethod.findMany();

    const newRestaurant = await prisma.posTerminal.create({
      data: {
        name,
        address,
        phone,
        userId: user.userId, // Assign to logged-in user
        paymentMethods: {
            connect: allPaymentMethods.map(pm => ({ id: pm.id }))
        }
      },
      // Include session info if needed by frontend immediately, though here we just return the new restaurant
    });

    return NextResponse.json(newRestaurant, { status: 201 });

  } catch (error) {
    console.error("Error creating restaurant:", error);
    return NextResponse.json({ 
        error: "Failed to create restaurant", 
        details: error instanceof Error ? error.message : String(error) 
    }, { status: 500 });
  }
}
