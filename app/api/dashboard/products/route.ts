
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
        attributes: {
            include: {
                values: true
            }
        }
      },
      orderBy: { name: 'asc' }
    });
    return NextResponse.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
        name, 
        description, 
        price, 
        unit, 
        taxRate, 
        cost, 
        categoryId, 
        variants 
    } = body;

    // Basic Validation
    if (!name || !price || !categoryId) {
        return NextResponse.json({ error: "Name, Price, and Category are required" }, { status: 400 });
    }

    // Transactional Create
    const newProduct = await prisma.$transaction(async (tx) => {
        // 1. Create Product
        const product = await tx.product.create({
            data: {
                name,
                description,
                price: parseFloat(price),
                unit: unit || 'units',
                taxRate: parseFloat(taxRate) || 0,
                categoryId,
                // cost is not in schema yet, verified in step 78. If user wants cost, must add to schema.
                // Assuming cost is not in schema based on previous read. 
                // Wait, checked step 78 view_file output. Product model:
                // id, name, description, price, unit, taxRate, isKitchenItem, categoryId.
                // No cost field. Ignoring cost for now.
            }
        });

        // 2. Create Variants (Attributes & Values)
        if (variants && Array.isArray(variants)) {
            // Group by Attribute Name (e.g. "Size" -> ["Small", "Large"])
            // UI sends flat list: { attribute: "Pack", value: "6", ... }
            
            // We need to map this carefully. The schema has ProductAttribute -> AttributeValue.
            // A product attribute is like "Size". Values are "Small", "Large".
            
            // Group variants by attribute name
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

    return NextResponse.json(newProduct, { status: 201 });

  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
