import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { sendDeliveryEmail } from "@/lib/email"
import { NextRequest, NextResponse } from "next/server"

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: true } } },
  })
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(order)
}

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: true } } },
  })
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const firstItem = order.items[0]
  if (!firstItem?.product) {
    return NextResponse.json({ error: "No product found for this order" }, { status: 400 })
  }

  try {
    await sendDeliveryEmail({
      to: order.customerEmail,
      customerName: order.customerName ?? "顾客",
      productName: firstItem.product.name,
      deliveryContent: firstItem.product.deliveryContent,
      orderId: order.id,
    })
    await prisma.order.update({
      where: { id: order.id },
      data: { status: "delivered", emailSentAt: new Date() },
    })
    return NextResponse.json({ success: true })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
