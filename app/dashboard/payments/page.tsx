"use client"

import { useState, Fragment } from "react"
import { Navbar } from "@/components/dashboard/Navbar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { ChevronRight, ChevronDown } from "lucide-react"

// Mock Data
type Payment = {
    id: string
    method: "Cash" | "Card" | "UPI"
    date: string
    amount: number
}

const initialPayments: Payment[] = []

export default function PaymentsPage() {
    const [payments] = useState<Payment[]>(initialPayments)
    const [expandedGroups, setExpandedGroups] = useState<string[]>(["Cash"])

    // Grouping
    const groups = ["Card", "Cash", "UPI"]
    const groupedPayments = groups.map(method => {
        const methodPayments = payments.filter(p => p.method === method)
        return {
            method,
            payments: methodPayments,
            total: methodPayments.reduce((sum, p) => sum + p.amount, 0)
        }
    })

    const toggleGroup = (method: string) => {
        if (expandedGroups.includes(method)) {
            setExpandedGroups(expandedGroups.filter(g => g !== method))
        } else {
            setExpandedGroups([...expandedGroups, method])
        }
    }

    return (
        <div className="min-h-screen bg-zinc-50 flex flex-col">
            <Navbar />

            <main className="flex-1 p-8 container mx-auto max-w-7xl">
                <div className="flex flex-col gap-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Payments</h1>
                        </div>
                    </div>

                    <div className="rounded-md border bg-white shadow-sm overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-[#f0f0f0] border-b">
                                <tr>
                                    <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground w-[300px]">Payment method</th>
                                    <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Date</th>
                                    <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {groupedPayments.map((group) => (
                                    <Fragment key={group.method}>
                                        {/* Group Header */}
                                        <tr
                                            className="bg-zinc-50/80 hover:bg-zinc-100 cursor-pointer"
                                            onClick={() => toggleGroup(group.method)}
                                        >
                                            <td className="p-4 align-middle font-semibold flex items-center gap-2">
                                                {expandedGroups.includes(group.method) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                                {group.method}
                                            </td>
                                            <td className="p-4 align-middle"></td>
                                            <td className="p-4 align-middle font-semibold">${group.total}</td>
                                        </tr>

                                        {/* Group Items */}
                                        {expandedGroups.includes(group.method) && group.payments.map(payment => (
                                            <tr key={payment.id} className="hover:bg-zinc-50/50 transition-colors">
                                                <td className="p-4 pl-10 align-middle flex items-center gap-2">
                                                    <Checkbox className="mr-2" />
                                                    {payment.method}
                                                </td>
                                                <td className="p-4 align-middle">{payment.date}</td>
                                                <td className="p-4 align-middle">${payment.amount}</td>
                                            </tr>
                                        ))}
                                    </Fragment>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    )
}
