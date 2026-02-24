import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

interface DeliveryEmailParams {
  to: string
  customerName: string
  productName: string
  deliveryContent: string
  orderId: string
}

export async function sendDeliveryEmail(params: DeliveryEmailParams) {
  await resend.emails.send({
    from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM_ADDRESS}>`,
    to: params.to,
    subject: `您的订单已就绪：${params.productName}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px">
        <h1 style="color:#111">感谢您的购买！</h1>
        <p>您好 ${params.customerName}，</p>
        <p>您购买的 <strong>${params.productName}</strong> 已准备好。</p>
        <hr style="border:none;border-top:1px solid #eee;margin:24px 0"/>
        <h2 style="color:#111">您的商品内容</h2>
        <pre style="background:#f4f4f4;padding:16px;border-radius:8px;white-space:pre-wrap;word-break:break-all">${params.deliveryContent}</pre>
        <hr style="border:none;border-top:1px solid #eee;margin:24px 0"/>
        <p style="color:#888;font-size:12px">订单号：${params.orderId}</p>
      </div>
    `,
  })
}
