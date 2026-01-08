'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { HiChevronLeft } from 'react-icons/hi'
import { toast } from 'react-toastify'

export default function SettingsPage() {
    const router = useRouter()
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [formData, setFormData] = useState({
        emailNotifications: true,
        orderUpdates: true,
        newsletter: false
    })

    useEffect(() => {
        const userData = localStorage.getItem('user')
        if (!userData) {
            router.push('/login')
            return
        }
        setUser(JSON.parse(userData))
        setLoading(false)
    }, [router])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.checked })
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        // Simulate save
        setTimeout(() => {
            setSaving(false)
            toast.success('Settings saved successfully!')
        }, 500)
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
            <div className="max-w-4xl mx-auto px-4">
                <Link href="/account" className="inline-flex items-center text-sm mb-6 hover:underline">
                    <HiChevronLeft className="h-4 w-4 mr-1" />
                    Back to My Account
                </Link>

                <div className="bg-white rounded-lg shadow-md p-8">
                    <h1 className="text-2xl font-bold uppercase mb-6">ACCOUNT SETTINGS</h1>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div>
                            <h2 className="text-lg font-semibold mb-4">Notifications</h2>
                            <div className="space-y-4">
                                <label className="flex items-center justify-between cursor-pointer p-4 border rounded hover:bg-gray-50">
                                    <div>
                                        <p className="font-semibold">Email Notifications</p>
                                        <p className="text-sm text-gray-600">Receive important updates via email</p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        name="emailNotifications"
                                        checked={formData.emailNotifications}
                                        onChange={handleChange}
                                        className="w-5 h-5"
                                    />
                                </label>

                                <label className="flex items-center justify-between cursor-pointer p-4 border rounded hover:bg-gray-50">
                                    <div>
                                        <p className="font-semibold">Order Updates</p>
                                        <p className="text-sm text-gray-600">Get notified about your order status</p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        name="orderUpdates"
                                        checked={formData.orderUpdates}
                                        onChange={handleChange}
                                        className="w-5 h-5"
                                    />
                                </label>

                                <label className="flex items-center justify-between cursor-pointer p-4 border rounded hover:bg-gray-50">
                                    <div>
                                        <p className="font-semibold">Newsletter</p>
                                        <p className="text-sm text-gray-600">Receive news, promotions and exclusive offers</p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        name="newsletter"
                                        checked={formData.newsletter}
                                        onChange={handleChange}
                                        className="w-5 h-5"
                                    />
                                </label>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={saving}
                            className="px-6 py-3 bg-black text-white font-semibold uppercase hover:bg-gray-800 transition-colors disabled:opacity-50"
                        >
                            {saving ? 'Saving...' : 'Save Settings'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}
