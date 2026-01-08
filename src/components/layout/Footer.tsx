'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { FaFacebook, FaInstagram, FaTwitter, FaYoutube } from 'react-icons/fa'

const Footer = () => {
  const currentYear = new Date().getFullYear()
  const [collections, setCollections] = useState<string[]>([])

  const [footerLinks, setFooterLinks] = useState({
    help: [
      { name: 'MEMBERS LOGIN', href: '/login' },
      { name: 'PLACE AN EXCHANGE/RETURN REQUEST', href: '/pages/return-exchange' },
      { name: 'EXCHANGE/RETURNS POLICY', href: '/policies/refund-policy' },
      { name: 'FAQ', href: '/pages/faq' },
      { name: 'TERMS', href: '/policies/terms-of-service' },
      { name: 'SHIPPING', href: '/policies/shipping-policy' },
    ],
    company: [
      { name: 'STORY', href: '/pages/about-us' },
      { name: 'OUR STORES', href: '/pages/stores' },
      { name: 'CAREERS', href: '/pages/careers' },
      { name: 'CONTACT US', href: '/pages/contact-us' },
      { name: 'COLLABORATIONS', href: '/pages/collaborations' },
      { name: 'BLOGS', href: '/blogs' },
    ]
  })

  const [footerMarqueeContent, setFooterMarqueeContent] = useState({
    title: 'SHIPPING WORLDWIDE',
    is_active: true,
    text_color: '#FFFFFF',
    background_color: '#000000',
    font_family: 'Inter',
    animation_type: 'none',
    text_lines: [] as string[]
  })

  const [currentLineIndex, setCurrentLineIndex] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    // Fetch Footer Marquee Content
    fetch('http://localhost:4000/api/public/homepage/footer_marquee')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) {
          setFooterMarqueeContent({
            title: data.data.title || 'SHIPPING WORLDWIDE',
            is_active: data.data.is_active !== undefined ? data.data.is_active : true,
            text_color: data.data.text_color || '#FFFFFF',
            background_color: data.data.background_color || '#000000',
            font_family: data.data.font_family || 'Inter',
            animation_type: data.data.animation_type || 'none',
            text_lines: data.data.text_lines || []
          })
        }
      })
      .catch(err => console.error('Error fetching footer marquee:', err))
  }, [])

  useEffect(() => {
    if (footerMarqueeContent.animation_type === 'vertical_slide' && footerMarqueeContent.text_lines?.length > 1) {
      const interval = setInterval(() => {
        setIsAnimating(true)
        setTimeout(() => {
          setCurrentLineIndex((prev) => (prev + 1) % footerMarqueeContent.text_lines.length)
          setIsAnimating(false)
        }, 500)
      }, 3000)
      return () => clearInterval(interval)
    }
  }, [footerMarqueeContent.animation_type, footerMarqueeContent.text_lines])

  useEffect(() => {
    // Fetch footer links
    const fetchFooterLinks = async () => {
      try {
        const response = await fetch('http://localhost:4000/api/public/footer')
        const data = await response.json()
        if (data.success && data.data) {
          // Transform API data to match component structure
          const newLinks = {
            help: data.data.help.map((link: any) => ({ name: link.label, href: link.path })),
            company: data.data.company.map((link: any) => ({ name: link.label, href: link.path }))
          }

          // Update state with API data
          setFooterLinks({
            help: newLinks.help,
            company: newLinks.company
          })
        }
      } catch (error) {
        console.error('Error fetching footer links:', error)
      }
    }

    fetchFooterLinks()
  }, [])

  useEffect(() => {
    // Fetch real collections from database
    const fetchCollections = async () => {
      try {
        const response = await fetch('http://localhost:4000/api/public/products')
        const data = await response.json()

        if (data.success && data.data) {
          // Extract unique collections from products
          const allCollections = data.data
            .flatMap((product: any) => product.collection || [])
            .filter((collection: string) => collection && collection.trim())

          const uniqueCollections = Array.from(new Set(allCollections))
            .slice(0, 8) // Show first 8 collections

          setCollections(uniqueCollections as string[])
        }
      } catch (error) {
        console.error('Error fetching collections:', error)
        // Fallback to some default collections
        setCollections(['Latest Drop', 'New Arrivals', 'Best Sellers'])
      }
    }

    fetchCollections()
  }, [])

  return (
    <footer className="bg-white relative z-20">
      {/* Footer Text Banner */}
      <div className="bg-white py-4 sm:py-8 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-4">
          <h2 className="text-xs sm:text-sm font-normal uppercase tracking-wide mb-2">
            Feel The Luxury Of Premium Streetwear With LUNOX
          </h2>
          <p className="text-[10px] sm:text-xs text-gray-600 leading-relaxed font-normal">
            READ MORE...
          </p>
        </div>
      </div>

      {/* Shipping Banner - Dynamic */}
      {footerMarqueeContent.is_active && (
        <div
          className="py-2.5 overflow-hidden relative"
          style={{ backgroundColor: footerMarqueeContent.background_color }}
        >
          {footerMarqueeContent.animation_type === 'marquee' ? (
            <div className="flex animate-scroll whitespace-nowrap">
              {[...Array(10)].map((_, i) => (
                <span
                  key={i}
                  className="inline-block text-xs uppercase tracking-[0.3em] mx-4"
                  style={{
                    color: footerMarqueeContent.text_color,
                    fontFamily: footerMarqueeContent.font_family
                  }}
                >
                  {footerMarqueeContent.title} &nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp;
                </span>
              ))}
            </div>
          ) : footerMarqueeContent.animation_type === 'vertical_slide' && footerMarqueeContent.text_lines?.length > 0 ? (
            <div className="h-[18px] overflow-hidden relative text-center">
              <p
                className={`text-xs uppercase tracking-[0.3em] transition-all duration-500 transform absolute w-full ${isAnimating ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
                  }`}
                style={{
                  color: footerMarqueeContent.text_color,
                  fontFamily: footerMarqueeContent.font_family
                }}
              >
                {footerMarqueeContent.text_lines[currentLineIndex]}
              </p>
            </div>
          ) : (
            <div className="text-center">
              <span
                className="inline-block text-xs uppercase tracking-[0.3em]"
                style={{
                  color: footerMarqueeContent.text_color,
                  fontFamily: footerMarqueeContent.font_family
                }}
              >
                {footerMarqueeContent.title}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Main Footer Content */}
      <div className="bg-[#F5F5F5] py-8 sm:py-16">
        <div className="max-w-7xl mx-auto px-3 sm:px-4">
          <div className="flex flex-col md:flex-row justify-between items-start">
            {/* Left Side: Logo & Copyright */}
            <div className="mb-8 md:mb-0">
              <Link href="/" className="inline-block mb-4 sm:mb-8">
                <Image
                  src="/bluorng-assets/cdn/lunox-logo.jpg"
                  alt="Lunox"
                  width={240}
                  height={96}
                  className="h-16 sm:h-24 w-auto mix-blend-multiply"
                />
              </Link>
              <p className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-wider">
                © {currentYear} LUNOX RETAIL PVT LTD
              </p>
            </div>

            {/* Right Side: Help & Company */}
            <div className="grid grid-cols-2 gap-8 sm:flex sm:space-x-16 md:space-x-32">
              {/* Help */}
              <div>
                <h4 className="text-[10px] sm:text-xs font-bold mb-4 sm:mb-6 uppercase tracking-widest text-gray-900">Help</h4>
                <ul className="space-y-2 sm:space-y-3">
                  {footerLinks.help.map((link) => (
                    <li key={link.name}>
                      <span className="text-[10px] sm:text-[11px] text-gray-500 uppercase tracking-wider cursor-default">
                        {link.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Company */}
              <div>
                <h4 className="text-[10px] sm:text-xs font-bold mb-4 sm:mb-6 uppercase tracking-widest text-gray-900">Company</h4>
                <ul className="space-y-2 sm:space-y-3">
                  {footerLinks.company.map((link) => (
                    <li key={link.name}>
                      <span className="text-[10px] sm:text-[11px] text-gray-500 uppercase tracking-wider cursor-default">
                        {link.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Connect Bar */}
      <div className="bg-black text-white py-3 sm:py-4">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-0">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest">Connect</span>
          <div className="flex items-center space-x-4 sm:space-x-8">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] sm:text-xs font-bold uppercase tracking-widest hover:text-gray-300 transition-colors"
            >
              Instagram
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] sm:text-xs font-bold uppercase tracking-widest hover:text-gray-300 transition-colors"
            >
              Youtube
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] sm:text-xs font-bold uppercase tracking-widest hover:text-gray-300 transition-colors"
            >
              Linkedin
            </a>
            <a
              href="https://whatsapp.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] sm:text-xs font-bold uppercase tracking-widest hover:text-gray-300 transition-colors"
            >
              Whatsapp
            </a>
          </div>
        </div>
      </div>

      {/* Popular Searches */}
      <div className="bg-[#F5F5F5] py-8 sm:py-12 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-4">
          <h3 className="text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-4 sm:mb-6 text-gray-900">Popular Searches</h3>

          <div className="space-y-4">
            {/* Shop By Category */}
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">Shop By Category</h4>
              <div className="flex flex-wrap gap-x-1 gap-y-1">
                {[
                  'OVERSIZED T-SHIRTS', 'JOGGERS', 'ACID WASH T-SHIRTS', 'DESIGNER SHIRTS',
                  'CASUAL JACKETS', 'BLACK HOODIES', 'PRINTED SWEATSHIRTS'
                ].map((item, index, array) => (
                  <span key={item} className="text-[10px] text-gray-500 uppercase tracking-wider">
                    <Link href={`/search?q=${item.toLowerCase()}`} className="hover:text-black hover:underline decoration-1 underline-offset-2 transition-colors">
                      {item}
                    </Link>
                    {index < array.length - 1 && <span className="ml-1">,</span>}
                  </span>
                ))}
              </div>
            </div>

            {/* Shop By Style */}
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">Shop By Style</h4>
              <div className="flex flex-wrap gap-x-1 gap-y-1">
                {[
                  'PRINTED SHIRTS', 'CHECKED SHIRTS', 'CASUAL SHIRTS', 'FULL-SLEEVE SHIRTS',
                  'HALF-SLEEVE SHIRTS', 'CREW NECK T-SHIRT', 'PRINTED T-SHIRTS', 'QUOTES T-SHIRTS'
                ].map((item, index, array) => (
                  <span key={item} className="text-[10px] text-gray-500 uppercase tracking-wider">
                    <Link href={`/search?q=${item.toLowerCase()}`} className="hover:text-black hover:underline decoration-1 underline-offset-2 transition-colors">
                      {item}
                    </Link>
                    {index < array.length - 1 && <span className="ml-1">,</span>}
                  </span>
                ))}
              </div>
            </div>

            {/* Shop By Color */}
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">Shop By Color</h4>
              <div className="flex flex-wrap gap-x-1 gap-y-1">
                {[
                  'BLACK T SHIRTS', 'WHITE T SHIRTS', 'BLUE T SHIRTS', 'RED T SHIRTS'
                ].map((item, index, array) => (
                  <span key={item} className="text-[10px] text-gray-500 uppercase tracking-wider">
                    <Link href={`/search?q=${item.toLowerCase()}`} className="hover:text-black hover:underline decoration-1 underline-offset-2 transition-colors">
                      {item}
                    </Link>
                    {index < array.length - 1 && <span className="ml-1">,</span>}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
