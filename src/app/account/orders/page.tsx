'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { HiChevronLeft } from 'react-icons/hi'

interface OrderItem {
    id: number
    product_name: string
    quantity: number
    price: number
    size?: string
    color?: string
}

interface Order {
    id: number
    order_number: string
    total_amount: number
    status: string
    payment_status: string
    created_at: string
    items: OrderItem[]
}

export default function OrdersPage() {
    const router = useRouter()
    const [user, setUser] = useState<any>(null)
    const [orders, setOrders] = useState<Order[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const userData = localStorage.getItem('user')
        const token = localStorage.getItem('token')

        if (!userData || !token) {
            router.push('/login')
            return
        }

        const parsedUser = JSON.parse(userData)
        setUser(parsedUser)

        // Fetch orders
        fetch(`http://localhost:4000/api/orders?user_id=${parsedUser.id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setOrders(data.data)
                }
            })
            .catch(err => console.error('Failed to fetch orders:', err))
            .finally(() => setLoading(false))
    }, [router])

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'delivered':
            case 'completed':
                return 'bg-green-100 text-green-800'
            case 'processing':
            case 'shipped':
                return 'bg-blue-100 text-blue-800'
            case 'pending':
                return 'bg-yellow-100 text-yellow-800'
            case 'cancelled':
                return 'bg-red-100 text-red-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-6xl mx-auto px-4">
                <Link href="/account" className="inline-flex items-center text-sm mb-6 hover:underline">
                    <HiChevronLeft className="h-4 w-4 mr-1" />
                    Back to My Account
                </Link>

                <div className="bg-white rounded-lg shadow-md p-8">
                    <h1 className="text-2xl font-bold uppercase mb-6">MY ORDERS</h1>

                    {orders.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-gray-500 text-lg">No orders yet</p>
                            <p className="text-gray-400 text-sm mt-2">Start shopping to see your orders here</p>
                            <Link
                                href="/"
                                className="inline-block mt-6 px-6 py-3 bg-black text-white font-semibold uppercase hover:bg-gray-800 transition-colors"
                            >
                                Start Shopping
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {orders.map((order) => (
                                <div key={order.id} className="border rounded-lg p-6">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <p className="font-bold text-lg">Order #{order.order_number}</p>
                                            <p className="text-sm text-gray-600">
                                                Placed on {new Date(order.created_at).toLocaleDateString('en-IN', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </p>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                                            {order.status.toUpperCase()}
                                        </span>
                                    </div>

                                    <div className="space-y-3 mb-4">
                                        {order.items && order.items.map((item: any) => (
                                            <div key={item.id} className="flex items-center justify-between py-2 border-b last:border-0">
                                                <div>
                                                    <p className="font-semibold">{item.product_name}</p>
                                                    <p className="text-sm text-gray-600">
                                                        {item.size && `Size: ${item.size}`} {item.color && `• Color: ${item.color}`}
                                                    </p>
                                                    <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                                                </div>
                                                <p className="font-semibold">₹{parseFloat(item.price).toLocaleString()}</p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex items-center justify-between pt-3 border-t">
                                        <div className="text-sm text-gray-600">
                                            Payment: <span className="font-semibold">{order.payment_status}</span>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm text-gray-600">Total Amount</p>
                                            <p className="text-xl font-bold">₹{parseFloat(order.total_amount).toLocaleString()}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
