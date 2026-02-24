"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function ResendEmailButton({ orderId }: { orderId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  async function handleResend() {
    setLoading(true)
    setMessage("")
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, { method: "POST" })
      const data = await res.json()
      if (res.ok) {
        setMessage("邮件发送成功！")
        router.refresh()
      } else {
        setMessage(`发送失败：${data.error}`)
      }
    } catch {
      setMessage("网络错误，请重试")
    }
    setLoading(false)
  }

  return (
    <div>
      <button
        onClick={handleResend}
        disabled={loading}
        className="bg-orange-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-orange-600 disabled:opacity-50"
      >
        {loading ? "发送中..." : "重新发送发货邮件"}
      </button>
      {message && <p className="mt-2 text-sm text-gray-600">{message}</p>}
    </div>
  )
}
