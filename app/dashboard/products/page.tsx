"use client"

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Search, Archive, Trash, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Navbar } from "@/components/dashboard/Navbar";

import { useEffect } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface Product {
    id: string; // UUID
    name: string;
    price: number;
    taxRate: number;
    unit: string;
    category: {
        name: string;
        color: string | null;
    };
}

export default function ProductsPage() {
    const router = useRouter();
    const [products, setProducts] = useState<Product[]>([]);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchProducts = () => {
        setIsLoading(true);
        fetch("/api/dashboard/products")
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setProducts(data);
                }
            })
            .catch(err => console.error(err))
            .finally(() => setIsLoading(false));
    }

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedIds(products.map(p => p.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (checked: boolean, id: string) => {
        if (checked) {
            setSelectedIds([...selectedIds, id]);
        } else {
            setSelectedIds(selectedIds.filter(selectedId => selectedId !== id));
        }
    };

    const handleDelete = async () => {
        if (!confirm(`Delete ${selectedIds.length} products?`)) return;

        try {
            // Delete all selected
            await Promise.all(selectedIds.map(id => 
                fetch(`/api/dashboard/products/${id}`, { method: "DELETE" })
            ));
            
            toast.success("Products deleted");
            fetchProducts();
            setSelectedIds([]);
        } catch (error) {
            console.error(error);
            toast.error("Failed to delete products");
        }
    };

    const handleArchive = () => {
         toast.info("Archive functionality not implemented yet");
    };

    const handleRowClick = (id: string) => {
        router.push(`/dashboard/products/${id}`); // Note: Edit page not fully implemented yet, but routing exists
    };

    return (
        <div className="flex flex-col h-full bg-zinc-50/50">
            <Navbar />

            {/* Content */}
            <div className="flex-1 p-6 md:p-8 max-w-6xl mx-auto w-full">
                <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
                    {/* Header - Moved inside to join with table */}
                    <div className="flex items-center justify-between bg-zinc-100/50 px-6 py-4 border-b">
                        <h1 className="text-3xl font-bold font-serif text-zinc-900">Products</h1>

                        <div className="flex items-center gap-4">
                            {/* Action Dropdown - Only visible when selections exist */}
                            {selectedIds.length > 0 && (
                                <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2">
                                    <span className="text-sm font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded">
                                        {selectedIds.length} Selected
                                    </span>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="outline" className="h-9 gap-1 bg-white border-zinc-200">
                                                Action
                                                <ChevronDown className="h-3 w-3" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="start">
                                            <DropdownMenuItem onClick={handleArchive} className="cursor-pointer gap-2">
                                                <Archive className="h-4 w-4" />
                                                Archived
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={handleDelete} className="cursor-pointer gap-2 text-red-600 focus:text-red-700">
                                                <Trash className="h-4 w-4" />
                                                Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            )}

                            <div className="relative w-[300px]">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="search"
                                    placeholder="Search bar"
                                    className="w-full bg-white pl-9 rounded-md border-zinc-200"
                                />
                            </div>

                            <Link href="/dashboard/products/new">
                                <Button className="bg-orange-500 hover:bg-orange-600 text-white shadow-sm gap-2">
                                    <Plus className="h-4 w-4" />
                                    New
                                </Button>
                            </Link>
                        </div>
                    </div>

                    <Table>
                        <TableHeader className="bg-white">
                            <TableRow>
                                <TableHead className="w-[50px]">
                                    <Checkbox
                                        checked={selectedIds.length === products.length && products.length > 0}
                                        onCheckedChange={handleSelectAll}
                                    />
                                </TableHead>
                                <TableHead className="font-semibold text-zinc-900">Product</TableHead>
                                <TableHead className="font-semibold text-zinc-900">Sale Prices</TableHead>
                                <TableHead className="font-semibold text-zinc-900">Tax</TableHead>
                                <TableHead className="font-semibold text-zinc-900">UOM</TableHead>
                                <TableHead className="font-semibold text-zinc-900">Category</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-zinc-400" />
                                    </TableCell>
                                </TableRow>
                            ) : products.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                        No products found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                products.map((product) => (
                                    <TableRow
                                        key={product.id}
                                        className="group cursor-pointer hover:bg-zinc-50"
                                        onClick={() => handleRowClick(product.id)}
                                    >
                                        <TableCell>
                                            <Checkbox
                                                checked={selectedIds.includes(product.id)}
                                                onCheckedChange={(checked) => handleSelectOne(checked as boolean, product.id)}
                                                onClick={(e) => e.stopPropagation()} // Prevent row click
                                            />
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-2">
                                                <span>{product.name}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-serif text-lg">${product.price}</TableCell>
                                        <TableCell className="font-bold">{product.taxRate}%</TableCell>
                                        <TableCell>{product.unit}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className={`border-none rounded-md px-3 py-1 font-normal ${product.category?.color || "bg-gray-200"}`}>
                                                {product.category?.name || "Uncategorized"}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
}
