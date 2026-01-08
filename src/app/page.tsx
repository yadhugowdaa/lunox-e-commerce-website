'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { productApi } from '@/lib/productApi'
import axios from 'axios'
import ContentSection from '@/components/homepage/ContentSection'

interface Product {
  _id: string
  name: string
  slug: string
  price: number
  images: (string | { image_url: string })[]
  category: string
  collection?: string[]
  tags?: string[]
}

interface HeroContent {
  title: string
  subtitle: string
  button_text: string
  button_link: string
  content_url: string
  content_type: string
  text_color: string
  font_family: string
  custom_font_url: string
}

interface HomepageSection {
  id: number
  title: string
  subtitle: string
  description: string
  media_url: string
  media_type: 'image' | 'video'
  background_color: string
  button_text: string
  button_link: string
  layout_type: string
  position: string
  text_color: string
  font_family: string
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [moreProducts, setMoreProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [heroContent, setHeroContent] = useState<HeroContent | null>(null)
  const [sections, setSections] = useState<{
    beforeLatest: HomepageSection[]
    between: HomepageSection[]
    afterMore: HomepageSection[]
  }>({ beforeLatest: [], between: [], afterMore: [] })

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)

        // Fetch Hero Content
        try {
          const heroResponse = await axios.get('http://localhost:4000/api/public/homepage/hero')
          if (heroResponse.data.success) {
            setHeroContent(heroResponse.data.data)
          }
        } catch (error) {
          console.error('Error fetching hero content:', error)
        }

        // Fetch Homepage Sections
        try {
          const sectionsResponse = await axios.get('http://localhost:4000/api/public/sections')
          if (sectionsResponse.data.success) {
            const allSections = sectionsResponse.data.data
            setSections({
              beforeLatest: allSections.filter((s: HomepageSection) => s.position === 'before-latest'),
              between: allSections.filter((s: HomepageSection) => s.position === 'between'),
              afterMore: allSections.filter((s: HomepageSection) => s.position === 'after-more')
            })
          }
        } catch (error) {
          console.error('Error fetching sections:', error)
        }

