const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: "待支付", className: "bg-yellow-100 text-yellow-700" },
  paid: { label: "已支付", className: "bg-blue-100 text-blue-700" },
  delivered: { label: "已发货", className: "bg-green-100 text-green-700" },
  failed: { label: "失败", className: "bg-red-100 text-red-700" },
}

export default function OrderStatusBadge({ status }: { status: string }) {
  const config = statusConfig[status] ?? { label: status, className: "bg-gray-100 text-gray-600" }
  return (
    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${config.className}`}>
      {config.label}
    </span>
  )
}
