import { prisma } from "@/lib/prisma"
import CustomerDisplaySettingsClient from "./client-view"

export const dynamic = 'force-dynamic'

export default async function CustomerDisplaySettingsPage() {
    // Fetch all floors with their tables
    // We explicitly order by table number for consistent display
    const floorsData = await prisma.floor.findMany({
        include: {
            tables: {
                orderBy: {
                    number: 'asc'
                }
            }
        },
        orderBy: {
            name: 'asc'
        }
    })

    // Check if UPI payment is enabled
    // If not, we set the initial "Payment Disabled" state to true to warn users
    const upiMethod = await prisma.paymentMethod.findFirst({
        where: {
            type: 'UPI_QR',
            isEnabled: true
        }
    })

    const isPaymentDisabled = !upiMethod

    return (
        <CustomerDisplaySettingsClient 
            floors={floorsData} 
            isPaymentDisabled={isPaymentDisabled} 
        />
    )
}
