'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { HiChevronLeft } from 'react-icons/hi'
import { toast } from 'react-toastify'

export default function ProfilePage() {
    const router = useRouter()
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [editing, setEditing] = useState(false)
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        phone: ''
    })

    useEffect(() => {
        const userData = localStorage.getItem('user')
        if (!userData) {
            router.push('/login')
            return
        }
        const parsedUser = JSON.parse(userData)
        setUser(parsedUser)
        setFormData({
            first_name: parsedUser.first_name || '',
            last_name: parsedUser.last_name || '',
            email: parsedUser.email || '',
            phone: parsedUser.phone || ''
        })
        setLoading(false)
    }, [router])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        // Update local storage
        const updatedUser = { ...user, ...formData }
        setUser(updatedUser)
        localStorage.setItem('user', JSON.stringify(updatedUser))
        setEditing(false)
        toast.success('Profile updated successfully!')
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
                    <div className="flex items-center justify-between mb-6">
                        <h1 className="text-2xl font-bold uppercase">MY PROFILE</h1>
                        {!editing && (
                            <button
                                onClick={() => setEditing(true)}
                                className="px-4 py-2 bg-black text-white font-semibold text-sm uppercase hover:bg-gray-800 transition-colors"
                            >
                                Edit Profile
                            </button>
                        )}
                    </div>

                    {editing ? (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-semibold mb-2">First Name</label>
                                    <input
                                        type="text"
                                        name="first_name"
                                        value={formData.first_name}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 border-2 border-gray-300 focus:border-black focus:outline-none"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-2">Last Name</label>
                                    <input
                                        type="text"
                                        name="last_name"
                                        value={formData.last_name}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 border-2 border-gray-300 focus:border-black focus:outline-none"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-2">Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border-2 border-gray-300 focus:border-black focus:outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-2">Phone</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border-2 border-gray-300 focus:border-black focus:outline-none"
                                    placeholder="+91 00000 00000"
                                />
                            </div>

                            <div className="flex gap-4">
                                <button
                                    type="submit"
                                    className="px-6 py-3 bg-black text-white font-semibold uppercase hover:bg-gray-800 transition-colors"
                                >
                                    Save Changes
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setEditing(false)}
                                    className="px-6 py-3 border-2 border-black font-semibold uppercase hover:bg-gray-100 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="space-y-4">
                            <div className="border-b pb-4">
                                <p className="text-sm text-gray-600 mb-1">Name</p>
                                <p className="font-semibold">{user?.first_name} {user?.last_name}</p>
                            </div>
                            <div className="border-b pb-4">
                                <p className="text-sm text-gray-600 mb-1">Email</p>
                                <p className="font-semibold">{user?.email}</p>
                            </div>
                            <div className="border-b pb-4">
                                <p className="text-sm text-gray-600 mb-1">Phone</p>
                                <p className="font-semibold">{user?.phone || 'Not provided'}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
