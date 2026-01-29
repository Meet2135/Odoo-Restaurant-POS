
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const product = await prisma.product.findUnique({
        where: { id },
        include: {
            category: true,
            attributes: {
                include: {
                    values: true
                }
            }
        }
    });

    if (!product) {
         return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, description, price, unit, taxRate, categoryId, variants } = body;

    // Transactional Update
    const updatedProduct = await prisma.$transaction(async (tx) => {
        // 1. Update Product Basics
        const product = await tx.product.update({
            where: { id },
            data: {
                name,
                description,
                price: parseFloat(price),
                unit,
                taxRate: parseFloat(taxRate) || 0,
                categoryId
            }
        });

        // 2. Update Variants
        // Strategy: Wipe and Recreate (Simplest for prototype)
        // Caution: This loses links to existing orders if not using snapshots.
        // Assuming OrderItem snapshot handles history.
        
        // Delete existing attributes (Cascades to values)
        // First find them to be safe
        const existingAttrs = await tx.productAttribute.findMany({
            where: { productId: id }
        });
        
        // Delete them
        if (existingAttrs.length > 0) {
            await tx.productAttribute.deleteMany({
                where: { id: { in: existingAttrs.map(a => a.id) } }
            });
        }

        // Re-create Variants
        if (variants && Array.isArray(variants)) {
            const attributeMap = new Map<string, any[]>();
            for (const v of variants) {
                if (!v.attribute || !v.value) continue;
                if (!attributeMap.has(v.attribute)) {
                    attributeMap.set(v.attribute, []);
                }
                attributeMap.get(v.attribute)?.push(v);
            }

            for (const [attrName, values] of attributeMap.entries()) {
                const createdAttr = await tx.productAttribute.create({
                    data: {
                        name: attrName,
                        productId: product.id
                    }
                });

                await tx.attributeValue.createMany({
                    data: values.map((v: any) => ({
                        name: v.value,
                        extraPrice: parseFloat(v.extraPrice) || 0,
                        attributeId: createdAttr.id
                    }))
                });
            }
        }

        return product;
    });

    return NextResponse.json(updatedProduct);
  } catch (error) {
    console.error("Error updating product:", error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Check if product exists
    const product = await prisma.product.findUnique({
        where: { id }
    });

    if (!product) {
         return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Delete (Cascade handles variants)
    await prisma.product.delete({
        where: { id }
    });

    return NextResponse.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
