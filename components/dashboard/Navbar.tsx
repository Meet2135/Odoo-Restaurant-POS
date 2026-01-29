"use client"

import { usePathname, useRouter } from "next/navigation"
import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Plus, ChefHat } from "lucide-react"
import { AddRestaurantModal } from "@/components/dashboard/AddRestaurantModal"

export function Navbar() {
    const router = useRouter()
    const pathname = usePathname()
    const [isLoggingOut, setIsLoggingOut] = useState(false)

    const handleLogout = async () => {
        setIsLoggingOut(true)
        try {
            await fetch("/api/logout", { method: "POST" })
        } catch (error) {
            console.error("Logout failed", error)
        } finally {
            router.push("/login")
            setIsLoggingOut(false)
        }
    }

    return (
        <nav className="border-b bg-white">
            <div className="flex h-16 items-center px-6 gap-4">
                <Link
                    href="/dashboard"
                    className="text-xl font-serif font-bold text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2"
                >
                    RestroBit POS
                </Link>

                {/* Center Navigation */}
                <div className="flex flex-1 items-center justify-center">
                    <div className="flex items-center gap-6 text-sm font-medium text-muted-foreground">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="text-foreground/80 hover:text-foreground hover:bg-transparent font-medium text-sm transition-colors">
                                    Orders
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-48">
                                <DropdownMenuItem asChild><Link href="/dashboard/orders" className="cursor-pointer">Orders</Link></DropdownMenuItem>
                                <DropdownMenuItem asChild><Link href="/dashboard/payments" className="cursor-pointer">Payment</Link></DropdownMenuItem>
                                <DropdownMenuItem asChild><Link href="/dashboard/customers" className="cursor-pointer">Customer</Link></DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="text-foreground/80 hover:text-foreground hover:bg-transparent font-medium text-sm transition-colors">
                                    Products
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-48">
                                <DropdownMenuItem asChild>
                                    <Link href="/dashboard/products" className="cursor-pointer">Products</Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/dashboard/products/categories" className="cursor-pointer">Category</Link>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="text-foreground/80 hover:text-foreground hover:bg-transparent font-medium text-sm transition-colors">
                                    Reporting
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-48">
                                <DropdownMenuItem asChild>
                                    <Link href="/dashboard/reporting" className="cursor-pointer">Dashboard</Link>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>


                    </div>
                </div>

                {/* Right Side Actions */}
                <div className="flex items-center gap-4">
                    {pathname === "/dashboard" && <AddRestaurantModal />}

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                                <Avatar className="h-9 w-9 border-2 border-white shadow-sm">
                                    <AvatarImage src="/placeholder-user.jpg" alt="User" />
                                    <AvatarFallback className="bg-primary/10 text-primary">JD</AvatarFallback>
                                </Avatar>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56" align="end" forceMount>
                            <DropdownMenuLabel className="font-normal">
                                <div className="flex flex-col space-y-1">
                                    <p className="text-sm font-medium leading-none">John Doe</p>
                                    <p className="text-xs leading-none text-muted-foreground">
                                        john.doe@example.com
                                    </p>
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                                Dashboard
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                Settings
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                Billing
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onSelect={(event) => {
                                    event.preventDefault()
                                    if (!isLoggingOut) handleLogout()
                                }}
                                className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                            >
                                {isLoggingOut ? "Logging out..." : "Log out"}
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </nav>
    )
}
