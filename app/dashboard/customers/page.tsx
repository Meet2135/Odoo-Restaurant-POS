"use client"

import { useState, useEffect } from "react"
import { Navbar } from "@/components/dashboard/Navbar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Mail, Phone, Search, LayoutList, LayoutGrid, ChevronDown, Archive, Trash2, Plus } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { useRouter } from "next/navigation"

export default function CustomersPage() {
    const [customers, setCustomers] = useState<any[]>([])
    const router = useRouter()
    const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null)
    const [selectedCustomers, setSelectedCustomers] = useState<string[]>([])
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')
    const [searchQuery, setSearchQuery] = useState("")

    useEffect(() => {
        fetch('/api/dashboard/customers')
            .then(res => res.json())
            .then(data => {
                if (!data.error) {
                    setCustomers(data)
                }
            })
            .catch(err => console.error(err))
    }, [])
    
    // Typecast or mapping for display if needed, but the structure matches closely
    const filteredCustomers = customers.filter(customer => 
        (customer.name?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
        (customer.email?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
        (customer.phone || "").includes(searchQuery)
    )

    const handleNew = () => {
        router.push('/dashboard/customers/new')
    }

    const handleSelect = (id: string) => {
        setSelectedCustomerId(id)
    }

    const handleCheckboxToggle = (id: string, e: React.MouseEvent) => {
        e.stopPropagation()
        setSelectedCustomers(prev =>
            prev.includes(id) ? prev.filter(cid => cid !== id) : [...prev, id]
        )
    }

    const handleSelectAll = () => {
        if (selectedCustomers.length === customers.length) {
            setSelectedCustomers([])
        } else {
            setSelectedCustomers(customers.map(c => c.id))
        }
    }

    return (
        <div className="min-h-screen bg-muted/40 flex flex-col">
            <Navbar />

            <main className="flex-1 p-6 container mx-auto max-w-7xl">
                <div className="flex flex-col gap-6 h-[calc(100vh-120px)]">
                    {/* Header Section with improved spacing and visual hierarchy */}
                    <div className="flex items-center justify-between gap-4 pb-2">
                        {/* Left side: New button */}
                        <div className="flex items-center gap-3">
                            <Button
                                className="bg-primary hover:bg-primary/90 text-primary-foreground h-10 px-4 gap-2 shadow-sm"
                                onClick={handleNew}
                            >
                                <Plus className="h-4 w-4" />
                                New
                            </Button>

                            {/* Action Menu - shows when items are selected */}
                            {selectedCustomers.length > 0 && (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="outline" size="sm" className="h-10 gap-2 bg-card border-border">
                                            <span className="text-sm text-muted-foreground">
                                                {selectedCustomers.length} selected
                                            </span>
                                            <ChevronDown className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="start">
                                        <DropdownMenuItem>
                                            <Archive className="mr-2 h-4 w-4" /> Archive
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="text-destructive">
                                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            )}
                        </div>

                        {/* Right side: Search and View Toggle */}
                        <div className="flex items-center gap-3">
                            {/* Search Input */}
                            <div className="relative w-64">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="search"
                                    placeholder="Search customers..."
                                    className="pl-9 bg-card h-10 border-border"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>

                            {/* View Mode Toggle */}
                            <div className="flex items-center border border-border rounded-lg bg-card shadow-sm p-1">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className={cn(
                                        "h-8 w-8 p-0 rounded-md transition-colors",
                                        viewMode === 'list'
                                            ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                                            : 'hover:bg-muted text-muted-foreground'
                                    )}
                                    onClick={() => setViewMode('list')}
                                    aria-label="List view"
                                >
                                    <LayoutList className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className={cn(
                                        "h-8 w-8 p-0 rounded-md transition-colors",
                                        viewMode === 'grid'
                                            ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                                            : 'hover:bg-muted text-muted-foreground'
                                    )}
                                    onClick={() => setViewMode('grid')}
                                    aria-label="Grid view"
                                >
                                    <LayoutGrid className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Customer List - Full Width */}
                    <div className="flex-1 bg-card rounded-lg border border-border shadow-sm overflow-auto">
                        {viewMode === 'list' ? (
                            <table className="w-full text-sm">
                                <thead className="bg-muted/50 border-b border-border sticky top-0">
                                    <tr>
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground w-12">
                                            <Checkbox
                                                checked={selectedCustomers.length === customers.length && customers.length > 0}
                                                onCheckedChange={handleSelectAll}
                                            />
                                        </th>
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Name</th>
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Contact</th>
                                        <th className="h-12 px-4 text-left font-medium text-muted-foreground">Total Sales</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {filteredCustomers.map(customer => (
                                        <tr
                                            key={customer.id}
                                            className={cn(
                                                "cursor-pointer hover:bg-muted/50 transition-colors",
                                                selectedCustomers.includes(customer.id) && "bg-muted/30"
                                            )}
                                            onClick={() => handleSelect(customer.id)}
                                        >
                                            <td className="p-4 align-top" onClick={(e) => handleCheckboxToggle(customer.id, e)}>
                                                <Checkbox checked={selectedCustomers.includes(customer.id)} />
                                            </td>
                                            <td className="p-4 align-top font-medium text-foreground">{customer.name}</td>
                                            <td className="p-4 align-top text-xs text-muted-foreground space-y-1">
                                                <div className="flex items-center gap-1.5">
                                                    <Mail className="h-3.5 w-3.5" /> {customer.email}
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <Phone className="h-3.5 w-3.5" /> {customer.phone}
                                                </div>
                                            </td>
                                            <td className="p-4 align-top font-medium text-foreground">${customer.totalSales.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            /* Grid View */
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
                                {filteredCustomers.map(customer => (
                                    <div
                                        key={customer.id}
                                        className={cn(
                                            "relative p-4 border border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors bg-card",
                                            selectedCustomers.includes(customer.id) && "bg-muted/30 border-primary"
                                        )}
                                        onClick={() => handleSelect(customer.id)}
                                    >
                                        <div
                                            className="absolute top-3 right-3"
                                            onClick={(e) => handleCheckboxToggle(customer.id, e)}
                                        >
                                            <Checkbox checked={selectedCustomers.includes(customer.id)} />
                                        </div>
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="h-10 w-10 bg-muted/50 rounded-full flex items-center justify-center text-muted-foreground font-medium border border-border">
                                                {customer.name[0]}
                                            </div>
                                            <div className="font-medium text-foreground">{customer.name}</div>
                                        </div>
                                        <div className="text-xs text-muted-foreground space-y-1">
                                            <div className="flex items-center gap-1.5">
                                                <Mail className="h-3.5 w-3.5" /> {customer.email}
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Phone className="h-3.5 w-3.5" /> {customer.phone}
                                            </div>
                                        </div>
                                        <div className="mt-3 pt-3 border-t border-border text-sm font-medium text-foreground">
                                            Total Sales: ${customer.totalSales.toLocaleString()}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    )
}
