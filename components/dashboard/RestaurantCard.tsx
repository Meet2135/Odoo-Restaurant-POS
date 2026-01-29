"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { MoreVertical, Store, Calendar, DollarSign } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface RestaurantCardProps {
    name: string
    lastOpen: string
    lastSell: string
    id: number | string
}

export function RestaurantCard({ name, lastOpen, lastSell, id }: RestaurantCardProps) {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)

    const handleOpenSession = async (options?: { retrying?: boolean }) => {
        try {
            setIsLoading(true)
            const response = await fetch("/api/pos/session", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ terminalId: id }),
            })

            const data = await response.json()

            if (response.status === 409 && data.conflictSessionId && !options?.retrying) {
                const confirmClose = window.confirm(data.error || "You have an open session on another terminal. Close it?")
                if (!confirmClose) {
                    toast.info("Session remains open on the other terminal. Close it there to switch.")
                    setIsLoading(false)
                    return
                }

                const closeResponse = await fetch("/api/pos/session", {
                    method: "DELETE",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ sessionId: data.conflictSessionId }),
                })

                const closeData = await closeResponse.json()

                if (!closeResponse.ok) {
                    throw new Error(closeData.error || "Failed to close previous session")
                }

                toast.success(closeData.message || "Previous session closed")
                // Retry opening the new session after successful close
                return await handleOpenSession({ retrying: true })
            }

            if (!response.ok) {
                throw new Error(data.error || "Failed to open session")
            }

            toast.success(data.message)
            router.push(`/pos/${data.sessionId}`)
        } catch (error) {
            console.error(error)
            toast.error(error instanceof Error ? error.message : "An unexpected error occurred")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Card className="group overflow-hidden border-border/50 bg-white transition-all hover:shadow-md hover:border-primary/20">
            <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                <div className="flex items-center gap-2 flex-1">
                    <div className="p-2 bg-primary/5 rounded-md group-hover:bg-primary/10 transition-colors">
                        <Store className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-lg font-semibold text-zinc-900">
                        {name}
                    </CardTitle>
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                            <MoreVertical className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                            <Link href={`/dashboard/settings/${id}`} className="cursor-pointer">Setting</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={`/dashboard/${id}/kitchen`} className="cursor-pointer">Kitchen Display</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href="/dashboard/settings/customer-display" className="cursor-pointer">Customer Display</Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
                <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>Last open:</span>
                    </div>
                    <span className="font-medium text-zinc-900">{lastOpen}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <DollarSign className="h-4 w-4" />
                        <span>Last Sell:</span>
                    </div>
                    <span className="font-medium text-zinc-900">{lastSell}</span>
                </div>
            </CardContent>
            <CardFooter className="pt-2">
                <Button
                    className="w-full transition-all duration-300 font-medium bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={() => handleOpenSession()}
                    disabled={isLoading}
                >
                    {isLoading ? "Opening..." : "Open Session"}
                </Button>
            </CardFooter>
        </Card>
    )
}
