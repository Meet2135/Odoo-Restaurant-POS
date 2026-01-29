
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Check if category in use?
    // User requested "integrate the delete category".
    // Usually we shouldn't delete if products exist, or cascade.
    // Schema doesn't specify cascade on Category->Product.
    // Let's try to delete, if foreign key constraint fails, Prisma will throw, and we return error.

    await prisma.category.delete({
        where: { id }
    });

    return NextResponse.json({ message: "Category deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting category:", error);
    if (error.code === 'P2003') { // Foreign key constraint validation
        return NextResponse.json({ error: "Cannot delete category because it contains products." }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to delete category" }, { status: 500 });
  }
}
