import prisma from "@/lib/prisma"
import { formatPrice } from "@/lib/utils"
import Link from "next/link"
import OrderStatusBadge from "@/components/OrderStatusBadge"

export const dynamic = "force-dynamic"

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">订单管理</h1>

      {orders.length === 0 ? (
        <div className="bg-white rounded-xl border p-12 text-center">
          <p className="text-gray-500">还没有任何订单。</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">客户邮箱</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">商品</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">金额</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">状态</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">时间</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{order.customerEmail}</div>
                    {order.customerName && (
                      <div className="text-sm text-gray-500">{order.customerName}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {order.items.map((item) => item.productName).join(", ")}
                  </td>
                  <td className="px-6 py-4 text-gray-900">{formatPrice(order.totalAmount)}</td>
                  <td className="px-6 py-4">
                    <OrderStatusBadge status={order.status} />
                    {order.status === "paid" && !order.emailSentAt && (
                      <div className="text-xs text-orange-500 mt-1">邮件未发送</div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleString("zh-CN")}
                  </td>
                  <td className="px-6 py-4">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      详情
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
