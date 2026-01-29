
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
    try {
        const customers = await prisma.customer.findMany({
            orderBy: { name: 'asc' },
            include: {
                _count: {
                    select: { orders: true }
                }
            }
        })
        return NextResponse.json(customers)
    } catch (error) {
        console.error("Error fetching customers:", error)
        return NextResponse.json({ error: "Failed to fetch customers" }, { status: 500 })
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json()
        const { name, email, phone, address } = body

        if (!name) {
            return NextResponse.json({ error: "Name is required" }, { status: 400 })
        }

        const customer = await prisma.customer.create({
            data: {
                name,
                email,
                phone,
                street1: address?.street1,
                street2: address?.street2,
                city: address?.city,
                state: address?.state,
                country: address?.country || 'India',
                zip: address?.zip
            }
        })
        return NextResponse.json(customer)
    } catch (error) {
        console.error("Error creating customer:", error)
        return NextResponse.json({ error: "Failed to create customer" }, { status: 500 })
    }
}
