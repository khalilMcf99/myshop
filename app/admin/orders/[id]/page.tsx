import prisma from "@/lib/prisma"
import { formatPrice } from "@/lib/utils"
import { notFound } from "next/navigation"
import Link from "next/link"
import OrderStatusBadge from "@/components/OrderStatusBadge"
import ResendEmailButton from "./ResendEmailButton"

export const dynamic = "force-dynamic"

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: true } } },
  })
  if (!order) notFound()

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/orders" className="text-blue-600 hover:underline text-sm">← 订单列表</Link>
        <h1 className="text-2xl font-bold text-gray-900">订单详情</h1>
      </div>

      <div className="bg-white rounded-xl border p-6 space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">客户邮箱</p>
            <p className="font-medium text-gray-900">{order.customerEmail}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">客户姓名</p>
            <p className="font-medium text-gray-900">{order.customerName ?? "—"}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">订单状态</p>
            <OrderStatusBadge status={order.status} />
          </div>
          <div>
            <p className="text-sm text-gray-500">支付金额</p>
            <p className="font-medium text-gray-900">{formatPrice(order.totalAmount)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">下单时间</p>
            <p className="font-medium text-gray-900">
              {new Date(order.createdAt).toLocaleString("zh-CN")}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">发货时间</p>
            <p className="font-medium text-gray-900">
              {order.emailSentAt
                ? new Date(order.emailSentAt).toLocaleString("zh-CN")
                : "未发货"}
            </p>
          </div>
        </div>

        <div>
          <p className="text-sm text-gray-500 mb-2">Stripe Session ID</p>
          <p className="font-mono text-xs text-gray-600 break-all">{order.stripeSessionId}</p>
        </div>

        <div>
          <h2 className="font-semibold text-gray-900 mb-3">购买商品</h2>
          {order.items.map((item) => (
            <div key={item.id} className="border rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <span className="font-medium">{item.productName}</span>
                <span className="text-gray-600">{formatPrice(item.price)}</span>
              </div>
              {item.product && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">发货内容</p>
                  <pre className="bg-gray-50 rounded p-3 text-sm whitespace-pre-wrap break-all">
                    {item.product.deliveryContent}
                  </pre>
                </div>
              )}
            </div>
          ))}
        </div>

        {(!order.emailSentAt || order.status !== "delivered") && (
          <ResendEmailButton orderId={order.id} />
        )}
      </div>
    </div>
  )
}
