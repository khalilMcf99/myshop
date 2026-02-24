"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"

const navItems = [
  { href: "/admin/products", label: "商品管理" },
  { href: "/admin/orders", label: "订单管理" },
]

export default function AdminNav() {
  const pathname = usePathname()

  return (
    <aside className="w-48 bg-white border-r flex flex-col min-h-screen">
      <div className="p-4 border-b">
        <h2 className="font-bold text-gray-900">管理后台</h2>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              pathname.startsWith(item.href)
                ? "bg-blue-50 text-blue-700"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="p-3 border-t">
        <Link href="/" className="block px-3 py-2 text-sm text-gray-500 hover:text-gray-700 mb-1">
          查看商店
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
          className="w-full text-left px-3 py-2 text-sm text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50"
        >
          退出登录
        </button>
      </div>
    </aside>
  )
}
