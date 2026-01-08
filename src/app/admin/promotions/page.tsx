'use client'

import { useState, useEffect } from 'react'
import AdminLayout from '@/components/admin/AdminLayout'
import { HiPlus, HiPencil, HiTrash, HiTag } from 'react-icons/hi'
import Link from 'next/link'
import { toast } from 'react-toastify'

export default function PromotionsPage() {
    const [promotions, setPromotions] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [deleteId, setDeleteId] = useState<string | null>(null)

    useEffect(() => {
        // Load from local storage or use mock data
        const storedPromotions = localStorage.getItem('admin_promotions')
        if (storedPromotions) {
            setPromotions(JSON.parse(storedPromotions))
        } else {
            const initialData = [
                {
                    id: '1',
                    name: 'Diwali Sale',
                    code: 'DIWALI20',
                    type: 'percentage_discount',
                    description: '20% off on all orders above ₹1000',
                    is_active: true
                },
                {
                    id: '2',
                    name: 'Big Spender Discount',
                    code: '',
                    type: 'percentage_discount',
                    description: 'Automatic 10% off for cart total > ₹500',
                    is_active: true
                }
            ]
            setPromotions(initialData)
            localStorage.setItem('admin_promotions', JSON.stringify(initialData))
        }
        setLoading(false)
    }, [])

    const confirmDelete = (id: string) => {
        setDeleteId(id)
    }

    const handleDelete = () => {
        if (!deleteId) return

        setPromotions(prev => {
            const updatedPromotions = prev.filter(p => p.id !== deleteId)
            localStorage.setItem('admin_promotions', JSON.stringify(updatedPromotions))
            return updatedPromotions
        })
        toast.success('Promotion deleted successfully')
        setDeleteId(null)
    }

    return (
        <AdminLayout>
            <div className="max-w-6xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Promotions & Offers</h1>
                        <p className="text-gray-600 mt-1">Manage coupons, automatic offers, and discounts</p>
                    </div>
                    <Link
                        href="/admin/promotions/new"
                        className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-black hover:bg-gray-800 transition-colors shadow-sm"
                    >
                        <HiPlus className="w-5 h-5 mr-2" />
                        Create Promotion
                    </Link>
                </div>

                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {promotions.map((promo) => (
                            <div key={promo.id} className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow p-6 flex flex-col h-full">
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${promo.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                        }`}>
                                        {promo.is_active ? 'Active' : 'Inactive'}
                                    </div>
                                    <div className="flex gap-2">
                                        <Link
                                            href={`/admin/promotions/new?id=${promo.id}`}
                                            className="text-gray-400 hover:text-blue-600 transition-colors p-1"
                                        >
                                            <HiPencil className="w-5 h-5" />
                                        </Link>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                confirmDelete(promo.id)
                                            }}
                                            className="text-gray-400 hover:text-red-600 transition-colors p-1"
                                        >
                                            <HiTrash className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>

                                <h3 className="text-lg font-bold text-gray-900 mb-1">{promo.name}</h3>

                                <div className="flex items-center gap-2 mb-3">
                                    <HiTag className="w-4 h-4 text-gray-400" />
                                    <span className="text-sm font-medium text-gray-700">
                                        {promo.code ? (
                                            <span className="font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-800">{promo.code}</span>
                                        ) : (
                                            <span className="italic text-gray-500">Automatic Offer</span>
                                        )}
                                    </span>
                                </div>

                                <p className="text-sm text-gray-600 mb-4 flex-grow">{promo.description}</p>

                                <div className="pt-4 border-t border-gray-100 flex justify-between items-center text-xs text-gray-500">
                                    <span>{promo.type === 'buy_x_get_y' ? 'Buy X Get Y' :
                                        promo.type === 'fixed_amount' ? 'Fixed Amount' : 'Percentage'}</span>
                                    <span>{promo.conditions?.min_cart_value ? `Min ₹${promo.conditions.min_cart_value}` : 'No Min Spend'}</span>
                                </div>
                            </div>
                        ))}

                        {/* Empty State / Add New Card */}
                        <Link
                            href="/admin/promotions/new"
                            className="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center text-gray-400 hover:border-gray-400 hover:text-gray-600 transition-all cursor-pointer min-h-[200px]"
                        >
                            <HiPlus className="w-12 h-12 mb-2" />
                            <span className="font-medium">Create New Promotion</span>
                        </Link>
                    </div>
                )}

                {/* Delete Confirmation Modal */}
                {deleteId && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
                            <h3 className="text-lg font-bold mb-2">Confirm Delete</h3>
                            <p className="text-gray-600 mb-6">Are you sure you want to delete this promotion? This action cannot be undone.</p>
                            <div className="flex justify-end gap-4">
                                <button
                                    onClick={(e) => {
                                        e.preventDefault()
                                        setDeleteId(null)
                                    }}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.preventDefault()
                                        handleDelete()
                                    }}
                                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    )
}
