import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import stripe from "@/lib/stripe"
import prisma from "@/lib/prisma"
import { sendDeliveryEmail } from "@/lib/email"

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get("stripe-signature")

  if (!sig) {
    return NextResponse.json({ error: "Missing stripe-signature" }, { status: 400 })
  }

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error"
    console.error("Webhook signature verification failed:", msg)
    return NextResponse.json({ error: `Webhook Error: ${msg}` }, { status: 400 })
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session

    // Idempotency check
    const existing = await prisma.order.findUnique({
      where: { stripeSessionId: session.id },
    })
    if (existing?.status === "paid" || existing?.status === "delivered") {
      return NextResponse.json({ received: true })
    }

    const productId = session.metadata?.productId
    if (!productId) {
      console.error("Missing productId in session metadata:", session.id)
      return NextResponse.json({ received: true })
    }

    const product = await prisma.product.findUnique({ where: { id: productId } })
    if (!product) {
      console.error("Product not found for session:", session.id)
      return NextResponse.json({ received: true })
    }

    const customerEmail = session.customer_details?.email
    if (!customerEmail) {
      console.error("Missing customer email for session:", session.id)
      return NextResponse.json({ received: true })
    }

    const order = await prisma.order.upsert({
      where: { stripeSessionId: session.id },
      create: {
        stripeSessionId: session.id,
        stripePaymentIntent: session.payment_intent as string | null,
        customerEmail,
        customerName: session.customer_details?.name ?? null,
        status: "paid",
        totalAmount: session.amount_total ?? product.price,
        currency: session.currency ?? "usd",
        items: {
          create: [
            {
              productId: product.id,
              productName: product.name,
              price: product.price,
              quantity: 1,
            },
          ],
        },
      },
      update: {
        status: "paid",
        stripePaymentIntent: session.payment_intent as string | null,
        customerEmail,
      },
    })

    try {
      await sendDeliveryEmail({
        to: order.customerEmail,
        customerName: order.customerName ?? "顾客",
        productName: product.name,
        deliveryContent: product.deliveryContent,
        orderId: order.id,
      })

      await prisma.order.update({
        where: { id: order.id },
        data: { status: "delivered", emailSentAt: new Date() },
      })
    } catch (emailErr) {
      console.error("Email delivery failed for order:", order.id, emailErr)
      // Keep status as "paid" — admin can see emailSentAt === null and resend manually
    }
  }

  return NextResponse.json({ received: true })
}
