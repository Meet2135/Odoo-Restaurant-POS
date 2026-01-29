"use client"

import { Navbar } from "@/components/dashboard/Navbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { ChevronLeft, Mail, Phone, Save, X } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { addCustomer } from "@/lib/mock-data"

const states = ["Gujarat", "Maharashtra", "Rajasthan", "Delhi", "Karnataka"]

export default function NewCustomerPage() {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        street1: "",
        street2: "",
        city: "",
        state: "",
        country: "India",
        zip: ""
    })

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target
        // Handle nested address fields mapping if needed, but for now simple mapping
        // We'll map IDs to state keys manually or standardise.
        // IDs in JSX: name, email, phone.
        // Address IDs: we need to add them.
        setFormData(prev => ({ ...prev, [id]: value }))
    }

    const handleSave = async () => {
        if (!formData.name) return // Basic validation

        setIsLoading(true)

        try {
            const res = await fetch('/api/dashboard/customers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    address: {
                        street1: formData.street1,
                        street2: formData.street2,
                        city: formData.city,
                        state: formData.state,
                        country: formData.country,
                        zip: formData.zip
                    }
                })
            })

            if (!res.ok) throw new Error("Failed to create customer")
            
            router.push('/dashboard/customers')
        } catch (error) {
            console.error(error)
            alert("Failed to save customer")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-muted/40 flex flex-col">
            <Navbar />

            <main className="flex-1 p-8 container mx-auto max-w-7xl">
                <div className="flex flex-col gap-8">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link href="/dashboard/customers">
                                <Button variant="outline" size="icon" className="h-8 w-8 bg-card border-border">
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>
                            </Link>
                            <h1 className="text-2xl font-bold tracking-tight text-foreground">New Customer</h1>
                        </div>
                        <div className="flex gap-2">
                            <Link href="/dashboard/customers">
                                <Button variant="ghost" className="gap-2">
                                    <X className="h-4 w-4" />
                                    Discard
                                </Button>
                            </Link>
                            <Button
                                onClick={handleSave}
                                disabled={isLoading || !formData.name}
                                className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
                            >
                                <Save className="h-4 w-4" />
                                {isLoading ? "Saving..." : "Save"}
                            </Button>
                        </div>
                    </div>

                    {/* Form Container */}
                    <div className="grid gap-8 bg-card rounded-lg border border-border shadow-sm p-8 max-w-5xl mx-auto w-full">
                        {/* Customer Name */}
                        <div className="grid gap-3">
                            <Label htmlFor="name" className="text-base font-semibold">Customer Name</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="e.g. Eric Smith"
                                className="max-w-md h-11 text-lg"
                            />
                        </div>

                        <Separator />

                        <div className="grid md:grid-cols-2 gap-12">
                            {/* Contact Information */}
                            <div className="space-y-6">
                                <h3 className="font-semibold text-lg flex items-center gap-2">
                                    Contact Details
                                </h3>

                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="email" className="text-muted-foreground">Email Address</Label>
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                id="email"
                                                type="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                placeholder="eric@odoo.com"
                                                className="pl-9"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="phone" className="text-muted-foreground">Phone Number</Label>
                                        <div className="relative">
                                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                id="phone"
                                                type="tel"
                                                value={formData.phone}
                                                onChange={handleChange}
                                                placeholder="+91 9898989898"
                                                className="pl-9"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Address Section */}
                            <div className="space-y-6">
                                <h3 className="font-semibold text-lg">Address</h3>

                                <div className="grid gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-muted-foreground">Street</Label>
                                        <Input id="street1" value={formData.street1} onChange={handleChange} placeholder="Street 1" />
                                        <Input id="street2" value={formData.street2} onChange={handleChange} placeholder="Street 2 (optional)" className="mt-2" />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-muted-foreground">City</Label>
                                            <Input id="city" value={formData.city} onChange={handleChange} placeholder="City" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-muted-foreground">State</Label>
                                            <Input id="state" list="states-list" value={formData.state} onChange={handleChange} placeholder="State" />
                                            <datalist id="states-list">
                                                {states.map(s => <option key={s} value={s} />)}
                                            </datalist>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-muted-foreground">Country</Label>
                                            <Input id="country" value={formData.country} onChange={handleChange} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-muted-foreground">ZIP Code</Label>
                                            <Input id="zip" value={formData.zip} onChange={handleChange} placeholder="ZIP" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
