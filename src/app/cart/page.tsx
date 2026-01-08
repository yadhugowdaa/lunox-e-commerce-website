'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/store/cartStore'
import { HiTrash, HiX, HiTag } from 'react-icons/hi'
import api from '@/lib/api'

export default function CartPage() {
  const router = useRouter()
  const { items, removeItem, updateQuantity } = useCartStore()
  const [mounted, setMounted] = useState(false)
  const [hasGiftCard, setHasGiftCard] = useState(false)
  const [cartDetails, setCartDetails] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const fetchCartTotals = async () => {
      if (items.length === 0) {
        setCartDetails(null)
        return
      }
      setLoading(true)
      try {
        const response = await api.calculateCart(items)
        setCartDetails(response.data.data)
      } catch (error) {
        console.error('Failed to calculate cart:', error)
      } finally {
        setLoading(false)
      }
    }

    if (mounted) {
      fetchCartTotals()
    }
  }, [items, mounted])

  const handleClose = () => {
    router.back()
  }

  if (!mounted) {
    return null
  }

  return (
    <>
      {/* Dark Overlay */}
      <div
        className="fixed inset-0 bg-black bg-opacity-60 z-40"
        onClick={handleClose}
      />

      {/* Cart Drawer */}
      <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-sm font-semibold uppercase tracking-wide">Your Cart</h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close cart"
          >
            <HiX className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center px-6 py-12">
            <div className="text-center">
              <p className="text-gray-500 text-sm mb-6">Your cart is empty</p>
              <button
                onClick={handleClose}
                className="px-6 py-2 border border-black text-black text-xs uppercase tracking-wider hover:bg-black hover:text-white transition-all"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <div className="space-y-6">
                {items.map((item) => (
                  <div key={`${item.id}-${item.selectedSize}`} className="flex gap-4">
                    {/* Product Image */}
                    <div className="w-20 h-24 flex-shrink-0 bg-gray-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1 pr-2">
                          <h3 className="text-xs font-semibold uppercase tracking-wide mb-1">
                            {item.name}
                          </h3>
                          <p className="text-xs text-gray-600">
                            RS. {item.price.toLocaleString()}
                          </p>
                          {item.selectedSize && (
                            <p className="text-xs text-gray-600 mt-1">
                              SIZE: {item.selectedSize}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => removeItem(item.id, item.selectedSize)}
                          className="p-1 hover:bg-gray-100 rounded transition-colors flex-shrink-0"
                          aria-label="Remove item"
                        >
                          <HiTrash className="h-4 w-4 text-gray-600" />
                        </button>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center border border-gray-300 w-32 mt-3">
                        <button
                          onClick={() => updateQuantity(item.id, item.selectedSize, Math.max(1, item.quantity - 1))}
                          className="px-3 py-1 hover:bg-gray-50 transition-colors text-sm"
                        >
                          −
                        </button>
                        <input
                          type="text"
                          value={item.quantity}
                          readOnly
                          className="w-12 text-center text-sm border-l border-r border-gray-300 py-1 focus:outline-none"
                        />
                        <button
                          onClick={() => updateQuantity(item.id, item.selectedSize, item.quantity + 1)}
                          className="px-3 py-1 hover:bg-gray-50 transition-colors text-sm"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Free Items */}
                {cartDetails?.freeItems?.map((item: any, idx: number) => (
                  <div key={`free-${idx}`} className="flex gap-4 bg-green-50 p-3 rounded-lg border border-green-100">
                    <div className="w-16 h-20 flex-shrink-0 bg-green-100 flex items-center justify-center text-green-600 text-[10px] text-center p-1">
                      FREE GIFT
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <h3 className="text-xs font-semibold uppercase tracking-wide mb-1 text-green-800">
                        Free Product (ID: {item.productId})
                      </h3>
                      <p className="text-xs text-green-700">
                        Qty: {item.quantity}
                      </p>
                      <div className="mt-1 inline-flex items-center text-[10px] font-medium text-green-600">
                        <HiTag className="w-3 h-3 mr-1" />
                        PROMOTION APPLIED
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 px-6 py-6 space-y-4">
              {/* Subtotal */}
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Subtotal
                </span>
                <span className="text-sm font-medium">
                  RS. {cartDetails?.subtotal?.toLocaleString() || '0'}
                </span>
              </div>

              {/* Discount */}
              {cartDetails?.discount > 0 && (
                <div className="flex justify-between items-center text-green-600">
                  <span className="text-xs font-semibold uppercase tracking-wide">
                    Discount
                  </span>
                  <span className="text-sm font-medium">
                    - RS. {cartDetails.discount.toLocaleString()}
                  </span>
                </div>
              )}

              {/* Applied Offers */}
              {cartDetails?.appliedOffers?.length > 0 && (
                <div className="bg-green-50 p-3 rounded border border-green-100 space-y-2">
                  {cartDetails.appliedOffers.map((offer: any, idx: number) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-green-700">
                      <HiTag className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="font-semibold">{offer.name}:</span> {offer.description}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Total */}
              <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                <span className="text-sm font-bold uppercase tracking-wide">
                  Total
                </span>
                <span className="text-lg font-bold">
                  RS. {cartDetails?.total?.toLocaleString() || '0'}
                </span>
              </div>

              {/* Tax Info */}
              <p className="text-xs text-gray-600 leading-relaxed">
                TAX INCLUDED. SHIPPING CALCULATED AT CHECKOUT.
              </p>

              {/* Gift Card Checkbox */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="giftCard"
                  checked={hasGiftCard}
                  onChange={(e) => setHasGiftCard(e.target.checked)}
                  className="w-4 h-4 border-gray-300 rounded"
                />
                <label htmlFor="giftCard" className="text-xs font-normal uppercase tracking-wide cursor-pointer">
                  HAVE A GIFT CARD?
                </label>
              </div>

              {/* Checkout Button */}
              <button
                onClick={() => router.push('/checkout')}
                className="w-full py-3 bg-black text-white text-xs font-semibold uppercase tracking-wider hover:bg-gray-800 transition-colors"
              >
                Check Out
              </button>
            </div>
          </>
        )}
      </div>
    </>
  )
}
