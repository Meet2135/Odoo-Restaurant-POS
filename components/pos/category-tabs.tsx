
"use client"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export interface Category {
    id: string
    name: string
    color: string | null
}

interface CategoryTabsProps {
    categories: Category[]
    activeCategory: string
    onCategoryChange: (id: string) => void
}

export function CategoryTabs({ categories, activeCategory, onCategoryChange }: CategoryTabsProps) {
    return (
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map((category) => (
                <button
                    key={category.id}
                    onClick={() => onCategoryChange(category.id)}
                    className={cn(
                        "px-6 py-3 rounded-md text-lg font-medium transition-all duration-200 min-w-[120px]",
                        "border-b-4",
                        activeCategory === category.id
                            ? cn(category.color || "bg-gray-100", "border-primary", "shadow-sm scale-105")
                            : "bg-muted/40 border-transparent hover:bg-muted text-muted-foreground hover:scale-102"
                    )}
                >
                    {category.name}
                </button>
            ))}
        </div>
    )
}
