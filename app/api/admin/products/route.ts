import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { slugify } from "@/lib/utils"
import { NextRequest, NextResponse } from "next/server"

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session) throw new Error("Unauthorized")
}

export async function GET() {
  try {
    await requireAdmin()
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
    })
    return NextResponse.json(products)
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin()
    const body = await req.json()
    const baseSlug = slugify(body.name)
    let slug = baseSlug
    let counter = 1
    while (await prisma.product.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`
    }
    const product = await prisma.product.create({
      data: {
        name: body.name,
        slug,
        description: body.description,
        price: Math.round(parseFloat(body.price) * 100),
        imageUrl: body.imageUrl || null,
        active: body.active ?? true,
        deliveryContent: body.deliveryContent,
      },
    })
    return NextResponse.json(product, { status: 201 })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error"
    if (msg === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
