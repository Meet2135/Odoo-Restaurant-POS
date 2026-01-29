
"use client"

import { Card } from "@/components/ui/card"
import { Users, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface TableCardProps {
    id: string;
    number: string;
    seats: number;
    isActive?: boolean;
    status?: "AVAILABLE" | "OCCUPIED" | "RESERVED";
    onDelete: (id: string) => void;
    onUnreserve?: (id: string) => void;
}

export function TableCard({ id, number, seats, isActive = true, status = "AVAILABLE", onDelete, onUnreserve }: TableCardProps) {
    const isReservedOrOccupied = status === "OCCUPIED" || status === "RESERVED";

    return (
        <Card className={cn(
            "relative group flex flex-col items-center justify-center p-4 h-32 w-32 transition-all duration-300",
            isActive
                ? "bg-white border-zinc-200 shadow-sm hover:border-primary/50 hover:shadow-md hover:-translate-y-1"
                : "bg-zinc-50 border-zinc-100 opacity-60",
            status === "OCCUPIED" && "bg-red-50 border-red-200",
            status === "RESERVED" && "bg-yellow-50 border-yellow-200"
        )}>
            {/* Delete Overlay - Only visible on group hover */}
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex gap-1">
                 {isReservedOrOccupied && onUnreserve && (
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-blue-600 hover:bg-blue-100 rounded-full"
                        title="Unreserve Table"
                        onClick={(e) => {
                            e.stopPropagation();
                            onUnreserve(id);
                        }}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>
                    </Button>
                )}
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-destructive hover:bg-destructive/10 rounded-full"
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(id);
                    }}
                >
                    <Trash2 className="h-3.5 w-3.5" />
                </Button>
            </div>

            {/* Status Indicator */}
            <div className={cn(
                "absolute top-3 left-3 h-2 w-2 rounded-full ring-2 ring-white",
                !isActive ? "bg-zinc-300" :
                status === "OCCUPIED" ? "bg-red-500" :
                status === "RESERVED" ? "bg-yellow-500" :
                "bg-emerald-500"
            )} />

            {/* Table Identifier */}
            <div className="flex flex-col items-center gap-2">
                <span className="text-2xl font-bold text-zinc-800 tracking-tight font-sans">
                    {number}
                </span>

                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-zinc-100/80 text-zinc-500 backdrop-blur-sm">
                    <Users className="h-3 w-3" />
                    <span className="text-xs font-medium">{seats}</span>
                </div>
            </div>
            
            {/* Status Text */}
             {isReservedOrOccupied && (
                <div className="absolute bottom-2 text-[10px] font-bold uppercase tracking-wider opacity-60 text-zinc-600">
                    {status}
                </div>
            )}
        </Card>
    )
}
