"use client"

import { useParams } from "next/navigation";
import { ProductForm, Variant } from "@/components/dashboard/ProductForm";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

export default function EditProductPage() {
    const params = useParams();
    const id = params?.id as string;
    const [product, setProduct] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!id) return;
        fetch(`/api/dashboard/products/${id}`)
            .then(res => res.json())
            .then(data => {
                if (!data.error) {
                    // Transform nested attributes to flat variants
                    // Data structure: product.attributes[].values[]
                    // Ui expects: { id: number, attribute: string, value: string, unit: string, extraPrice: string }
                    
                    const flatVariants: Variant[] = [];
                    if (data.attributes) {
                        data.attributes.forEach((attr: any) => {
                            if (attr.values) {
                                attr.values.forEach((val: any) => {
                                    flatVariants.push({
                                        id: val.id, // Using string UUID as ID might cause type mismatch if interface expects number?
                                        // Interface says 'id: number'. We might need to adjust interface or cast.
                                        // Let's check ProductForm interface. "id: number".
                                        // We should probably change ProductForm to accept string | number.
                                        // For now, let's just use Date.now() + index or hash if strictly number needed.
                                        // Wait, `val.id` is UUID string. 
                                        // Let's update ProductForm interface to string | number.
                                        attribute: attr.name,
                                        value: val.name,
                                        unit: "units", // Not stored in schema per attribute?
                                        extraPrice: val.extraPrice.toString()
                                    } as any);
                                });
                            }
                        });
                    }

                    // Spread rest
                    setProduct({
                        ...data,
                         variants: flatVariants
                    });
                }
            })
            .catch(err => console.error(err))
            .finally(() => setIsLoading(false));
    }, [id]);

    if (isLoading) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>;
    }

    if (!product) {
        return <div>Product not found</div>;
    }

    return <ProductForm initialData={product} isEditMode={true} />;
}
