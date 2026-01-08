import { Fragment, useEffect, useState } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import { X, Minus, Plus, Trash2, Tag } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useCartStore } from '@/store/cartStore'
import api from '@/lib/api'

interface CartDrawerProps {
    isOpen: boolean
    onClose: () => void
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
    const { items, removeItem, updateQuantity } = useCartStore()
    const [cartDetails, setCartDetails] = useState<any>(null)
    const [loading, setLoading] = useState(false)
    const [upsellProducts, setUpsellProducts] = useState<any[]>([])
    const [nextOffer, setNextOffer] = useState<any>(null)

    useEffect(() => {
        const fetchCartTotals = async () => {
            if (items.length === 0) {
                setCartDetails(null)
                setNextOffer(null)
                setUpsellProducts([])
                return
            }
            setLoading(true)
            try {
                const response = await api.calculateCart(items)
                setCartDetails(response.data.data)
                setNextOffer(response.data.data.nextOffer)

                // Mock Upsell Logic
                const hasPant = items.some(i => i.name.toLowerCase().includes('pant') || i.name.toLowerCase().includes('trouser'))
                const hasShirt = items.some(i => i.name.toLowerCase().includes('shirt'))

                let categoryToRecommend = ''
                if (hasPant && !hasShirt) categoryToRecommend = 'Shirts'
                else if (hasShirt && !hasPant) categoryToRecommend = 'Pants'
                else categoryToRecommend = 'Accessories'

                // In a real app, fetch products by category. Here we just mock it or fetch random.
                // For now, let's just show some static recommendations or fetch "latest"
                // We'll just mock it for visual demonstration as requested
                setUpsellProducts([
                    { id: 101, name: 'Classic White Shirt', price: 1299, image: '/bluorng-assets/cdn/shop/files/DSC08670.jpg?v=1722077579&width=360' },
                    { id: 102, name: 'Denim Jacket', price: 2499, image: '/bluorng-assets/cdn/shop/files/DSC08762.jpg?v=1722077580&width=360' }
                ])

            } catch (error) {
                console.error('Failed to calculate cart:', error)
            } finally {
                setLoading(false)
            }
        }

        if (isOpen) {
            fetchCartTotals()
        }
    }, [items, isOpen])

