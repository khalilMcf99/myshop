import Link from "next/link"
import Image from "next/image"
import { formatPrice } from "@/lib/utils"

interface ProductCardProps {
  id: string
  name: string
  description: string
  price: number
  imageUrl: string | null
  slug: string
}

export default function ProductCard({ name, description, price, imageUrl, slug }: ProductCardProps) {
  return (
    <Link href={`/products/${slug}`} className="block group">
      <div className="bg-white rounded-xl border hover:shadow-md transition-shadow overflow-hidden">
        <div className="aspect-video bg-gray-100 relative">
          {imageUrl ? (
            <Image src={imageUrl} alt={name} fill className="object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{name}</h3>
          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{description}</p>
          <p className="mt-3 font-bold text-lg text-gray-900">{formatPrice(price)}</p>
        </div>
      </div>
    </Link>
  )
}
