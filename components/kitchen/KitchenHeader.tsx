import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface KitchenHeaderProps {
    activeStatus: "all" | "to_cook" | "preparing" | "completed";
    onStatusChange: (status: "all" | "to_cook" | "preparing" | "completed") => void;
    counts: {
        all: number;
        to_cook: number;
        preparing: number;
        completed: number;
    };
}

export function KitchenHeader({ activeStatus, onStatusChange, counts }: KitchenHeaderProps) {
    const tabs = [
        { id: "all", label: "All", count: counts.all, color: "bg-zinc-200 text-zinc-700" },
        { id: "to_cook", label: "To Cook", count: counts.to_cook, color: "bg-blue-200 text-blue-800" },
        { id: "preparing", label: "Preparing", count: counts.preparing, color: "bg-orange-200 text-orange-800" },
        { id: "completed", label: "Completed", count: counts.completed, color: "bg-yellow-200 text-yellow-800" },
    ] as const;

    return (
        <div className="flex flex-col gap-4 border-b bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sticky top-0 z-10">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-hide">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => onStatusChange(tab.id as any)}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap",
                            activeStatus === tab.id
                                ? "bg-zinc-900 text-white shadow-md"
                                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                        )}
                    >
                        {tab.label}
                        <span
                            className={cn(
                                "px-2 py-0.5 rounded-full text-xs font-bold",
                                activeStatus === tab.id ? "bg-white/20 text-white" : tab.color
                            )}
                        >
                            {tab.count}
                        </span>
                    </button>
                ))}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                    <Input
                        placeholder="Search..."
                        className="pl-9 bg-zinc-50 border-zinc-200 focus-visible:ring-zinc-400 rounded-full"
                    />
                </div>

                <div className="flex items-center gap-1 text-sm font-medium text-zinc-600 bg-zinc-100 rounded-full px-3 py-1">
                    <span>1-3</span>
                    <div className="flex gap-0.5 ml-2">
                        <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full hover:bg-zinc-200">
                            <ChevronLeft className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full hover:bg-zinc-200">
                            <ChevronRight className="h-3 w-3" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
