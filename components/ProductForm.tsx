"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

interface ProductFormProps {
  initialData?: {
    id: string
    name: string
    description: string
    price: number
    imageUrl: string | null
    active: boolean
    deliveryContent: string
  }
}

export default function ProductForm({ initialData }: ProductFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const isEdit = !!initialData

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const formData = new FormData(e.currentTarget)
    const payload = {
      name: formData.get("name"),
      description: formData.get("description"),
      price: formData.get("price"),
      imageUrl: formData.get("imageUrl"),
      active: formData.get("active") === "true",
      deliveryContent: formData.get("deliveryContent"),
    }

    const url = isEdit
      ? `/api/admin/products/${initialData.id}`
      : "/api/admin/products"
    const method = isEdit ? "PUT" : "POST"

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })

    if (res.ok) {
      router.push("/admin/products")
      router.refresh()
    } else {
      const data = await res.json()
      setError(data.error || "操作失败")
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-2xl">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">商品名称</label>
        <input
          name="name"
          required
          defaultValue={initialData?.name}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">商品描述</label>
        <textarea
          name="description"
          required
          rows={3}
          defaultValue={initialData?.description}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">价格（美元）</label>
        <input
          name="price"
          type="number"
          step="0.01"
          min="0.01"
          required
          defaultValue={initialData ? (initialData.price / 100).toFixed(2) : ""}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="9.99"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">图片 URL（可选）</label>
        <input
          name="imageUrl"
          type="url"
          defaultValue={initialData?.imageUrl ?? ""}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="https://example.com/image.jpg"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">发货内容</label>
        <p className="text-xs text-gray-500 mb-1">购买成功后，此内容将通过邮件发送给买家（激活码、下载链接等）</p>
        <textarea
          name="deliveryContent"
          required
          rows={5}
          defaultValue={initialData?.deliveryContent}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder={"激活码：XXXX-XXXX-XXXX\n下载链接：https://..."}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">上架状态</label>
        <select
          name="active"
          defaultValue={initialData?.active === false ? "false" : "true"}
          className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="true">上架（对外可见）</option>
          <option value="false">下架（隐藏）</option>
        </select>
      </div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "保存中..." : isEdit ? "保存修改" : "创建商品"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
        >
          取消
        </button>
      </div>
    </form>
  )
}
