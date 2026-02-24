import prisma from "@/lib/prisma"
import ProductForm from "@/components/ProductForm"
import { notFound } from "next/navigation"

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const product = await prisma.product.findUnique({ where: { id } })
  if (!product) notFound()

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">编辑商品</h1>
      <ProductForm initialData={product} />
    </div>
  )
}
