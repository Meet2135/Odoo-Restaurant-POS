
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TableStatus } from "@prisma/client";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { tableId, status } = body;

        if (!tableId || !status) {
            return NextResponse.json({ error: "Missing tableId or status" }, { status: 400 });
        }
        
        // Validate status
        const validStatuses = ["AVAILABLE", "OCCUPIED", "RESERVED"];
        if (!validStatuses.includes(status)) {
             return NextResponse.json({ error: "Invalid status" }, { status: 400 });
        }

        const updatedTable = await prisma.table.update({
            where: { id: tableId },
            data: { status: status as TableStatus }
        });

        return NextResponse.json(updatedTable);
    } catch (error) {
        console.error("Failed to update table status", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
