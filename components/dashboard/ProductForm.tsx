"use client"

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "./Navbar";

export interface Variant {
    id: number | string;
    attribute: string;
    value: string;
    unit: string;
    extraPrice: string;
}

interface ProductFormProps {
    initialData?: {
        name?: string;
        id?: string;
        price?: number;
        cost?: number;
        description?: string;
        variants?: Variant[];
    };
    isEditMode?: boolean;
}

export function ProductForm({ initialData, isEditMode = false }: ProductFormProps) {
    const [variants, setVariants] = useState<Variant[]>(initialData?.variants || [
        { id: 1, attribute: "Pack", value: "6", unit: "units", extraPrice: "20" },
        { id: 2, attribute: "Pack", value: "12", unit: "units", extraPrice: "0" },
    ]);

    const [categories, setCategories] = useState<{ id: string, name: string }[]>([]);
    const [isLoadingCategories, setIsLoadingCategories] = useState(true);

    // Fetch categories on mount
    // Form States
    const [name, setName] = useState(initialData?.name || "");
    const [price, setPrice] = useState(initialData?.price || "");
    const [cost, setCost] = useState(initialData?.cost || "");
    const [description, setDescription] = useState(initialData?.description || "");
    const [categoryId, setCategoryId] = useState("");
    const [productType, setProductType] = useState("consumable");
    const [taxRate, setTaxRate] = useState("5");
    const [unit, setUnit] = useState("units");
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setIsLoadingCategories(true);
        fetch("/api/dashboard/categories")
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setCategories(data);
                    // Select first category by default if available
                    if (data.length > 0 && !categoryId) {
                        setCategoryId(data[0].id);
                    }
                }
            })
            .catch(err => console.error(err))
            .finally(() => setIsLoadingCategories(false));
    }, []);

    const handleSave = async () => {
        if (!name || !price || !categoryId) {
            toast.error("Please fill in Name, Price and Category");
            return;
        }

        setIsSaving(true);
        try {
            const payload = {
                name,
                description,
                price,
                cost,
                categoryId,
                unit,
                taxRate, // Assuming backend handles string parsing or we parse here
                variants
            };

            const url = isEditMode && initialData?.id 
                ? `/api/dashboard/products/${initialData.id}` 
                : "/api/dashboard/products";
            
            const method = isEditMode && initialData?.id ? "PUT" : "POST";

            const res = await fetch(url, {
                method: method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error("Failed to save product");
            
            toast.success("Product saved successfully");
            // Optionally redirect or reset
            if (!isEditMode) {
                 setName("");
                 setPrice("");
                 setVariants([]);
                 // Keep category selected
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to save product");
        } finally {
            setIsSaving(false);
        }
    };

    if (!isLoadingCategories && categories.length === 0) {
        return (
            <div className="flex flex-col min-h-full bg-zinc-50/50">
                <Navbar />
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-zinc-500">
                     <div className="bg-white p-8 rounded-lg shadow-sm border border-zinc-200 max-w-md">
                        <h2 className="text-xl font-bold text-zinc-900 mb-2">No Categories Found</h2>
                        <p className="mb-6">You must create at least one product category before you can create a product.</p>
                        <Link href="/dashboard/products/categories">
                            <Button className="bg-primary text-primary-foreground">Create Category</Button>
                        </Link>
                     </div>
                </div>
            </div>
        )
    }

    const addVariant = () => {
        setVariants([
            ...variants,
            { id: Date.now(), attribute: "", value: "", unit: "units", extraPrice: "0" }
        ]);
    };

    const removeVariant = (id: number | string) => {
        setVariants(variants.filter(v => v.id !== id));
    };

    const updateVariant = (id: number | string, field: keyof Variant, value: string) => {
        setVariants(variants.map(v => v.id === id ? { ...v, [field]: value } : v));
    };

    return (
        <div className="flex flex-col min-h-full bg-zinc-50/50">
            <Navbar />

            <div className="flex-1 p-6 md:p-8 max-w-5xl mx-auto w-full">
                <div className="bg-white border rounded-lg shadow-sm">
                    {/* Header - Moved inside to join with content */}
                    <div className="flex flex-col gap-4 bg-zinc-100/50 px-6 py-4 border-b sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            
                            <div className="flex items-center gap-3">
                                <h1 className="text-xl font-bold font-serif text-zinc-900">Product</h1>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" className="bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50">Discard</Button>
                            <Button 
                                className="bg-orange-500 hover:bg-orange-600 text-white shadow-sm"
                                onClick={handleSave}
                                disabled={isSaving}
                            >
                                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save
                            </Button>
                        </div>
                    </div>

                    <div className="p-8 pb-0">
                        <div className="mb-8">
                            <Label htmlFor="product-name" className="text-zinc-500 text-xs font-semibold uppercase tracking-wide mb-2 block">Product Name</Label>
                            <Input
                                id="product-name"
                                placeholder="e.g. Cheeseburger"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="text-2xl md:text-3xl font-serif border-x-0 border-t-0 border-b-2 rounded-none px-0 focus-visible:ring-0 focus-visible:border-orange-500 shadow-none h-auto py-2 placeholder:text-zinc-300"
                            />
                        </div>
                    </div>

                    <Tabs defaultValue="general" className="w-full">
                        <div className="px-8 border-b">
                            <TabsList className="h-auto p-0 bg-transparent gap-6">
                                <TabsTrigger
                                    value="general"
                                    className="rounded-none border-b-2 border-transparent px-0 py-3 data-[state=active]:border-orange-500 data-[state=active]:text-orange-600 data-[state=active]:shadow-none bg-transparent font-medium"
                                >
                                    General Information
                                </TabsTrigger>
                                <TabsTrigger
                                    value="variants"
                                    className="rounded-none border-b-2 border-transparent px-0 py-3 data-[state=active]:border-orange-500 data-[state=active]:text-orange-600 data-[state=active]:shadow-none bg-transparent font-medium"
                                >
                                    Variants
                                </TabsTrigger>
                            </TabsList>
                        </div>

                        <TabsContent value="general" className="p-8 pt-6 animate-in fade-in-50">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                                {/* Left Column */}
                                <div className="space-y-6">
                                    <div className="grid gap-2">
                                        <Label className="text-zinc-500">Product Type</Label>
                                        <Select value={productType} onValueChange={setProductType}>
                                            <SelectTrigger className="border-x-0 border-t-0 border-b rounded-none px-0 shadow-none focus:ring-0 focus:border-orange-500 h-9">
                                                <SelectValue placeholder="Select type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="consumable">Consumable</SelectItem>
                                                <SelectItem value="service">Service</SelectItem>
                                                <SelectItem value="storable">Storable Product</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="grid gap-2">
                                        <Label className="text-zinc-500">Category</Label>
                                        <Select value={categoryId} onValueChange={setCategoryId}>
                                            <SelectTrigger className="border-x-0 border-t-0 border-b rounded-none px-0 shadow-none focus:ring-0 focus:border-orange-500 h-9 bg-orange-50/50 text-orange-900 border-b-orange-200">
                                                <SelectValue placeholder="Select category" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {categories.map(cat => (
                                                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="grid gap-2">
                                        <Label className="text-zinc-500">Description</Label>
                                        <Textarea
                                            placeholder="e.g. Burger with cheese"
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            className="resize-none min-h-[100px] border-zinc-200"
                                        />
                                    </div>
                                </div>

                                {/* Right Column */}
                                <div className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4 items-end">
                                        <div className="grid gap-2">
                                            <Label className="text-zinc-500">Sales Price</Label>
                                            <Input
                                                type="number"
                                                value={price}
                                                onChange={(e) => setPrice(e.target.value)}
                                                className="border-x-0 border-t-0 border-b rounded-none px-0 shadow-none focus-visible:ring-0 focus-visible:border-orange-500"
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label className="text-zinc-500">Unit</Label>
                                            <Select value={unit} onValueChange={setUnit}>
                                                <SelectTrigger className="border-x-0 border-t-0 border-b rounded-none px-0 shadow-none focus:ring-0 focus:border-orange-500 h-9 text-xs">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="units">Units</SelectItem>
                                                    <SelectItem value="kg">kg</SelectItem>
                                                    <SelectItem value="liter">Liter</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="grid gap-2">
                                        <Label className="text-zinc-500">Customer Taxes</Label>
                                        <Select value={taxRate} onValueChange={setTaxRate}>
                                            <SelectTrigger className="border-x-0 border-t-0 border-b rounded-none px-0 shadow-none focus:ring-0 focus:border-orange-500 h-9">
                                                <SelectValue placeholder="Select Tax" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="0">0%</SelectItem>
                                                <SelectItem value="5">5%</SelectItem>
                                                <SelectItem value="18">18%</SelectItem>
                                                <SelectItem value="28">28%</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label className="text-zinc-500">Cost</Label>
                                        <div className="flex items-center">
                                            <span className="text-zinc-400 mr-2">$</span>
                                            <Input
                                                type="number"
                                                value={cost}
                                                onChange={(e) => setCost(e.target.value)}
                                                className="border-x-0 border-t-0 border-b rounded-none px-0 shadow-none focus-visible:ring-0 focus-visible:border-orange-500"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="variants" className="p-0 animate-in fade-in-50">
                            <div className="w-full">
                                {/* Table Header */}
                                <div className="grid grid-cols-[2fr_1fr_1fr_1fr_40px] gap-4 px-8 py-3 bg-zinc-100/50 border-b text-sm font-semibold text-zinc-900">
                                    <div>Attributes</div>
                                    <div>Value</div>
                                    <div>Unit</div>
                                    <div>Extra Prices</div>
                                    <div></div>
                                </div>

                                {/* Table Body */}
                                <div className="px-8 py-4 space-y-2">
                                    {variants.map((variant) => (
                                        <div key={variant.id} className="grid grid-cols-[2fr_1fr_1fr_1fr_40px] gap-4 items-center group">
                                            <Input
                                                value={variant.attribute}
                                                onChange={(e) => updateVariant(variant.id, 'attribute', e.target.value)}
                                                className="border-x-0 border-t-0 border-b-2 border-zinc-200 rounded-none px-0 shadow-none focus-visible:border-zinc-800 focus-visible:ring-0 h-8 font-medium"
                                                placeholder="Attribute"
                                            />
                                            <Input
                                                value={variant.value}
                                                onChange={(e) => updateVariant(variant.id, 'value', e.target.value)}
                                                className="border-x-0 border-t-0 border-b-2 border-zinc-200 rounded-none px-0 shadow-none focus-visible:border-zinc-800 focus-visible:ring-0 h-8 text-center"
                                                placeholder="Value"
                                            />
                                            <Select
                                                value={variant.unit}
                                                onValueChange={(val) => updateVariant(variant.id, 'unit', val)}
                                            >
                                                <SelectTrigger className="border-x-0 border-t-0 border-b-2 border-zinc-200 rounded-none px-0 shadow-none focus:ring-0 focus:border-zinc-800 h-8">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="units">Unit</SelectItem>
                                                    <SelectItem value="kg">K.G</SelectItem>
                                                    <SelectItem value="liter">Liter</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <div className="relative">
                                                <span className="absolute left-0 top-1.5 text-zinc-500 text-sm">$</span>
                                                <Input
                                                    value={variant.extraPrice}
                                                    onChange={(e) => updateVariant(variant.id, 'extraPrice', e.target.value)}
                                                    className="border-x-0 border-t-0 border-b-2 border-zinc-200 rounded-none pl-4 shadow-none focus-visible:border-zinc-800 focus-visible:ring-0 h-8"
                                                    placeholder="0.00"
                                                />
                                            </div>

                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => removeVariant(variant.id)}
                                                className="h-8 w-8 text-zinc-400 hover:text-red-500 hover:bg-transparent"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}

                                    <Button
                                        variant="ghost"
                                        onClick={addVariant}
                                        className="h-8 px-0 text-orange-600 hover:text-orange-700 hover:bg-transparent -ml-2 font-medium"
                                    >
                                        <Plus className="h-4 w-4 mr-1" />
                                        New
                                    </Button>
                                </div>
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    );
}
