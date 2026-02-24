import prisma from "@/lib/prisma"
import { formatPrice } from "@/lib/utils"
import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import BuyButton from "./BuyButton"

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const product = await prisma.product.findUnique({
    where: { slug, active: true },
  })

  if (!product) notFound()

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <Link href="/" className="text-xl font-bold text-gray-900">MyShop</Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10">
        <Link href="/" className="text-sm text-blue-600 hover:underline mb-6 block">← 返回商店</Link>

        <div className="bg-white rounded-xl border overflow-hidden">
          {product.imageUrl && (
            <div className="aspect-video relative">
              <Image src={product.imageUrl} alt={product.name} fill className="object-cover" />
            </div>
          )}
          <div className="p-8">
            <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
            <p className="text-gray-600 mt-3 text-lg leading-relaxed">{product.description}</p>
            <div className="mt-6 flex items-center gap-6">
              <span className="text-3xl font-bold text-gray-900">{formatPrice(product.price)}</span>
              <BuyButton productId={product.id} />
            </div>
            <p className="mt-4 text-sm text-gray-400">虚拟商品，购买后通过邮件发货，请确保填写正确的邮箱地址。</p>
          </div>
        </div>
      </main>
    </div>
  )
}
