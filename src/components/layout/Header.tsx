import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { HiMenuAlt3, HiX, HiShoppingBag, HiSearch, HiUser } from 'react-icons/hi'
import { useCartStore } from '@/store/cartStore'
import CartDrawer from '../cart/CartDrawer'
import { toast } from 'react-toastify'

// Interactive Mega Menu Dropdown Component
function MegaMenuDropdown({ categories }: { categories: any[] }) {
  const [selectedCategory, setSelectedCategory] = useState(0)

  return (
    <div className="absolute left-0 top-full hidden group-hover:block z-50">
      <div className="bg-white shadow-lg border-t border-gray-200 mt-0 min-w-[500px]">
        <div className="px-6 py-6">
          <div className="flex gap-6">
            {/* Left Column: Clickable Category Tabs */}
            <div className="flex flex-col space-y-3 min-w-[120px]">
              {categories.map((category, index) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(index)}
                  className={`text-left text-xs font-normal uppercase tracking-wider transition-colors ${selectedCategory === index ? 'text-black font-medium' : 'text-gray-400 hover:text-gray-600'
                    }`}
                >
                  {category.label}
                </button>
              ))}
            </div>

            {/* Vertical Divider */}
            <div className="w-px bg-gray-300"></div>

            {/* Right Side: Product Links for Selected Category in 2 Columns */}
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 min-w-[300px]">
              {categories[selectedCategory]?.children?.map((subItem: any) => (
                <Link
                  key={subItem.id}
                  href={subItem.path}
                  className="text-xs font-normal uppercase tracking-wider text-black hover:underline whitespace-nowrap"
                >
                  {subItem.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const totalItems = useCartStore((state) => state.getTotalItems())
  const router = useRouter()

  // Hardcoded Menu Structure matching the reference images
  const menuItems = [
    { id: 1, label: 'NEW IN', path: '/collections/new-in', type: 'link' },
    {
      id: 2,
      label: 'APPAREL',
      path: '#',
      type: 'dropdown',
      children: [
        {
          id: 21,
          label: 'TOP WEAR',
          path: '/collections/top-wear',
          children: [
            { id: 211, label: 'T-SHIRTS', path: '/collections/t-shirts' },
            { id: 212, label: 'SWEATSHIRTS', path: '/collections/sweatshirts' },
            { id: 213, label: 'POLOS', path: '/collections/polos' },
            { id: 214, label: 'HOODIES', path: '/collections/hoodies' },
            { id: 215, label: 'SHIRTS', path: '/collections/shirts' },
            { id: 216, label: 'JACKETS', path: '/collections/jackets' },
          ]
        },
        {
          id: 22,
          label: 'BOTTOM WEAR',
          path: '/collections/bottom-wear',
          children: [
            { id: 221, label: 'CARGOS', path: '/collections/cargos' },
            { id: 222, label: 'JEANS', path: '/collections/jeans' },
            { id: 223, label: 'SHORTS', path: '/collections/shorts' },
            { id: 224, label: 'PANTS', path: '/collections/pants' },
          ]
        },
        {
          id: 23,
          label: 'ACCESSORIES',
          path: '/collections/accessories',
          children: [
            { id: 231, label: 'JERSEY', path: '/collections/jersey' },
            { id: 232, label: 'ALL ACCESSORIES', path: '/collections/accessories' }
          ]
        }
      ]
    },
    { id: 3, label: 'STORES', path: '/stores', type: 'link' }
  ]

  const [topBarContent, setTopBarContent] = useState({
    title: 'EXTENSION OF YOUR EXPRESSION',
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
    setIsMounted(true)
    const token = localStorage.getItem('token')
    setIsAuthenticated(!!token)

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }

    window.addEventListener('scroll', handleScroll)

    // Fetch Top Bar Content
    fetch('http://localhost:4000/api/public/homepage/top_bar')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) {
          setTopBarContent({
            title: data.data.title || 'EXTENSION OF YOUR EXPRESSION',
            is_active: data.data.is_active !== undefined ? data.data.is_active : true,
            text_color: data.data.text_color || '#FFFFFF',
            background_color: data.data.background_color || '#000000',
            font_family: data.data.font_family || 'Inter',
            animation_type: data.data.animation_type || 'none',
            text_lines: data.data.text_lines || []
          })
        }
      })
      .catch(err => console.error('Error fetching top bar:', err))

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (topBarContent.animation_type === 'vertical_slide' && topBarContent.text_lines?.length > 1) {
      const interval = setInterval(() => {
        setIsAnimating(true)
        setTimeout(() => {
          setCurrentLineIndex((prev) => (prev + 1) % topBarContent.text_lines.length)
          setIsAnimating(false)
        }, 500) // Wait for exit animation
      }, 3000)
      return () => clearInterval(interval)
    }
  }, [topBarContent.animation_type, topBarContent.text_lines])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setIsAuthenticated(false)
    toast.success('Logged out successfully!')
    router.push('/')
  }

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white shadow-md' : 'bg-white'
          }`}
      >
        {/* Top Bar - Dynamic */}
        {topBarContent.is_active && (
          <div
            className="py-2.5 text-center overflow-hidden relative"
            style={{ backgroundColor: topBarContent.background_color }}
          >
            {topBarContent.animation_type === 'marquee' ? (
              <div className="flex animate-scroll whitespace-nowrap">
                {[...Array(10)].map((_, i) => (
                  <span
                    key={i}
                    className="inline-block text-[11px] uppercase tracking-[0.2em] font-normal mx-8"
                    style={{
                      color: topBarContent.text_color,
                      fontFamily: topBarContent.font_family
                    }}
                  >
                    {topBarContent.title}
                  </span>
                ))}
              </div>
            ) : topBarContent.animation_type === 'vertical_slide' && topBarContent.text_lines?.length > 0 ? (
              <div className="h-[17px] overflow-hidden relative">
                <p
                  className={`text-[11px] uppercase tracking-[0.2em] font-normal transition-all duration-500 transform absolute w-full ${isAnimating ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
                    }`}
                  style={{
                    color: topBarContent.text_color,
                    fontFamily: topBarContent.font_family
                  }}
                >
                  {topBarContent.text_lines[currentLineIndex]}
                </p>
              </div>
            ) : (
              <p
                className="text-[11px] uppercase tracking-[0.2em] font-normal"
                style={{
                  color: topBarContent.text_color,
                  fontFamily: topBarContent.font_family
                }}
              >
                {topBarContent.title}
              </p>
            )}
          </div>
        )}

        {/* Main Header */}
        <div className="w-full border-b border-black">
          <div className="max-w-[1600px] mx-auto px-3 sm:px-4 md:px-6">
            <div className="flex items-center justify-between h-14 md:h-16">
              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-2 hover:bg-gray-100 rounded-md"
                aria-label="Open menu"
              >
                <HiMenuAlt3 className="h-6 w-6" />
              </button>

              {/* Logo */}
              <Link href="/" className="flex items-center">
                <Image
                  src="/bluorng-assets/cdn/lunox-logo.jpg"
                  alt="Lunox"
                  width={180}
                  height={72}
                  className="h-8 sm:h-10 md:h-12 w-auto mix-blend-multiply"
                  priority
                />
              </Link>

              {/* Desktop Navigation - Centered */}
              <div className="hidden lg:flex absolute left-1/2 transform -translate-x-1/2">
                <nav className="flex items-center space-x-12">
                  {menuItems.map((item) => (
                    <div key={item.id} className="relative group">
                      <Link
                        href={item.path}
                        className="text-xs font-medium uppercase tracking-widest hover:text-gray-600 transition-colors py-6 block"
                        onClick={(e) => {
                          if (item.type === 'dropdown') e.preventDefault()
                        }}
                      >
                        {item.label}
                      </Link>

                      {/* Mega Menu Dropdown - Interactive Tabs */}
                      {item.type === 'dropdown' && item.children && (
                        <MegaMenuDropdown categories={item.children} />
                      )}
                    </div>
                  ))}
                </nav>
              </div>

              {/* Right Icons */}
              <div className="flex items-center space-x-2 sm:space-x-4 md:space-x-6">
                <button className="hidden sm:block text-xs font-medium uppercase tracking-wider hover:text-gray-600">
                  SEARCH
                </button>
                <button className="sm:hidden p-2 hover:bg-gray-100 rounded-md">
                  <HiSearch className="h-5 w-5" />
                </button>

                {!isAuthenticated ? (
                  <>
                    <Link href="/login" className="hidden sm:block text-xs font-medium uppercase tracking-wider hover:text-gray-600">
                      LOGIN
                    </Link>
                    <Link href="/login" className="sm:hidden p-2 hover:bg-gray-100 rounded-md">
                      <HiUser className="h-5 w-5" />
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/account" className="hidden sm:block text-xs font-medium uppercase tracking-wider hover:text-gray-600">
                      ACCOUNT
                    </Link>
                    <Link href="/account" className="sm:hidden p-2 hover:bg-gray-100 rounded-md">
                      <HiUser className="h-5 w-5" />
                    </Link>
                  </>
                )}

                <button
                  className="p-1 sm:p-2 hover:text-gray-600 transition-colors relative"
                  onClick={() => setIsCartOpen(true)}
                  aria-label="Cart"
                >
                  <div className="w-5 h-7 sm:w-6 sm:h-8 bg-black rounded-sm flex items-center justify-center">
                    <span className="text-white text-[9px] sm:text-[10px] font-bold">
                      {isMounted ? totalItems : 0}
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="absolute top-0 left-0 bottom-0 w-[80%] max-w-sm bg-white shadow-xl transform transition-transform duration-300 ease-in-out">
            <div className="p-6 h-full flex flex-col">
              <div className="flex items-center justify-between mb-8">
                <span className="text-lg font-bold tracking-tighter">MENU</span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <HiX className="h-6 w-6" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto">
                <ul className="space-y-6">
                  {menuItems.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={item.path}
                        className="text-lg font-medium uppercase tracking-wider block"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                      {item.children && (
                        <ul className="mt-4 ml-4 space-y-4 border-l-2 border-gray-100 pl-4">
                          {item.children.map((child) => (
                            <li key={child.id}>
                              <span className="text-sm font-bold text-gray-900 uppercase tracking-wide block mb-2">
                                {child.label}
                              </span>
                              {child.children && (
                                <ul className="space-y-2 ml-2">
                                  {child.children.map(sub => (
                                    <li key={sub.id}>
                                      <Link
                                        href={sub.path}
                                        className="text-xs text-gray-600 uppercase tracking-wide block hover:text-black"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                      >
                                        {sub.label}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="pt-6 border-t border-gray-100">
                {!isAuthenticated ? (
                  <Link
                    href="/login"
                    className="block w-full py-3 text-center bg-black text-white text-sm uppercase tracking-widest hover:bg-gray-900 transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Login / Register
                  </Link>
                ) : (
                  <button
                    onClick={() => {
                      handleLogout()
                      setIsMobileMenuOpen(false)
                    }}
                    className="block w-full text-center border border-black text-black text-sm uppercase tracking-widest hover:bg-gray-50 transition-colors"
                  >
                    Logout
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />
    </>
  )
}
