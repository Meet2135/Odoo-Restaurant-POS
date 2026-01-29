
"use client"

import { Card, CardContent } from "@/components/ui/card"
import { cn, formatCurrency } from "@/lib/utils"

export interface Product {
    id: string;
    name: string;
    price: number;
    categoryId: string;
    category?: {
        color: string | null;
    }
}

interface ProductGridProps {
    products: Product[];
    category: string;
    onAddToCart: (product: Product) => void;
}

export function ProductGrid({ products, category, onAddToCart }: ProductGridProps) {
    // Parent handles filtering now (by category or search)
    const displayProducts = products;

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {displayProducts.map((product) => (
                <Card
                    key={product.id}
                    className="cursor-pointer hover:shadow-lg transition-all duration-200 active:scale-95 border-0 shadow-sm overflow-hidden flex flex-col h-40 group"
                    onClick={() => onAddToCart(product)}
                >
                    <div className={cn("flex-1 transition-colors", product.category?.color || "bg-muted/20", "opacity-30 group-hover:opacity-50")} />
                    <div className={cn("p-3 bg-white border-b-4 flex justify-between items-center font-medium border-zinc-100")}>
                        <span className="truncate mr-2 text-sm md:text-base text-foreground/90">{product.name}</span>
                        <span className="font-bold text-foreground">{formatCurrency(product.price)}</span>
                    </div>
                </Card>
            ))}
        </div>
    );
}
