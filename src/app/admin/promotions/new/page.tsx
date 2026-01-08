'use client'

import { useState, useEffect } from 'react'
import AdminLayout from '@/components/admin/AdminLayout'
import { useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'react-toastify'
import { HiArrowLeft } from 'react-icons/hi'

export default function NewPromotionPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const promotionId = searchParams.get('id')
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        code: '',
        type: 'percentage_discount',
        conditions: {
            min_cart_value: 0,
            min_quantity: 0,
            required_product_ids: []
        },
        actions: {
            discount_percent: 0,
            discount_amount: 0,
            free_product_id: '',
            free_product_quantity: 1,
            free_product_name: '',
            free_product_image: ''
        },
        start_date: '',
        end_date: '',
        is_active: true
    })

    useEffect(() => {
        if (promotionId) {
            const storedPromotions = localStorage.getItem('admin_promotions')
            if (storedPromotions) {
                const promotions = JSON.parse(storedPromotions)
                const promo = promotions.find((p: any) => p.id === promotionId)
                if (promo) {
                    setFormData(prev => ({ ...prev, ...promo }))
                }
            }
        }
    }, [promotionId])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            const storedPromotions = localStorage.getItem('admin_promotions')
            let promotions = storedPromotions ? JSON.parse(storedPromotions) : []

            if (promotionId) {
                promotions = promotions.map((p: any) => p.id === promotionId ? { ...formData, id: promotionId } : p)
            } else {
                const newId = Date.now().toString()
                promotions.push({ ...formData, id: newId })
            }

            localStorage.setItem('admin_promotions', JSON.stringify(promotions))
            toast.success(`Promotion ${promotionId ? 'updated' : 'created'} successfully!`)
            router.push('/admin/promotions')
        } catch (error) {
            console.error('Error saving promotion:', error)
            toast.error('Failed to save promotion')
        } finally {
            setLoading(false)
        }
    }

    return (
        <AdminLayout>
            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center text-gray-600 hover:text-gray-900 mb-4 transition-colors"
                    >
                        <HiArrowLeft className="w-5 h-5 mr-1" />
                        Back to Promotions
                    </button>
                    <h1 className="text-2xl font-bold text-gray-900">Create New Promotion</h1>
                    <p className="text-gray-600 mt-1">Define a new discount rule or coupon code</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Information Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">Basic Information</h2>
                        <div className="grid grid-cols-1 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Promotion Name</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                    placeholder="e.g. Summer Sale 2024"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description (Customer Facing)</label>
                                <textarea
                                    rows={3}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                    placeholder="e.g. Get 20% off on all summer essentials"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Coupon Code (Optional)</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. SAVE20"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent transition-all uppercase"
                                        value={formData.code}
                                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                    />
                                    <p className="mt-1 text-xs text-gray-500">Leave empty for automatic offer applied at cart.</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Promotion Type</label>
                                    <select
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    >
                                        <option value="percentage_discount">Percentage Discount</option>
                                        <option value="fixed_amount">Fixed Amount Off</option>
                                        <option value="buy_x_get_y">Buy X Get Y (Free Item)</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Conditions Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">Conditions (Rules)</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Cart Value (₹)</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-2 text-gray-500">₹</span>
                                    <input
                                        type="number"
                                        className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                        value={formData.conditions.min_cart_value}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            conditions: { ...formData.conditions, min_cart_value: Number(e.target.value) }
                                        })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Quantity (Items)</label>
                                <input
                                    type="number"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                    value={formData.conditions.min_quantity}
                                    onChange={(e) => setFormData({
                                        ...formData,
                                        conditions: { ...formData.conditions, min_quantity: Number(e.target.value) }
                                    })}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Actions Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">Actions (Rewards)</h2>
                        <div className="grid grid-cols-1 gap-6">
                            {formData.type === 'percentage_discount' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Discount Percentage (%)</label>
                                    <input
                                        type="number"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                        value={formData.actions.discount_percent}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            actions: { ...formData.actions, discount_percent: Number(e.target.value) }
                                        })}
                                    />
                                </div>
                            )}

                            {formData.type === 'fixed_amount' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Discount Amount (₹)</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-2 text-gray-500">₹</span>
                                        <input
                                            type="number"
                                            className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                            value={formData.actions.discount_amount}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                actions: { ...formData.actions, discount_amount: Number(e.target.value) }
                                            })}
                                        />
                                    </div>
                                </div>
                            )}

                            {formData.type === 'buy_x_get_y' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Free Product ID</label>
                                        <input
                                            type="text"
                                            placeholder="Enter Product UUID"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                            value={formData.actions.free_product_id}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                actions: { ...formData.actions, free_product_id: e.target.value }
                                            })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Product Name (Display)</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Free T-Shirt"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                            value={(formData.actions as any).free_product_name || ''}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                actions: { ...formData.actions, free_product_name: e.target.value } as any
                                            })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Product Image URL</label>
                                        <input
                                            type="text"
                                            placeholder="https://..."
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                            value={(formData.actions as any).free_product_image || ''}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                actions: { ...formData.actions, free_product_image: e.target.value } as any
                                            })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                                        <input
                                            type="number"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                            value={formData.actions.free_product_quantity}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                actions: { ...formData.actions, free_product_quantity: Number(e.target.value) }
                                            })}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex items-center justify-end gap-4 pt-4">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-8 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Creating...' : 'Create Promotion'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    )
}
