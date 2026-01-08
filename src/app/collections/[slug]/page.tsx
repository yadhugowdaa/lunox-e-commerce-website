'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { productApi } from '@/lib/productApi'

interface Product {
  _id: string
  name: string
  slug: string
  price: number
  images: string[]
  category: string
  collection?: string[]
  tags?: string[]
}

export default function CollectionPage() {
  const params = useParams()
  const slug = params?.slug as string
  const [sortBy, setSortBy] = useState('featured')
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        let response

        // Map category slugs to category names
        const categoryMap: Record<string, string> = {
          't-shirts': 'T-Shirts',
          'hoodies': 'Hoodies',
          'shirts': 'Shirts',
          'jackets': 'Jackets',
          'joggers': 'Joggers',
          'cargos': 'Cargos',
          'jeans': 'Jeans',
          'shorts': 'Shorts',
          'accessories': 'Accessories',
        }

        // Map collection slugs to tag names (for filtering by collection)
        const collectionMap: Record<string, string> = {
          'new-in': 'New In',
          'latest-drop': 'Latest Drop',
          'bestsellers': 'Best Sellers',
          'sale': 'Sale',
          'limited-edition': 'Limited Edition',
        }

        if (slug === 'all-products' || slug === 'all') {
          response = await productApi.getAll()
        } else if (collectionMap[slug]) {
          // Filter by tags/collection
          const allProducts = await productApi.getAll()
          const tagName = collectionMap[slug]
          if (allProducts.success) {
            const filtered = allProducts.data.filter((p: any) => {
              // Check both 'tags' (MongoDB style) and 'collection' (Postgres style)
              const hasTag = p.tags && Array.isArray(p.tags) && p.tags.includes(tagName)
              const hasCollection = p.collection && Array.isArray(p.collection) && p.collection.includes(tagName)
              // Also handle if collection is a single string (legacy)
              const isCollectionString = typeof p.collection === 'string' && p.collection === tagName

              return hasTag || hasCollection || isCollectionString
            })
            response = { success: true, data: filtered }
          } else {
            response = { success: false, data: [] }
          }
        } else if (categoryMap[slug]) {
          // Filter by category
          response = await productApi.getByCategory(categoryMap[slug])
        } else {
          // Try the slug as-is for categories
          response = await productApi.getByCategory(slug)
        }

        if (response.success) {
          setProducts(response.data)
        } else {
          setProducts([])
        }
      } catch (error) {
        console.error('Error fetching products:', error)
        setProducts([])
      } finally {
        setLoading(false)
      }
    }
    if (slug) {
      fetchProducts()
    }
  }, [slug])

  // Sort products
  useEffect(() => {
    if (products.length > 0) {
      const sorted = [...products].sort((a, b) => {
        switch (sortBy) {
          case 'price-low-high':
            return a.price - b.price
          case 'price-high-low':
            return b.price - a.price
          case 'newest':
            return 0 // Already sorted by newest from API
          default:
            return 0
        }
      })
      const currentIds = products.map(p => p._id).join(',')
      const sortedIds = sorted.map(p => p._id).join(',')
      if (currentIds !== sortedIds) {
        setProducts(sorted)
      }
    }
  }, [sortBy, products])

  // Filter by search query
  const filteredProducts = searchQuery
    ? products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : products

  const collectionTitles: Record<string, string> = {
    'all-products': 'ALL PRODUCTS',
    'new-in': 'NEW IN',
    'latest-drop': 'LATEST DROP',
    'bestsellers': 'BESTSELLERS',
    'oversized-t-shirts': 'OVERSIZED T-SHIRTS',
    't-shirts': 'T-SHIRTS',
    'hoodies': 'HOODIES',
    'shirts': 'SHIRTS',
    'polos': 'POLOS',
    'sweatshirts': 'SWEATSHIRTS',
    'cargos': 'CARGOS',
    'jeans': 'JEANS',
    'shorts': 'SHORTS',
    'pants': 'PANTS',
    'jersey': 'JERSEY',
  }

  const collectionTitle = collectionTitles[slug] || slug?.toUpperCase().replace(/-/g, ' ') || 'COLLECTION'

  return (
    <div className="min-h-screen bg-white pt-[100px]">
      {/* Secondary Navigation Bar */}
      <div className="bg-white border-b border-black sticky top-[100px] z-40">
        <div className="max-w-[1600px] mx-auto px-6">
          <div className="relative flex items-center justify-center py-4">
            {/* VIEW ALL - Left Aligned */}
            <Link
              href="/collections/all"
              className={`absolute left-0 text-[11px] font-bold uppercase tracking-widest whitespace-nowrap transition-colors ${slug === 'all' || slug === 'all-products' ? 'text-black' : 'text-gray-500 hover:text-black'
                }`}
            >
              VIEW ALL
            </Link>

            {/* Centered Categories */}
            <div className="flex items-center space-x-12 overflow-x-auto scrollbar-hide hidden md:flex">
              {[
                { label: 'T-SHIRTS', path: '/collections/t-shirts' },
                { label: 'POLOS', path: '/collections/polos' },
                { label: 'SHIRTS', path: '/collections/shirts' },
                { label: 'JACKETS', path: '/collections/jackets' },
                { label: 'HOODIES', path: '/collections/hoodies' },
                { label: 'SWEATSHIRTS', path: '/collections/sweatshirts' },
                { label: 'CARGOS', path: '/collections/cargos' },
                { label: 'JEANS', path: '/collections/jeans' },
                { label: 'SHORTS', path: '/collections/shorts' },
                { label: 'PANTS', path: '/collections/pants' },
                { label: 'JERSEY', path: '/collections/jersey' },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.path}
                  className={`text-[11px] font-bold uppercase tracking-widest whitespace-nowrap transition-colors ${slug === item.path.split('/').pop() ? 'text-black' : 'text-gray-500 hover:text-black'
                    }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {/* Mobile Scrollable View (Fallback) */}
            <div className="flex md:hidden items-center space-x-8 overflow-x-auto scrollbar-hide w-full pl-[80px]">
              {[
                { label: 'T-SHIRTS', path: '/collections/t-shirts' },
                { label: 'POLOS', path: '/collections/polos' },
                { label: 'SHIRTS', path: '/collections/shirts' },
                { label: 'JACKETS', path: '/collections/jackets' },
                { label: 'HOODIES', path: '/collections/hoodies' },
                { label: 'SWEATSHIRTS', path: '/collections/sweatshirts' },
                { label: 'CARGOS', path: '/collections/cargos' },
                { label: 'JEANS', path: '/collections/jeans' },
                { label: 'SHORTS', path: '/collections/shorts' },
                { label: 'PANTS', path: '/collections/pants' },
                { label: 'JERSEY', path: '/collections/jersey' },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.path}
                  className={`text-[11px] font-bold uppercase tracking-widest whitespace-nowrap transition-colors ${slug === item.path.split('/').pop() ? 'text-black' : 'text-gray-500 hover:text-black'
                    }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Collection Header and Filters Combined */}
      <div className="bg-gray-100 py-4">
        <div className="max-w-[1600px] mx-auto px-6">
          <h1 className="text-sm font-bold uppercase tracking-widest mb-4">
            {collectionTitle}
          </h1>

          {/* Filters Bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-bold uppercase tracking-widest">FILTER:</span>
              <div className="flex items-center gap-4">
                <button className="flex items-center gap-2 text-[10px] uppercase tracking-widest hover:text-gray-600">
                  SIZE <span className="text-[8px]">▼</span>
                </button>
                <button className="flex items-center gap-2 text-[10px] uppercase tracking-widest hover:text-gray-600">
                  AVAILABILITY <span className="text-[8px]">▼</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-8">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest">SORT BY:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="text-[10px] uppercase tracking-widest bg-transparent border-none focus:ring-0 cursor-pointer pr-4"
                >
                  <option value="featured">FEATURED</option>
                  <option value="price-low-high">PRICE: LOW TO HIGH</option>
                  <option value="price-high-low">PRICE: HIGH TO LOW</option>
                  <option value="newest">NEWEST</option>
                </select>
              </div>
              <span className="text-[10px] font-medium uppercase tracking-widest text-gray-500">
                {filteredProducts.length} PRODUCTS
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="max-w-[1600px] mx-auto px-0 py-0">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-1 bg-white">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="animate-pulse bg-white">
                <div className="aspect-[5/6] bg-gray-300"></div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-1 bg-white">
            {filteredProducts.map((product) => (
              <Link
                key={product._id}
                href={`/products/${product.slug}`}
                className="group relative bg-white"
              >
                <div className="aspect-[5/6] overflow-hidden">
                  <img
                    src={
                      product.images && product.images.length > 0
                        ? (typeof product.images[0] === 'string'
                          ? product.images[0]
                          : (product.images[0] as any)?.image_url || '/placeholder.png')
                        : '/placeholder.png'
                    }
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-3 bg-white">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wide mb-1">
                    {product.name}
                  </h3>
                  <p className="text-[11px] font-normal">
                    RS. {product.price.toLocaleString()}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 text-sm uppercase tracking-wide">
              {searchQuery ? `No products found for "${searchQuery}"` : 'No products available in this collection.'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
