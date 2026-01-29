import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FilterSidebarProps {
    products: string[];
    categories: string[];
    activeProductFilter: string | null;
    activeCategoryFilter: string | null;
    onProductFilterChange: (product: string | null) => void;
    onCategoryFilterChange: (category: string | null) => void;
    onClearFilters: () => void;
}

export function FilterSidebar({
    products,
    categories,
    activeProductFilter,
    activeCategoryFilter,
    onProductFilterChange,
    onCategoryFilterChange,
    onClearFilters,
}: FilterSidebarProps) {
    return (
        <div className="w-64 bg-white border-r h-full flex flex-col shrink-0">
            <div className="p-4 border-b flex items-center justify-between">
                <span className="font-semibold text-zinc-900">Filters</span>
                {(activeProductFilter || activeCategoryFilter) && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClearFilters}
                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 h-auto px-2 py-1 text-xs"
                    >
                        Clear Filter <X className="ml-1 h-3 w-3" />
                    </Button>
                )}
            </div>

            <div className="flex-1 overflow-y-auto">
                <div className="py-2">
                    <div className="px-4 py-2 bg-zinc-500 text-white font-semibold text-sm">Product</div>
                    <div className="flex flex-col">
                        {products.map((product) => (
                            <button
                                key={product}
                                onClick={() => onProductFilterChange(product === activeProductFilter ? null : product)}
                                className={cn(
                                    "px-4 py-2 text-left text-sm transition-colors",
                                    activeProductFilter === product
                                        ? "bg-blue-50 text-blue-700 font-medium"
                                        : "text-zinc-600 hover:bg-zinc-50"
                                )}
                            >
                                {product}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="py-2">
                    <div className="px-4 py-2 bg-zinc-500 text-white font-semibold text-sm">Category</div>
                    <div className="flex flex-col">
                        {categories.map((category) => (
                            <button
                                key={category}
                                onClick={() => onCategoryFilterChange(category === activeCategoryFilter ? null : category)}
                                className={cn(
                                    "px-4 py-2 text-left text-sm transition-colors",
                                    activeCategoryFilter === category
                                        ? "bg-blue-50 text-blue-700 font-medium"
                                        : "text-zinc-600 hover:bg-zinc-50"
                                )}
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
