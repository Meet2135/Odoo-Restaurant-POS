"use client"

import { Navbar } from "@/components/dashboard/Navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card"
import { Monitor, Smartphone, CheckCircle2, AlertCircle, Ban, Maximize2, Users } from "lucide-react"
import Link from "next/link"
import { QRCodeSVG } from "qrcode.react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type ClientViewProps = {
    floors: {
        id: string
        name: string
        tables: {
            id: string
            number: string // Using number as name/display
            status: string // Added status field
        }[]
    }[]
    isPaymentDisabled: boolean
}

export default function CustomerDisplaySettingsClient({ floors, isPaymentDisabled }: ClientViewProps) {
    // origin for QR links
    const [origin, setOrigin] = useState("")

    useEffect(() => {
        setOrigin(window.location.origin)
    }, [])

    if (floors.length === 0) {
        return (
            <div className="min-h-screen bg-muted/20 flex flex-col font-sans">
                <Navbar />
                <main className="flex-1 container mx-auto max-w-7xl p-6 lg:p-8 flex items-center justify-center">
                    <div className="text-center space-y-4">
                        <Monitor className="h-12 w-12 text-muted-foreground mx-auto opacity-50" />
                        <h2 className="text-xl font-semibold">No Floors or Tables Found</h2>
                        <p className="text-muted-foreground">Add floors and tables in your setup settings first.</p>
                    </div>
                </main>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-muted/20 flex flex-col font-sans">
            <Navbar />

            <main className="flex-1 container mx-auto max-w-7xl p-6 lg:p-8 space-y-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs font-normal bg-background">Settings</Badge>
                            <Badge variant="outline" className="text-xs font-normal bg-background">Displays</Badge>
                        </div>
                        <h1 className="text-4xl font-bold tracking-tight text-foreground">Customer Displays</h1>
                        <p className="text-muted-foreground text-lg max-w-2xl text-pretty">
                            Manage QR codes and status for all table-side customer terminals.
                        </p>
                    </div>

                    {/* Simulation/Status Indicator (Replaced Button) */}
                    <Card className={cn(
                        "border-muted shadow-sm overflow-hidden",
                        isPaymentDisabled ? "bg-destructive/5 border-destructive/20" : "bg-card"
                    )}>
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className={cn(
                                "h-10 w-10 rounded-full flex items-center justify-center",
                                isPaymentDisabled ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"
                            )}>
                                {isPaymentDisabled ? <Ban className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
                            </div>
                            <div className="space-y-0.5">
                                <span className="text-sm font-semibold">
                                    UPI Status
                                </span>
                                <p className="text-xs text-muted-foreground">
                                    {isPaymentDisabled ? "No UPI Method Enabled" : "UPI Payments Active"}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {isPaymentDisabled && (
                    <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-4 md:px-6 md:py-4 flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
                            <AlertCircle className="h-5 w-5 text-destructive" />
                        </div>
                        <div className="flex-1 space-y-1 md:space-y-0.5">
                            <h3 className="font-semibold text-destructive flex items-center gap-2">
                                Payment Gateway Warning
                            </h3>
                            <p className="text-sm text-muted-foreground/90 text-pretty">
                                No UPI Payment Method is currently enabled in the system. 
                                <span className="hidden lg:inline"> Customer displays will show "Online payment unavailable".</span>
                            </p>
                        </div>
                    </div>
                )}

                <Tabs defaultValue={floors[0]?.id} className="space-y-8">
                    <div className="flex items-center justify-between sticky top-0 z-10 bg-background/95 backdrop-blur py-2 -mx-2 px-2 md:-mx-0 md:px-0">
                        <TabsList className="h-11 p-1 bg-muted/50 rounded-lg overflow-x-auto justify-start w-full sm:w-auto">
                            {floors.map(floor => (
                                <TabsTrigger
                                    key={floor.id}
                                    value={floor.id}
                                    className="px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all whitespace-nowrap"
                                >
                                    {floor.name}
                                </TabsTrigger>
                            ))}
                        </TabsList>

                        <div className="text-sm text-muted-foreground hidden sm:flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                            <span className="font-medium text-foreground">{floors.flatMap(f => f.tables).length}</span> terminals connected
                        </div>
                    </div>

                    {floors.map((floor) => (
                        <TabsContent key={floor.id} value={floor.id} className="space-y-6 animate-in fade-in-50 duration-500">
                            {floor.tables.length === 0 ? (
                                <div className="text-center py-10 text-muted-foreground bg-muted/10 rounded-lg border border-dashed">
                                    No tables configured for this floor.
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                    {floor.tables.map((table) => {
                                        const url = origin ? `${origin}/customer-display/${table.id}` : "";
                                        const isOccupied = table.status === "OCCUPIED";

                                        return (
                                            <Dialog key={table.id}>
                                                <DialogTrigger asChild>
                                                    <Card className={cn(
                                                        "group cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden border",
                                                        isPaymentDisabled
                                                            ? "border-destructive/30 bg-destructive/5 hover:border-destructive/50"
                                                            : isOccupied 
                                                                ? "border-blue-200 bg-blue-50/50 hover:border-blue-300"
                                                                : "hover:border-primary/50"
                                                    )}>
                                                        <CardHeader className="pb-3 pt-5 px-5 flex flex-row items-start justify-between space-y-0">
                                                            <div className="space-y-1.5">
                                                                <div className="flex items-center gap-2">
                                                                    <Badge
                                                                        variant={isPaymentDisabled ? "destructive" : isOccupied ? "secondary" : "outline"}
                                                                        className={cn(
                                                                            "h-5 px-1.5 text-[10px] uppercase tracking-wider font-semibold",
                                                                            isPaymentDisabled 
                                                                                ? "bg-destructive text-destructive-foreground" 
                                                                                : isOccupied
                                                                                    ? "bg-blue-100 text-blue-700 hover:bg-blue-100"
                                                                                    : "bg-primary/5 text-primary border-primary/20"
                                                                        )}
                                                                    >
                                                                        {isPaymentDisabled ? "Limited" : isOccupied ? "In Use" : "Active"}
                                                                    </Badge>
                                                                    <span className="text-xs text-muted-foreground font-mono">#{table.number}</span>
                                                                </div>
                                                                <CardTitle className="text-lg font-bold tracking-tight">
                                                                    Table {table.number}
                                                                </CardTitle>
                                                            </div>
                                                        </CardHeader>

                                                        <CardContent className="px-5 pb-5">
                                                            <div className={cn(
                                                                "relative aspect-square w-full rounded-xl flex items-center justify-center border-2 border-dashed transition-all duration-500",
                                                                isPaymentDisabled
                                                                    ? "bg-background/50 border-destructive/20"
                                                                    : isOccupied
                                                                        ? "bg-blue-100/30 border-blue-200"
                                                                        : "bg-muted/30 border-muted-foreground/10 group-hover:border-primary/20 group-hover:bg-primary/5"
                                                            )}>
                                                                <div className="relative group/qr p-4">
                                                                    {/* Glow Effect */}
                                                                    <div className="absolute inset-0 bg-white/50 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                                                                    
                                                                    {url ? (
                                                                        <QRCodeSVG
                                                                            value={url}
                                                                            size={140}
                                                                            level="M"
                                                                            className={cn(
                                                                                "relative z-10 drop-shadow-sm opacity-90 group-hover:opacity-100 transition-all duration-300 group-hover:scale-105",
                                                                                isOccupied && "opacity-100"
                                                                            )}
                                                                            includeMargin={false}
                                                                        />
                                                                    ) : (
                                                                        <div className="w-[140px] h-[140px] bg-muted animate-pulse rounded" />
                                                                    )}

                                                                    <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
                                                                        <div className="bg-background/90 p-1.5 rounded-full shadow-sm border opacity-0 group-hover:opacity-100 transition-all duration-300 scale-90 group-hover:scale-100">
                                                                            <Smartphone className="h-4 w-4 text-foreground" />
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </CardContent>

                                                        <CardFooter className={cn(
                                                            "px-5 py-3 text-xs font-medium border-t transition-colors",
                                                            isPaymentDisabled 
                                                                ? "bg-destructive/10 text-destructive border-destructive/10" 
                                                                : isOccupied
                                                                    ? "bg-blue-100/50 text-blue-700 border-blue-100"
                                                                    : "bg-muted/30 text-muted-foreground group-hover:text-primary group-hover:bg-primary/5 border-muted"
                                                        )}>
                                                            <div className="flex items-center justify-between w-full">
                                                                <span className="flex items-center gap-2">
                                                                    {isOccupied ? (
                                                                        <Users className="h-3.5 w-3.5" />
                                                                    ) : (
                                                                        <CheckCircle2 className={cn("h-3.5 w-3.5", isPaymentDisabled ? "text-orange-500" : "text-green-500")} />
                                                                    )}
                                                                    {isPaymentDisabled ? "Partially Active" : isOccupied ? "Occupied" : "Online"}
                                                                </span>
                                                                <span className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                                                                    Print QR <Maximize2 className="h-3 w-3" />
                                                                </span>
                                                            </div>
                                                        </CardFooter>
                                                    </Card>
                                                </DialogTrigger>

                                                <DialogContent className="sm:max-w-md">
                                                    <DialogHeader>
                                                        <div className="flex items-center justify-between">
                                                            <DialogTitle className="text-xl">Table {table.number}</DialogTitle>
                                                            <Badge variant="outline" className="font-mono">{table.id}</Badge>
                                                        </div>
                                                        <DialogDescription>
                                                            Scan this QR to open the Customer Display.
                                                        </DialogDescription>
                                                    </DialogHeader>

                                                    <div className="flex flex-col items-center justify-center py-6 space-y-6">
                                                        <div className="space-y-6 w-full">
                                                            <div className="bg-white p-6 rounded-2xl shadow-sm border mx-auto w-fit relative group">
                                                                <div className="absolute -inset-1 bg-gradient-to-tr from-primary/20 to-secondary/20 rounded-2xl blur-lg opacity-50 group-hover:opacity-100 transition-opacity" />
                                                                {url && (
                                                                     <QRCodeSVG
                                                                        value={url}
                                                                        size={200}
                                                                        level="H"
                                                                        className="relative z-10"
                                                                    />
                                                                )}
                                                            </div>
                                                            <div className="space-y-2 text-center">
                                                                <p className="text-sm font-medium flex items-center justify-center gap-2 text-green-600">
                                                                    <CheckCircle2 className="h-4 w-4" />
                                                                    Terminal Ready
                                                                </p>
                                                                <div className="flex items-center justify-center gap-2">
                                                                    <code className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded border max-w-[250px] truncate">
                                                                        {url}
                                                                    </code>
                                                                </div>
                                                            </div>

                                                            <div className="w-full pt-2">
                                                                <Button asChild className="w-full">
                                                                    <Link href={`/customer-display/${table.id}`} target="_blank">
                                                                        <Monitor className="h-4 w-4 mr-2" />
                                                                        Open Display
                                                                    </Link>
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </DialogContent>
                                            </Dialog>
                                        )
                                    })}
                                </div>
                            )}
                        </TabsContent>
                    ))}
                </Tabs>
            </main>
        </div>
    )
}
