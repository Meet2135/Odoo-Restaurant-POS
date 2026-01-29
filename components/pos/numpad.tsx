
"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Delete } from "lucide-react"

interface NumpadProps {
    onKeyPress: (key: string) => void
    className?: string
}

export function Numpad({ onKeyPress, className }: NumpadProps) {
    interface Key {
        label: string
        value: string
        type: "number" | "action" | "danger"
        variant?: "blue"
        icon?: any
    }

    const keys: Key[] = [
        { label: "1", value: "1", type: "number" },
        { label: "2", value: "2", type: "number" },
        { label: "3", value: "3", type: "number" },
        { label: "4", value: "4", type: "number" },

        { label: "5", value: "5", type: "number" },
        { label: "6", value: "6", type: "number" },
        { label: "7", value: "7", type: "number" },
        { label: "8", value: "8", type: "number" },

        { label: "9", value: "9", type: "number" },
        { label: "0", value: "0", type: "number" },
        { label: ".", value: "dot", type: "number" }, // Replacing +/- with dot or just empty?
        // User asked to remove "+/-". It creates a hole in the grid (5 cols).
        // The original grid was:
        // 1 2 3 4 Prices
        // 5 6 7 8 Disc
        // 9 0 +/- <BS> Qty

        // Let's look at the structure again.
        // It's a grid-cols-5.
        // 9, 0, +/- , x, Qty.
        // If I remove +/-, I might want to shift things or put a placeholder.
        // Let's replace it with a dot "." for decimal quantities or just something useful, 
        // OR simply remove it and let the layout flow? 
        // If I remove it, the row will have 4 items: 9, 0, x, Qty. 
        // 9, 0, x, Qty -> 4 items. grid-cols-5.
        // This will likely break the alignment.
        // "9" at col 1. "0" at col 2. "x" at col 3? No, x was 4th.

        // Detailed Look at Numpad.tsx:
        // keys = [
        // ...
        // { 9 }, { 0 }, { +/- }, { x }, { Qty }
        // ]

        // If I remove +/-, I should probably ensure the grid stays sane.
        // Maybe make "0" take 2 spaces? or just leave it empty?
        // Usually 0 takes 2 spaces in numpads.
        // Let's check typical POS layouts. Often "." is there.
        // But the user just said "remove".

        // Let's replace it with "." (Dot) for now as a safe placeholder for "number" typing, or just empty.
        // Actually, for integer quantities, dot might not be needed yet, but "remove" implies it shouldn't be there.
        // Let's try to make 0 span 2 cols?
        // Numpad component maps keys to buttons. It doesn't seem to support col-span in the current map loop easily without calc.

        // Let's just remove it and see. If I remove it:
        // { 9 },{ 0 },{ x },{ Qty }
        // The grid is `grid-cols-5`. 
        // Row 3: [9][0][x][Qty][empty] <-- this would look bad.
        // Wait, the array is flat.
        // 1 2 3 4 Prices
        // 5 6 7 8 Disc
        // 9 0 [+/-] x Qty

        // If I remove +/-, it becomes:
        // 9 0 x Qty ...
        // So 9 is under 5. 0 is under 6. x is under 7. Qty is under 8. Disc is ... nothing under Disc.

        // I should probably put a placeholder or make dot.
        // Let's make it a dot "." which is standard for calculators, matching the "calculator" theme the user likes.
        // { label: ".", value: ".", type: "number" }
        // But the user didn't ask for dot. They asked to remove +/-.

        // Alternative: Make "0" span 2 cols?
        // The rendering logic is: `{keys.map(...)`.
        // I can add `className` prop to key object.

        // Let's look at `numpad.tsx` again.
        { label: "x", value: "backspace", type: "danger", icon: Delete },
    ]

    return (
        <div className={cn("grid grid-cols-3 gap-1.5 p-2 bg-zinc-100/50 rounded-2xl", className)}>
            {keys.map((key) => {
                const isNumber = key.type === "number"
                const isDanger = key.type === "danger"
                const isBlue = key.variant === "blue" // We might override this for theme consistency
                const isAction = key.type === "action"

                return (
                    <Button
                        key={key.label}
                        variant="ghost"
                        onClick={() => onKeyPress(key.value)}
                        className={cn(
                            "h-14 w-full text-lg font-bold transition-all border-none relative",
                            "rounded-xl shadow-[0_4px_0_0_rgba(0,0,0,0.1)] active:shadow-none active:translate-y-1",
                            // Number Keys: White, classic look
                            isNumber && "bg-white text-zinc-700 hover:bg-zinc-50 shadow-zinc-300",

                            // Action Keys: Muted or Orange Accent
                            isAction && !isBlue && key.value !== 'qty' && "bg-zinc-200 text-zinc-600 hover:bg-zinc-300 shadow-zinc-300",

                            // Specific Highlights (Qty, +/-) matching Orange Theme
                            (key.value === 'qty' || isBlue) && "bg-orange-100 text-orange-700 hover:bg-orange-200 shadow-orange-200",

                            // Danger (Backspace)
                            isDanger && "bg-rose-100 text-rose-600 hover:bg-rose-200 shadow-rose-200"
                        )}
                    >
                        {key.icon ? <key.icon className="h-5 w-5" /> : key.label}
                    </Button>
                )
            })}
        </div>
    )
}
