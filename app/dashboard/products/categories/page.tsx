"use client"

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GripVertical, Trash2, Plus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Navbar } from "@/components/dashboard/Navbar";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface Category {
    id: string; // Changed to string (UUID)
    name: string;
    color: string | null;
}

const colors = [
    "bg-white",
    "bg-red-200",
    "bg-blue-200",
    "bg-green-200",
    "bg-yellow-200",
    "bg-purple-200",
    "bg-orange-200",
    "bg-pink-200",
    "bg-teal-200",
    "bg-indigo-200",
];

export default function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // Add Category Logic
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState("");
    const [newCategoryColor, setNewCategoryColor] = useState("bg-white");
    const [isCreating, setIsCreating] = useState(false);

    const fetchCategories = () => {
        setIsLoading(true);
        fetch("/api/dashboard/categories")
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setCategories(data);
                }
            })
            .catch(err => console.error(err))
            .finally(() => setIsLoading(false));
    }

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleCreateCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCategoryName.trim()) return;

        setIsCreating(true);
        try {
            const res = await fetch("/api/dashboard/categories", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: newCategoryName, color: newCategoryColor })
            });
            
            if (!res.ok) throw new Error("Failed to create");

            toast.success("Category created successfully");
            setNewCategoryName("");
            setNewCategoryColor("bg-white");
            setIsAddOpen(false);
            fetchCategories(); // Refresh list
        } catch (error) {
            toast.error("Failed to create category");
        } finally {
            setIsCreating(false);
        }
    };

    const deleteCategory = async (id: string) => {
        if (!confirm("Are you sure you want to delete this category?")) return;

        // Optimistic UI update
        const originalCategories = [...categories];
        setCategories(categories.filter(c => c.id !== id));

        try {
            const res = await fetch(`/api/dashboard/categories/${id}`, {
                 method: "DELETE"
            });
            
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || "Failed to delete");
            }
            toast.success("Category deleted");
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || "Failed to delete category");
            // Revert on error
            setCategories(originalCategories);
        }
    };

    return (
        <div className="flex flex-col h-full bg-zinc-50/50">
            <Navbar />

            {/* Content */}
            <div className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full">
                <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between bg-zinc-100/50 px-6 py-4 border-b">
                        <h1 className="text-3xl font-bold font-serif text-zinc-900">Category</h1>

                        <div>
                            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                                <DialogTrigger asChild>
                                    <Button className="bg-orange-500 hover:bg-orange-600 text-white shadow-none">
                                        <Plus className="mr-2 h-4 w-4" />
                                        New
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[425px]">
                                    <form onSubmit={handleCreateCategory}>
                                        <DialogHeader>
                                            <DialogTitle>Add Category</DialogTitle>
                                            <DialogDescription>
                                                Create a new product category.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-4 py-4">
                                            <div className="grid grid-cols-4 items-center gap-4">
                                                <Label htmlFor="name" className="text-right">
                                                    Name
                                                </Label>
                                                <Input
                                                    id="name"
                                                    value={newCategoryName}
                                                    onChange={(e) => setNewCategoryName(e.target.value)}
                                                    className="col-span-3"
                                                    required
                                                />
                                            </div>
                                            <div className="grid grid-cols-4 items-center gap-4">
                                                <Label className="text-right">Color</Label>
                                                <div className="col-span-3 flex flex-wrap gap-2">
                                                    {colors.map((color) => (
                                                        <button
                                                            key={color}
                                                            type="button"
                                                            className={cn(
                                                                "h-6 w-6 rounded-full border border-zinc-200 hover:scale-110 transition-transform",
                                                                color,
                                                                newCategoryColor === color && "ring-2 ring-offset-2 ring-blue-500 scale-110"
                                                            )}
                                                            onClick={() => setNewCategoryColor(color)}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                                            <Button type="submit" disabled={isCreating}>
                                                {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                Create
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </div>

                    {/* Table Header */}
                    <div className="grid grid-cols-[40px_1fr_150px_40px] gap-4 px-6 py-3 bg-zinc-100/50 border-b text-sm font-semibold text-zinc-900 items-center">
                        <div></div>
                        <div>Product Category</div>
                        <div>Color</div>
                        <div></div>
                    </div>

                    {/* Table Body */}
                    <div className="divide-y relative min-h-[100px]">
                        {isLoading ? (
                            <div className="absolute inset-0 flex items-center justify-center bg-white/50">
                                <Loader2 className="h-6 w-6 animate-spin text-zinc-400" />
                            </div>
                        ) : (
                            categories.map((category) => (
                                <div key={category.id} className="grid grid-cols-[40px_1fr_150px_40px] gap-4 px-6 py-3 items-center group hover:bg-zinc-50 transition-colors">
                                    <div className="cursor-move text-zinc-400 hover:text-zinc-600">
                                        <GripVertical className="h-5 w-5" />
                                    </div>
                                    <div className="text-lg font-medium text-zinc-900">
                                        {category.name}
                                    </div>
                                    <div className="flex items-center">
                                        <div
                                            className={cn(
                                                "h-6 w-6 rounded-full border border-zinc-200 shadow-sm",
                                                category.color || "bg-white"
                                            )}
                                        />
                                    </div>
                                    <div>
                                        <button
                                            onClick={() => deleteCategory(category.id)}
                                            className="text-zinc-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                        {!isLoading && categories.length === 0 && (
                             <div className="p-8 text-center text-muted-foreground">
                                No categories found. Please create one.
                            </div>
                        )}
                    </div>

                    <div className="p-4 border-t bg-zinc-50/30">
                        <Button variant="ghost" className="text-zinc-500 hover:text-zinc-900" onClick={() => setIsAddOpen(true)}>
                            <Plus className="h-4 w-4 mr-2" />
                            Add a line
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
