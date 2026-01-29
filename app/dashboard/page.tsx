
"use client"

import { useEffect, useState } from "react"
import { Navbar } from "@/components/dashboard/Navbar"
import { RestaurantCard } from "@/components/dashboard/RestaurantCard"
import { Loader2 } from "lucide-react"

interface RestaurantData {
  id: string
  name: string
  lastOpen: string
  lastSell: string
  isOpen: boolean
}

export default function DashboardPage() {
    const [restaurants, setRestaurants] = useState<RestaurantData[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await fetch('/api/dashboard');
                if (!response.ok) {
                    throw new Error('Failed to fetch data');
                }
                const data = await response.json();
                setRestaurants(data);
            } catch (err) {
                console.error(err);
                setError("Unable to connect to the database. Please check your connection.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    return (
        <div className="min-h-screen bg-zinc-50 flex flex-col">
            <Navbar />

            <main className="flex-1 p-8 container mx-auto max-w-7xl">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Dashboard</h1>
                </div>

                {isLoading ? (
                    <div className="flex h-64 w-full items-center justify-center text-muted-foreground">
                        <Loader2 className="h-8 w-8 animate-spin mr-2" />
                        Loading dashboard...
                    </div>
                ) : error ? (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-600 text-center">
                        {error}
                    </div>
                ) : restaurants.length === 0 ? (
                    <div className="rounded-lg border border-dashed p-12 text-center text-muted-foreground">
                        No restaurants found. Please add a Branch in your database.
                    </div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {restaurants.map((restaurant) => (
                            <RestaurantCard
                                key={restaurant.id}
                                id={restaurant.id}
                                name={restaurant.name}
                                lastOpen={restaurant.lastOpen}
                                lastSell={restaurant.lastSell}
                            />
                        ))}
                    </div>
                )}
            </main>
        </div>
    )
}