    return (
        <Transition.Root show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-in-out duration-500"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in-out duration-500"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
                </Transition.Child>

                <div className="fixed inset-0 overflow-hidden">
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
                            <Transition.Child
                                as={Fragment}
                                enter="transform transition ease-in-out duration-500 sm:duration-700"
                                enterFrom="translate-x-full"
                                enterTo="translate-x-0"
                                leave="transform transition ease-in-out duration-500 sm:duration-700"
                                leaveFrom="translate-x-0"
                                leaveTo="translate-x-full"
                            >
                                <Dialog.Panel className="pointer-events-auto w-screen max-w-md">
                                    <div className="flex h-full flex-col overflow-y-scroll bg-white shadow-xl">
                                        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
                                            <div className="flex items-start justify-between">
                                                <Dialog.Title className="text-lg font-medium text-gray-900">
                                                    Shopping Cart
                                                </Dialog.Title>
                                                <div className="ml-3 flex h-7 items-center">
                                                    <button
                                                        type="button"
                                                        className="relative -m-2 p-2 text-gray-400 hover:text-gray-500"
                                                        onClick={onClose}
                                                    >
                                                        <span className="absolute -inset-0.5" />
                                                        <span className="sr-only">Close panel</span>
                                                        <X className="h-6 w-6" aria-hidden="true" />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Progress Meter */}
                                            {nextOffer && items.length > 0 && (
                                                <div className="mt-6 mb-4">
                                                    <p className="text-sm font-medium text-green-600 mb-2">
                                                        {nextOffer.message}
                                                    </p>
                                                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                                                        <div
                                                            className="bg-green-600 h-2.5 rounded-full transition-all duration-500"
                                                            style={{ width: `${nextOffer.percentage}%` }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="mt-8">
                                                <div className="flow-root">
                                                    {items.length === 0 ? (
                                                        <div className="text-center py-12">
                                                            <p className="text-gray-500">Your cart is empty</p>
                                                            <button
                                                                onClick={onClose}
                                                                className="mt-4 text-indigo-600 hover:text-indigo-500 font-medium"
                                                            >
                                                                Continue Shopping
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <ul role="list" className="-my-6 divide-y divide-gray-200">
                                                            {items.map((item) => (
                                                                <li key={`${item.id}-${item.size}`} className="flex py-6">
                                                                    <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                                                                        {item.image && (
                                                                            <Image
                                                                                src={item.image}
                                                                                alt={item.name}
                                                                                width={96}
                                                                                height={96}
                                                                                className="h-full w-full object-cover object-center"
                                                                            />
                                                                        )}
                                                                    </div>

                                                                    <div className="ml-4 flex flex-1 flex-col">
                                                                        <div>
                                                                            <div className="flex justify-between text-base font-medium text-gray-900">
                                                                                <h3>
                                                                                    <Link href={`/products/${item.id}`}>{item.name}</Link>
                                                                                </h3>
                                                                                <p className="ml-4">₹{item.price.toLocaleString()}</p>
                                                                            </div>
                                                                            {item.size && (
                                                                                <p className="mt-1 text-sm text-gray-500">Size: {item.size}</p>
                                                                            )}
                                                                        </div>
                                                                        <div className="flex flex-1 items-end justify-between text-sm">
                                                                            <div className="flex items-center border rounded-md">
                                                                                <button
                                                                                    onClick={() => updateQuantity(item.id, item.size, item.quantity - 1)}
                                                                                    className="p-1 hover:bg-gray-100"
                                                                                >
                                                                                    <Minus className="h-4 w-4" />
                                                                                </button>
                                                                                <span className="px-2">{item.quantity}</span>
                                                                                <button
                                                                                    onClick={() => updateQuantity(item.id, item.size, item.quantity + 1)}
                                                                                    className="p-1 hover:bg-gray-100"
                                                                                >
                                                                                    <Plus className="h-4 w-4" />
                                                                                </button>
                                                                            </div>

                                                                            <button
                                                                                type="button"
                                                                                onClick={() => removeItem(item.id, item.size)}
                                                                                className="font-medium text-indigo-600 hover:text-indigo-500"
                                                                            >
                                                                                Remove
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                </li>
                                                            ))}

                                                            {/* Display Free Items */}
                                                            {cartDetails?.freeItems?.map((item: any, idx: number) => (
                                                                <li key={`free-${idx}`} className="flex py-6 bg-green-50 px-4 -mx-4">
                                                                    <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border border-green-200">
                                                                        <div className="h-full w-full bg-green-100 flex items-center justify-center text-green-600 text-xs text-center p-2">
                                                                            Free Gift
                                                                        </div>
                                                                    </div>
                                                                    <div className="ml-4 flex flex-1 flex-col justify-center">
                                                                        <div className="flex justify-between text-base font-medium text-green-700">
                                                                            <h3>Free Product (ID: {item.productId})</h3>
                                                                            <p className="ml-4">₹0</p>
                                                                        </div>
                                                                        <p className="mt-1 text-sm text-green-600">Qty: {item.quantity}</p>
                                                                        <div className="mt-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                                                            PROMOTION APPLIED
                                                                        </div>
                                                                    </div>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Smart Upsell Section */}
                                            {items.length > 0 && upsellProducts.length > 0 && (
                                                <div className="mt-10 border-t border-gray-100 pt-6">
                                                    <h3 className="text-sm font-medium text-gray-900 mb-4">You might also like</h3>
                                                    <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                                                        {upsellProducts.map((product) => (
                                                            <div key={product.id} className="flex-shrink-0 w-32 group cursor-pointer">
                                                                <div className="aspect-[3/4] w-full overflow-hidden rounded-md bg-gray-100 mb-2">
                                                                    <img
                                                                        src={product.image}
                                                                        alt={product.name}
                                                                        className="h-full w-full object-cover object-center group-hover:opacity-75"
                                                                    />
                                                                </div>
                                                                <h4 className="text-xs font-medium text-gray-900 truncate">{product.name}</h4>
                                                                <p className="text-xs text-gray-500">₹{product.price.toLocaleString()}</p>
                                                                <button className="mt-2 w-full text-xs bg-black text-white py-1.5 rounded hover:bg-gray-800 transition-colors">
                                                                    Add to Cart
                                                                </button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {items.length > 0 && (
                                            <div className="border-t border-gray-200 px-4 py-6 sm:px-6">
                                                <div className="flex justify-between text-base font-medium text-gray-900">
                                                    <p>Subtotal</p>
                                                    <p>₹{cartDetails?.subtotal?.toLocaleString() || '0'}</p>
                                                </div>

                                                {cartDetails?.discount > 0 && (
                                                    <div className="flex justify-between text-base font-medium text-green-600 mt-2">
                                                        <p>Discount</p>
                                                        <p>-₹{cartDetails.discount.toLocaleString()}</p>
                                                    </div>
                                                )}

                                                <div className="flex justify-between text-lg font-bold text-gray-900 mt-4">
                                                    <p>Total</p>
                                                    <p>₹{cartDetails?.total?.toLocaleString() || '0'}</p>
                                                </div>

                                                {/* Applied Offers List */}
                                                {cartDetails?.appliedOffers?.length > 0 && (
                                                    <div className="mt-4 space-y-2">
                                                        {cartDetails.appliedOffers.map((offer: any, idx: number) => (
                                                            <div key={idx} className="flex items-center text-sm text-green-600 bg-green-50 p-2 rounded">
                                                                <Tag className="h-4 w-4 mr-2" />
                                                                <span>{offer.name}: {offer.description}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                <p className="mt-0.5 text-sm text-gray-500">
                                                    Shipping and taxes calculated at checkout.
                                                </p>
                                                <div className="mt-6">
                                                    <Link
                                                        href="/checkout"
                                                        className="flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-6 py-3 text-base font-medium text-white shadow-sm hover:bg-indigo-700"
                                                        onClick={onClose}
                                                    >
                                                        Checkout
                                                    </Link>
                                                </div>
                                                <div className="mt-6 flex justify-center text-center text-sm text-gray-500">
                                                    <p>
                                                        or{' '}
                                                        <button
                                                            type="button"
                                                            className="font-medium text-indigo-600 hover:text-indigo-500"
                                                            onClick={onClose}
                                                        >
                                                            Continue Shopping
                                                            <span aria-hidden="true"> &rarr;</span>
                                                        </button>
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </Dialog.Panel>
                            </Transition.Child>
                        </div>
                    </div>
                </div>
            </Dialog>
        </Transition.Root>
    )
}
