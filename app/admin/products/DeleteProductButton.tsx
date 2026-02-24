"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

export default function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleDelete() {
    if (!confirm(`确定要删除商品「${name}」吗？此操作不可撤销。`)) return
    setLoading(true)
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" })
    router.refresh()
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="text-sm text-red-500 hover:text-red-700 disabled:opacity-50"
    >
      删除
    </button>
  )
}
