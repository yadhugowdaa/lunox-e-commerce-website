'use client'

import { useState, useEffect } from 'react'
import { useCartStore } from '@/store/cartStore'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { toast } from 'react-toastify'
import { HiX, HiTag } from 'react-icons/hi'
import api from '@/lib/api'

interface Address {
  id: number
  first_name: string
  last_name: string
  address_line1: string
  address_line2?: string
  city: string
  state: string
  pincode: string
  phone: string
  is_default: boolean
}

export default function CheckoutPage() {
  const { items, total, clearCart } = useCartStore()
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([])
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null)
  const [showAddressModal, setShowAddressModal] = useState(false)
  const [showNewAddressForm, setShowNewAddressForm] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('cod')

  const [newAddressData, setNewAddressData] = useState({
    first_name: '',
    last_name: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
    is_default: false
  })

  const [cartDetails, setCartDetails] = useState<any>(null)
  const [couponCode, setCouponCode] = useState('')
  const [applyingCoupon, setApplyingCoupon] = useState(false)

  // Fetch cart totals
  useEffect(() => {
    const fetchCartTotals = async () => {
      if (items.length === 0) return
      try {
        const response = await api.calculateCart(items, couponCode || undefined)
        setCartDetails(response.data.data)
      } catch (error) {
        console.error('Failed to calculate cart:', error)
      }
    }
    fetchCartTotals()
  }, [items, couponCode])

  const handleApplyCoupon = async () => {
    if (!couponCode) return
    setApplyingCoupon(true)
    try {
      const response = await api.calculateCart(items, couponCode)
      setCartDetails(response.data.data)
      toast.success('Coupon applied successfully!')
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Invalid coupon code')
      setCouponCode('')
    } finally {
      setApplyingCoupon(false)
    }
  }

  // Check authentication and load addresses
  useEffect(() => {
    const token = localStorage.getItem('token')
    const user = localStorage.getItem('user')

    if (!token || !user) {
      toast.info('Please login to continue with checkout')
      router.push('/login?redirect=/checkout')
      return
    }

    setIsAuthenticated(true)

    // Fetch saved addresses
    fetch('http://localhost:4000/api/addresses', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data.length > 0) {
          setSavedAddresses(data.data)
          // Auto-select default address or first address
          const defaultAddr = data.data.find((addr: Address) => addr.is_default)
          setSelectedAddress(defaultAddr || data.data[0])
        }
      })
      .catch(err => console.error('Failed to fetch addresses:', err))
      .finally(() => setLoading(false))
  }, [router])

  const handleAddNewAddress = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newAddressData.first_name || !newAddressData.last_name || !newAddressData.address_line1 || !newAddressData.city || !newAddressData.state || !newAddressData.pincode || !newAddressData.phone) {
      toast.error('Please fill in all required fields')
      return
    }

    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:4000/api/addresses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newAddressData)
      })

      const data = await response.json()

      if (data.success) {
        // Reload addresses
        const addressesResponse = await fetch('http://localhost:4000/api/addresses', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        const addressesData = await addressesResponse.json()
        if (addressesData.success) {
          setSavedAddresses(addressesData.data)
          setSelectedAddress(data.data) // Select the newly added address
        }

        toast.success('Address added successfully!')
        setShowNewAddressForm(false)
        setNewAddressData({
          first_name: '',
          last_name: '',
          address_line1: '',
          address_line2: '',
          city: '',
          state: '',
          pincode: '',
          phone: '',
          is_default: false
        })
        setShowAddressModal(false)
      } else {
        throw new Error(data.error || 'Failed to save address')
      }
    } catch (error: any) {
      console.error('Error saving address:', error)
      toast.error(error.message || 'Failed to save address')
    }
  }

  // Helper function to place order after payment
  const placeOrderInDatabase = async (paymentDetails: any) => {
    const token = localStorage.getItem('token')
    const user = JSON.parse(localStorage.getItem('user') || '{}')

    const orderData = {
      user_id: user.id,
      order_number: `ORD-${Date.now()}`,
      items: items.map(item => ({
        product_id: item.id,
        product_name: item.name,
        quantity: item.quantity,
        price: item.price,
        size: item.size,
        color: 'default'
      })),
      total_amount: total(),
      shipping_address: {
        first_name: selectedAddress!.first_name,
        last_name: selectedAddress!.last_name,
        phone: selectedAddress!.phone,
        address_line1: selectedAddress!.address_line1,
        address_line2: selectedAddress!.address_line2,
        city: selectedAddress!.city,
        state: selectedAddress!.state,
        pincode: selectedAddress!.pincode,
        country: 'India'
      },
      billing_address: {
        first_name: selectedAddress!.first_name,
        last_name: selectedAddress!.last_name,
        phone: selectedAddress!.phone,
        address_line1: selectedAddress!.address_line1,
        address_line2: selectedAddress!.address_line2,
        city: selectedAddress!.city,
        state: selectedAddress!.state,
        pincode: selectedAddress!.pincode,
        country: 'India'
      },
      ...paymentDetails
    }

    const response = await fetch('http://localhost:4000/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(orderData)
    })

    const data = await response.json()

    if (response.ok && data.success) {
      toast.success('Order placed successfully!')
      clearCart()
      router.push('/account/orders')
    } else {
      throw new Error(data.error || 'Failed to place order')
    }
  }

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.error('Please select a delivery address')
      return
    }

    const finalAmount = cartDetails?.total ?? total()

    try {
      const token = localStorage.getItem('token')
      const user = JSON.parse(localStorage.getItem('user') || '{}')

      // For COD, place order directly
      if (paymentMethod === 'cod') {
        await placeOrderInDatabase({
          payment_method: 'cod',
          payment_status: 'pending',
          status: 'pending',
          total_amount: finalAmount,
          discount_amount: cartDetails?.discount || 0,
          coupon_code: couponCode || null
        })
        return
      }

      // For online payments (UPI, Card, Net Banking), use Razorpay
      const razorpayOrderResponse = await fetch('http://localhost:4000/api/payments/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: total(),
          receipt: `ORD-${Date.now()}`
        })
      })

      const razorpayOrderData = await razorpayOrderResponse.json()

      if (!razorpayOrderData.success) {
        throw new Error('Failed to create payment order')
      }

      // Initialize Razorpay checkout
      const options = {
        key: razorpayOrderData.key_id || 'rzp_test_placeholder',
        amount: razorpayOrderData.data.amount,
        currency: razorpayOrderData.data.currency,
        name: "Lunox",
        description: "Order Payment",
        image: "/bluorng-assets/cdn/lunox-logo.jpg",
        order_id: razorpayOrderData.data.id,
        handler: async function (response: any) {
          try {
            // Verify payment signature on backend
            const verifyResponse = await fetch('http://localhost:4000/api/payments/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              })
            })

            const verifyData = await verifyResponse.json()

            if (verifyData.success && verifyData.verified) {
              // Payment successful - place order in database
              await placeOrderInDatabase({
                payment_method: paymentMethod,
                payment_status: 'paid',
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                status: 'confirmed'
              })
            } else {
              toast.error('Payment verification failed. Please contact support.')
            }
          } catch (error: any) {
            console.error('Payment verification error:', error)
            toast.error('Payment verification failed. Please contact support.')
          }
        },
        prefill: {
          name: `${selectedAddress.first_name} ${selectedAddress.last_name}`,
          email: user.email,
          contact: selectedAddress.phone
        },
        notes: {
          address: `${selectedAddress.address_line1}, ${selectedAddress.city}`
        },
        theme: {
          color: "#000000"
        },
        modal: {
          ondismiss: function () {
            toast.info('Payment cancelled. You can try again.')
          }
        }
      }

      // @ts-ignore - Razorpay is loaded via script tag
      const rzp = new window.Razorpay(options)

      rzp.on('payment.failed', function (response: any) {
        toast.error(`Payment failed: ${response.error.description}`)
      })

      rzp.open()

    } catch (error: any) {
      console.error('Order placement error:', error)
      toast.error(error.message || 'Failed to place order. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
          <Link href="/collections/all" className="inline-block px-6 py-3 bg-black text-white rounded hover:bg-gray-800">
            Continue shopping
          </Link>
        </div>
      </div>
    )
  }

  const subtotal = total()

  return (
    <div className="min-h-screen bg-white">
      {/* Logo */}
      <div className="border-b border-gray-200 py-8">
        <div className="flex justify-center">
          <Link href="/">
            <Image
              src="/bluorng-assets/cdn/lunox-logo.jpg"
              alt="Lunox"
              width={200}
              height={80}
              className="h-16 w-auto"
            />
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Column - Delivery & Payment */}
          <div>
            {/* Delivery Address Section */}
            <div className="mb-8">
              <h2 className="text-xl font-bold mb-4">Delivery Address</h2>

              {selectedAddress ? (
                <div className="border-2 border-blue-500 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-lg mb-1">
                        Delivering to {selectedAddress.first_name} {selectedAddress.last_name}
                      </p>
                      <p className="text-sm text-gray-600">{selectedAddress.address_line1}</p>
                      {selectedAddress.address_line2 && <p className="text-sm text-gray-600">{selectedAddress.address_line2}</p>}
                      <p className="text-sm text-gray-600">{selectedAddress.city}, {selectedAddress.state} {selectedAddress.pincode}</p>
                      <p className="text-sm text-gray-600">Phone: {selectedAddress.phone}</p>
                    </div>
                    <button
                      onClick={() => setShowAddressModal(true)}
                      className="text-blue-600 hover:underline font-semibold text-sm"
                    >
                      Change
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowAddressModal(true)}
                  className="w-full py-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-600"
                >
                  + Add Delivery Address
                </button>
              )}
            </div>

            {/* Payment Method */}
            <div className="mb-8">
              <h2 className="text-xl font-bold mb-4">Payment Method</h2>

              <div className="border rounded-lg divide-y">
                {/* UPI */}
                <label className={`p-4 cursor-pointer hover:bg-gray-50 flex items-start gap-3 ${paymentMethod === 'upi' ? 'bg-blue-50' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="upi"
                    checked={paymentMethod === 'upi'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-5 h-5 mt-0.5"
                  />
                  <div className="flex-1">
                    <p className="font-semibold">UPI</p>
                    <p className="text-sm text-gray-600">Pay via Google Pay, PhonePe, Paytm & more</p>
                  </div>
                </label>

                {/* Credit/Debit Card */}
                <label className={`p-4 cursor-pointer hover:bg-gray-50 flex items-start gap-3 ${paymentMethod === 'card' ? 'bg-blue-50' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-5 h-5 mt-0.5"
                  />
                  <div className="flex-1">
                    <p className="font-semibold">Credit or Debit Card</p>
                    <div className="mt-1 flex gap-1">
                      <span className="text-xs bg-gray-200 px-2 py-0.5 rounded">VISA</span>
                      <span className="text-xs bg-gray-200 px-2 py-0.5 rounded">Mastercard</span>
                      <span className="text-xs bg-gray-200 px-2 py-0.5 rounded">RuPay</span>
                      <span className="text-xs bg-gray-200 px-2 py-0.5 rounded">Amex</span>
                    </div>
                  </div>
                </label>

                {/* Net Banking */}
                <label className={`p-4 cursor-pointer hover:bg-gray-50 flex items-start gap-3 ${paymentMethod === 'netbanking' ? 'bg-blue-50' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="netbanking"
                    checked={paymentMethod === 'netbanking'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-5 h-5 mt-0.5"
                  />
                  <div className="flex-1">
                    <p className="font-semibold">Net Banking</p>
                    <p className="text-sm text-gray-600">All Indian banks supported</p>
                  </div>
                </label>

                {/* Cash on Delivery */}
                <label className={`p-4 cursor-pointer hover:bg-gray-50 flex items-start gap-3 ${paymentMethod === 'cod' ? 'bg-blue-50' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-5 h-5 mt-0.5"
                  />
                  <div className="flex-1">
                    <p className="font-semibold">Cash on Delivery (COD)</p>
                    <p className="text-sm text-gray-600">Cash, UPI and Cards accepted</p>
                  </div>
                </label>
              </div>

              {/* Payment Info based on selection */}
              {paymentMethod === 'upi' && (
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-300 rounded-lg">
                  <p className="text-sm font-semibold mb-2">⚠️ Online Payments Not Configured</p>
                  <p className="text-sm text-gray-700 mb-2">UPI payments require Razorpay API keys. Please contact the site administrator to enable online payments.</p>
                  <p className="text-sm font-semibold">For now, please use Cash on Delivery.</p>
                </div>
              )}
              {paymentMethod === 'card' && (
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-300 rounded-lg">
                  <p className="text-sm font-semibold mb-2">⚠️ Online Payments Not Configured</p>
                  <p className="text-sm text-gray-700 mb-2">Card payments require Razorpay API keys. Please contact the site administrator to enable online payments.</p>
                  <p className="text-sm font-semibold">For now, please use Cash on Delivery.</p>
                </div>
              )}
              {paymentMethod === 'netbanking' && (
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-300 rounded-lg">
                  <p className="text-sm font-semibold mb-2">⚠️ Online Payments Not Configured</p>
                  <p className="text-sm text-gray-700 mb-2">Net Banking requires Razorpay API keys. Please contact the site administrator to enable online payments.</p>
                  <p className="text-sm font-semibold">For now, please use Cash on Delivery.</p>
                </div>
              )}
              {paymentMethod === 'cod' && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm font-semibold mb-2">💵 Cash on Delivery</p>
                  <p className="text-sm text-gray-700">Pay with cash, UPI or card when your order is delivered.</p>
                </div>
              )}
            </div>

            {/* Place Order Button */}
            <button
              onClick={handlePlaceOrder}
              disabled={paymentMethod !== 'cod'}
              className={`w-full py-4 rounded text-sm font-bold uppercase tracking-wider transition-colors ${paymentMethod === 'cod'
                ? 'bg-yellow-400 text-black hover:bg-yellow-500'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
            >
              {paymentMethod === 'cod'
                ? 'Place Order (Cash on Delivery)'
                : 'Online Payments Not Available - Use COD'
              }
            </button>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:sticky lg:top-24 h-fit">
            <div className="border-l border-gray-200 pl-8">
              <h2 className="text-xl font-bold mb-6">Order Summary</h2>

              {/* Products */}
              <div className="space-y-4 mb-6">
                {items.map((item) => (
                  <div key={item.id + item.size} className="flex gap-4">
                    <div className="relative flex-shrink-0">
                      <img
                        src={item.image || '/placeholder.jpg'}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded border border-gray-300"
                      />
                      <span className="absolute -top-2 -right-2 bg-gray-600 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-sm">{item.name}</h3>
                      <p className="text-xs text-gray-600">{item.size}</p>
                    </div>
                    <div className="text-sm font-medium">
                      ₹{(item.price * item.quantity).toLocaleString()}
                    </div>
                  </div>
                ))}

                {/* Free Items */}
                {cartDetails?.freeItems?.map((item: any, idx: number) => (
                  <div key={`free-${idx}`} className="flex gap-4 bg-green-50 p-2 rounded border border-green-100">
                    <div className="w-16 h-16 flex-shrink-0 bg-green-100 flex items-center justify-center text-green-600 text-[10px] text-center">
                      FREE
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-sm text-green-800">Free Product</h3>
                      <p className="text-xs text-green-600">Qty: {item.quantity}</p>
                    </div>
                    <div className="text-sm font-medium text-green-700">
                      ₹0
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon Code Input */}
              <div className="mb-6 pb-6 border-b border-gray-200">
                <label className="block text-sm font-medium text-gray-700 mb-2">Discount Code</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Enter code"
                    className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2 border"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    disabled={applyingCoupon || !couponCode}
                    className="bg-gray-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-800 disabled:bg-gray-400"
                  >
                    {applyingCoupon ? '...' : 'Apply'}
                  </button>
                </div>
                <button
                  onClick={() => {
                    // In a real app, fetch coupons from API
                    // setAvailableCoupons([...])
                    toast.info('Available Coupons: SAVE20, DIWALI20')
                    // Mock for demo - auto fill best one
                    setCouponCode('SAVE20')
                  }}
                  className="mt-2 w-full flex items-center justify-center px-4 py-2 border border-green-200 rounded-md shadow-sm text-sm font-medium text-green-700 bg-green-50 hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                >
                  <HiTag className="w-4 h-4 mr-2" />
                  View Available Coupons
                </button>
              </div>

              {/* Totals */}
              <div className="space-y-3 py-4">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>₹{cartDetails?.subtotal?.toLocaleString() || total().toLocaleString()}</span>
                </div>

                {cartDetails?.discount > 0 && (
                  <div className="flex justify-between text-sm text-green-600 font-medium">
                    <span>Discount</span>
                    <span>-₹{cartDetails.discount.toLocaleString()}</span>
                  </div>
                )}

                <div className="flex justify-between text-sm">
                  <span>Shipping</span>
                  <span className="text-green-600 font-semibold">FREE</span>
                </div>

                <div className="flex justify-between text-lg font-bold pt-3 border-t border-gray-200">
                  <span>Total</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-normal text-gray-600">INR</span>
                    <span>₹{cartDetails?.total?.toLocaleString() || total().toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Address Selection Modal */}
      {showAddressModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Select a Delivery Address</h2>
                <button
                  onClick={() => {
                    setShowAddressModal(false)
                    setShowNewAddressForm(false)
                  }}
                  className="text-gray-500 hover:text-black"
                >
                  <HiX className="h-6 w-6" />
                </button>
              </div>

              {!showNewAddressForm ? (
                <>
                  {/* Saved Addresses List */}
                  <div className="space-y-3 mb-6">
                    {savedAddresses.map((address) => (
                      <div
                        key={address.id}
                        onClick={() => {
                          setSelectedAddress(address)
                          setShowAddressModal(false)
                        }}
                        className={`border-2 rounded-lg p-4 cursor-pointer hover:border-blue-500 ${selectedAddress?.id === address.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                          }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            checked={selectedAddress?.id === address.id}
                            onChange={() => { }}
                            className="mt-1 w-5 h-5"
                          />
                          <div className="flex-1">
                            <p className="font-semibold">{address.first_name} {address.last_name}</p>
                            <p className="text-sm text-gray-600">{address.address_line1}</p>
                            {address.address_line2 && <p className="text-sm text-gray-600">{address.address_line2}</p>}
                            <p className="text-sm text-gray-600">{address.city}, {address.state} {address.pincode}</p>
                            <p className="text-sm text-gray-600">Phone: {address.phone}</p>
                            {address.is_default && (
                              <span className="inline-block mt-2 bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                                Default
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add New Address Button */}
                  <button
                    onClick={() => setShowNewAddressForm(true)}
                    className="w-full py-3 border-2 border-black font-semibold uppercase hover:bg-gray-100 transition-colors"
                  >
                    + Add a New Delivery Address
                  </button>
                </>
              ) : (
                /* New Address Form */
                <form onSubmit={handleAddNewAddress} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold mb-1">First Name *</label>
                      <input
                        type="text"
                        value={newAddressData.first_name}
                        onChange={(e) => setNewAddressData({ ...newAddressData, first_name: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 focus:border-black focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-1">Last Name *</label>
                      <input
                        type="text"
                        value={newAddressData.last_name}
                        onChange={(e) => setNewAddressData({ ...newAddressData, last_name: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 focus:border-black focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-1">Address Line 1 *</label>
                    <input
                      type="text"
                      value={newAddressData.address_line1}
                      onChange={(e) => setNewAddressData({ ...newAddressData, address_line1: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-gray-300 focus:border-black focus:outline-none"
                      placeholder="House no, Building name"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-1">Address Line 2</label>
                    <input
                      type="text"
                      value={newAddressData.address_line2}
                      onChange={(e) => setNewAddressData({ ...newAddressData, address_line2: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-gray-300 focus:border-black focus:outline-none"
                      placeholder="Road name, Area, Colony"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold mb-1">City *</label>
                      <input
                        type="text"
                        value={newAddressData.city}
                        onChange={(e) => setNewAddressData({ ...newAddressData, city: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 focus:border-black focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-1">State *</label>
                      <select
                        value={newAddressData.state}
                        onChange={(e) => setNewAddressData({ ...newAddressData, state: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 focus:border-black focus:outline-none"
                        required
                      >
                        <option value="">Select State</option>
                        <option value="Karnataka">Karnataka</option>
                        <option value="Maharashtra">Maharashtra</option>
                        <option value="Delhi">Delhi</option>
                        <option value="Tamil Nadu">Tamil Nadu</option>
                        <option value="Gujarat">Gujarat</option>
                        <option value="Rajasthan">Rajasthan</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-1">Pincode *</label>
                      <input
                        type="text"
                        value={newAddressData.pincode}
                        onChange={(e) => setNewAddressData({ ...newAddressData, pincode: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 focus:border-black focus:outline-none"
                        maxLength={6}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-1">Phone *</label>
                    <input
                      type="tel"
                      value={newAddressData.phone}
                      onChange={(e) => setNewAddressData({ ...newAddressData, phone: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-gray-300 focus:border-black focus:outline-none"
                      placeholder="+91 00000 00000"
                      required
                    />
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-black text-white font-semibold uppercase hover:bg-gray-800 transition-colors"
                    >
                      Save Address
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowNewAddressForm(false)}
                      className="flex-1 py-3 border-2 border-black font-semibold uppercase hover:bg-gray-100 transition-colors"
                    >
                      Back
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
