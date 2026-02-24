import { NextRequest, NextResponse } from "next/server"
import stripe from "@/lib/stripe"
import prisma from "@/lib/prisma"

export async function POST(req: NextRequest) {
  try {
    const { productId } = await req.json()

    const product = await prisma.product.findUnique({
      where: { id: productId, active: true },
    })
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            unit_amount: product.price,
            product_data: {
              name: product.name,
              description: product.description,
              ...(product.imageUrl ? { images: [product.imageUrl] } : {}),
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        productId: product.id,
      },
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/cancel`,
    })

    return NextResponse.json({ url: session.url })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
