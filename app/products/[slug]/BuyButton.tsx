"use client"

import { useState } from "react"

export default function BuyButton({ productId }: { productId: string }) {
  const [loading, setLoading] = useState(false)

  async function handleBuy() {
    setLoading(true)
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        alert("结账失败，请稍后重试")
        setLoading(false)
      }
    } catch {
      alert("网络错误，请稍后重试")
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleBuy}
      disabled={loading}
      className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold text-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
    >
      {loading ? "跳转中..." : "立即购买"}
    </button>
  )
}
