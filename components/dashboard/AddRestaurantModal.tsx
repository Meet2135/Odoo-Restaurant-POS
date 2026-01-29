"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { Plus } from "lucide-react"

export function AddRestaurantModal() {
    const [open, setOpen] = useState(false)

    // This would be connected to actual API logic in a real app
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)

        const form = e.target as HTMLFormElement
        const name = (form.elements.namedItem('name') as HTMLInputElement).value
        const address = (form.elements.namedItem('address') as HTMLInputElement).value
        const phone = (form.elements.namedItem('phone') as HTMLInputElement).value

        try {
            const response = await fetch("/api/dashboard/restaurant", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, address, phone }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || "Failed to create restaurant")
            }

            toast.success("Restaurant created successfully")
            setOpen(false)
            window.location.reload() // Simple reload to refresh data
        } catch (error) {
            console.error(error)
            toast.error(error instanceof Error ? error.message : "Failed to create restaurant")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm" className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                    <Plus className="h-4 w-4" />
                    Add Restaurant
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden bg-white">
                <DialogHeader className="px-6 pt-6 pb-4 bg-white border-b">
                    <DialogTitle className="text-xl font-serif text-zinc-900">Add New Restaurant</DialogTitle>
                    <DialogDescription className="text-zinc-500">
                        Enter the details for your new restaurant establishment.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-6 bg-zinc-50/50">
                        <div className="grid gap-2">
                            <Label htmlFor="name" className="text-zinc-500 text-xs font-semibold uppercase tracking-wide">Restaurant Name</Label>
                            <Input
                                id="name"
                                placeholder="e.g. The Burger Joint"
                                className="bg-white border-zinc-200 focus-visible:ring-0 focus-visible:border-primary"
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="address" className="text-zinc-500 text-xs font-semibold uppercase tracking-wide">Address</Label>
                            <Input
                                id="address"
                                placeholder="e.g. 123 Main St, New York, NY"
                                className="bg-white border-zinc-200 focus-visible:ring-0 focus-visible:border-primary"
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="phone" className="text-zinc-500 text-xs font-semibold uppercase tracking-wide">Phone</Label>
                            <Input
                                id="phone"
                                placeholder="e.g. +1 555-0199"
                                className="bg-white border-zinc-200 focus-visible:ring-0 focus-visible:border-primary"
                            />
                        </div>
                    </div>
                    <DialogFooter className="px-6 py-4 bg-white border-t">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)} className="text-zinc-600">Cancel</Button>
                        <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">Create Restaurant</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