        // Fetch Products
        const response = await productApi.getAll()
        if (response.success) {
          const allProducts = response.data

          // Filter products that have "Latest Drop" in their collection or tags
          const latestDropProducts = allProducts.filter((p: any) => {
            const hasTag = p.tags && Array.isArray(p.tags) && p.tags.includes('Latest Drop')
            const hasCollection = p.collection && Array.isArray(p.collection) && p.collection.includes('Latest Drop')
            const isCollectionString = typeof p.collection === 'string' && p.collection === 'Latest Drop'
            return hasTag || hasCollection || isCollectionString
          })

          // Filter products for "More From Lunox" collection
          const moreFromLunoxProducts = allProducts.filter((p: any) => {
            const hasCollection = p.collection && Array.isArray(p.collection) && p.collection.includes('More From Lunox')
            const isCollectionString = typeof p.collection === 'string' && p.collection === 'More From Lunox'
            return hasCollection || isCollectionString
          })

          setProducts(latestDropProducts.slice(0, 4))
          // Use filtered products if available, otherwise fallback to all products (or empty)
          setMoreProducts(moreFromLunoxProducts.length > 0 ? moreFromLunoxProducts.slice(0, 4) : allProducts.slice(0, 4))
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  return (
    <div className="relative">
      {/* Inject Custom Font if provided */}
      {heroContent?.custom_font_url && (
        <style jsx global>{`
          @import url('${heroContent.custom_font_url}');
        `}</style>
      )}

      {/* Hero Section - Dynamic */}
      <div className="fixed top-0 left-0 w-full h-screen z-0">
        {heroContent?.content_url ? (
          heroContent.content_type === 'video' ? (
            <video
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover"
            >
              <source src={heroContent.content_url} type="video/mp4" />
            </video>
          ) : (
            <div
              className="absolute inset-0 w-full h-full bg-cover bg-center"
              style={{ backgroundImage: `url('${heroContent.content_url}')` }}
            />
          )
        ) : (
          // Fallback if no content
          <div className="absolute inset-0 w-full h-full bg-black" />
        )}

        {/* Overlay for better text visibility */}
        <div className="absolute inset-0 bg-black/30" />

        <div
          className="absolute inset-0 flex flex-col items-center justify-center text-center px-4"
          style={{
            color: heroContent?.text_color || '#FFFFFF',
            fontFamily: heroContent?.font_family || 'Inter, sans-serif'
          }}
        >
          {heroContent?.title && (
            <h1 className="text-2xl sm:text-4xl md:text-6xl font-bold mb-2 sm:mb-4 tracking-tight px-2">
              {heroContent.title}
            </h1>
          )}

          {heroContent?.subtitle && (
            <p className="text-sm sm:text-lg md:text-xl mb-4 sm:mb-8 tracking-wide px-4">
              {heroContent.subtitle}
            </p>
          )}

          <Link
            href={heroContent?.button_link || '/collections/all-products'}
            className="px-6 sm:px-8 py-2 sm:py-3 border text-xs sm:text-sm font-normal uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300"
            style={{
              borderColor: heroContent?.text_color || '#FFFFFF',
              color: heroContent?.text_color || '#FFFFFF'
            }}
          >
            {heroContent?.button_text || 'SHOP ALL'}
          </Link>
        </div>
      </div>

      {/* Scrollable Content - starts after hero height */}
      <div className="relative z-10 bg-[#fafafa]" style={{ marginTop: '100vh' }}>

        {/* Latest Drop Section */}
        <section className="py-4 sm:py-6 bg-[#fafafa]">
          <div className="max-w-[1600px] mx-auto px-3 sm:px-4 md:px-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h2 className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider">
                Latest Drop
              </h2>
              <Link
                href="/collections/new-in"
                className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider hover:underline"
              >
                Discover More
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="animate-pulse">
                    <div className="aspect-[3/4] bg-gray-200"></div>
                  </div>
                ))}
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
                {products.map((product) => (
                  <Link
                    key={product._id}
                    href={`/products/${product.slug}`}
                    className="group relative border-r border-b border-gray-200 last:border-r-0"
                  >
                    <div className="aspect-[3/4] overflow-hidden bg-white">
                      <img
                        src={typeof product.images[0] === 'string' ? product.images[0] : product.images[0]?.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-2 sm:p-3 bg-white">
                      <h3 className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wide mb-1 line-clamp-2">
                        {product.name}
                      </h3>
                      <p className="text-[9px] sm:text-[10px] font-normal">
                        RS. {product.price.toLocaleString()}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        {/* Discover More Button */}
        <section className="py-8 bg-[#fafafa]">
          <div className="text-center">
            <Link
              href="/collections/new-in"
              className="inline-block px-8 py-2 border border-black text-black text-[10px] font-normal uppercase tracking-[0.2em] hover:bg-black hover:text-white transition-all"
            >
              Discover More
            </Link>
          </div>
        </section>

        {/* Between Sections */}
        {sections.between.map((section) => (
          <ContentSection key={section.id} section={section} />
        ))}


        {/* More From Lunox Section */}
        <section className="py-4 sm:py-6 bg-[#fafafa]">
          <div className="max-w-[1600px] mx-auto px-3 sm:px-4 md:px-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h2 className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider">
                More From Lunox
              </h2>
              <Link
                href="/collections/bestsellers"
                className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider hover:underline"
              >
                Discover More
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="animate-pulse">
                    <div className="aspect-[3/4] bg-gray-200"></div>
                  </div>
                ))}
              </div>
            ) : moreProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
                {moreProducts.map((product) => (
                  <Link
                    key={product._id}
                    href={`/products/${product.slug}`}
                    className="group relative border-r border-b border-gray-200 last:border-r-0"
                  >
                    <div className="aspect-[3/4] overflow-hidden bg-white">
                      <img
                        src={typeof product.images[0] === 'string' ? product.images[0] : product.images[0]?.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-2 sm:p-3 bg-white">
                      <h3 className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wide mb-1 line-clamp-2">
                        {product.name}
                      </h3>
                      <p className="text-[9px] sm:text-[10px] font-normal">
                        RS. {product.price.toLocaleString()}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        {/* Discover More Button */}
        <section className="py-8 bg-[#fafafa]">
          <div className="text-center">
            <Link
              href="/collections/all-products"
              className="inline-block px-8 py-2 border border-black text-black text-[10px] font-normal uppercase tracking-[0.2em] hover:bg-black hover:text-white transition-all"
            >
              Discover More
            </Link>
          </div>
        </section>

      </div>
    </div>
  )
}
