'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { HiChevronLeft, HiPlus, HiX, HiPencil, HiTrash } from 'react-icons/hi'
import { toast } from 'react-toastify'

interface Address {
    id?: number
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

export default function AddressesPage() {
    const router = useRouter()
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [addresses, setAddresses] = useState<Address[]>([])
    const [showModal, setShowModal] = useState(false)
    const [editingAddress, setEditingAddress] = useState<Address | null>(null)
    const [formData, setFormData] = useState<Address>({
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

    useEffect(() => {
        const userData = localStorage.getItem('user')
        const token = localStorage.getItem('token')

        if (!userData || !token) {
            router.push('/login')
            return
        }
        const parsedUser = JSON.parse(userData)
        setUser(parsedUser)

        // Load addresses from database via API
        fetch('http://localhost:4000/api/addresses', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setAddresses(data.data)
                }
            })
            .catch(err => console.error('Failed to fetch addresses:', err))
            .finally(() => setLoading(false))
    }, [router])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const value = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value
        setFormData({ ...formData, [e.target.name]: value })
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.first_name || !formData.last_name || !formData.address_line1 || !formData.city || !formData.state || !formData.pincode || !formData.phone) {
            toast.error('Please fill in all required fields')
            return
        }

        try {
            const token = localStorage.getItem('token')
            const url = editingAddress && editingAddress.id
                ? `http://localhost:4000/api/addresses/${editingAddress.id}`
                : 'http://localhost:4000/api/addresses'

            const response = await fetch(url, {
                method: editingAddress ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            })

            const data = await response.json()

            if (data.success) {
                // Reload addresses
                const addressesResponse = await fetch('http://localhost:4000/api/addresses', {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
                const addressesData = await addressesResponse.json()
                if (addressesData.success) {
                    setAddresses(addressesData.data)
                }

                toast.success(editingAddress ? 'Address updated successfully!' : 'Address added successfully!')
                setFormData({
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
                setEditingAddress(null)
                setShowModal(false)
            } else {
                throw new Error(data.error || 'Failed to save address')
            }
        } catch (error: any) {
            console.error('Error saving address:', error)
            toast.error(error.message || 'Failed to save address')
        }
    }

    const handleEdit = (address: Address) => {
        setEditingAddress(address)
        setFormData(address)
        setShowModal(true)
    }

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this address?')) return

        try {
            const token = localStorage.getItem('token')
            const response = await fetch(`http://localhost:4000/api/addresses/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            const data = await response.json()

            if (data.success) {
                setAddresses(addresses.filter(addr => addr.id !== id))
                toast.success('Address deleted successfully!')
            } else {
                throw new Error(data.error || 'Failed to delete address')
            }
        } catch (error: any) {
            console.error('Error deleting address:', error)
            toast.error(error.message || 'Failed to delete address')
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
                    <div className="flex items-center justify-between mb-6">
                        <h1 className="text-2xl font-bold uppercase">MY ADDRESSES</h1>
                        <button
                            onClick={() => setShowModal(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-black text-white font-semibold text-sm uppercase hover:bg-gray-800 transition-colors"
                        >
                            <HiPlus className="h-5 w-5" />
                            Add Address
                        </button>
                    </div>

                    {addresses.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-gray-500 text-lg">No saved addresses</p>
                            <p className="text-gray-400 text-sm mt-2">Add a delivery address for faster checkout</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {addresses.map((address) => (
                                <div key={address.id} className="border rounded-lg p-4 relative">
                                    {address.is_default && (
                                        <span className="absolute top-2 right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                                            Default
                                        </span>
                                    )}
                                    <div className="mb-3">
                                        <p className="font-semibold">{address.first_name} {address.last_name}</p>
                                        <p className="text-sm text-gray-600">{address.address_line1}</p>
                                        {address.address_line2 && <p className="text-sm text-gray-600">{address.address_line2}</p>}
                                        <p className="text-sm text-gray-600">{address.city}, {address.state} {address.pincode}</p>
                                        <p className="text-sm text-gray-600">Phone: {address.phone}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleEdit(address)}
                                            className="flex items-center gap-1 px-3 py-1 text-sm border border-black hover:bg-black hover:text-white transition-colors"
                                        >
                                            <HiPencil className="h-4 w-4" />
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => address.id && handleDelete(address.id)}
                                            className="flex items-center gap-1 px-3 py-1 text-sm border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                                        >
                                            <HiTrash className="h-4 w-4" />
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Add/Edit Address Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold">{editingAddress ? 'Edit Address' : 'Add New Address'}</h2>
                                <button
                                    onClick={() => {
                                        setShowModal(false)
                                        setEditingAddress(null)
                                        setFormData({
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
                                    }}
                                    className="text-gray-500 hover:text-black"
                                >
                                    <HiX className="h-6 w-6" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold mb-1">First Name *</label>
                                        <input
                                            type="text"
                                            name="first_name"
                                            value={formData.first_name}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border-2 border-gray-300 focus:border-black focus:outline-none"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold mb-1">Last Name *</label>
                                        <input
                                            type="text"
                                            name="last_name"
                                            value={formData.last_name}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border-2 border-gray-300 focus:border-black focus:outline-none"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-1">Address Line 1 *</label>
                                    <input
                                        type="text"
                                        name="address_line1"
                                        value={formData.address_line1}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border-2 border-gray-300 focus:border-black focus:outline-none"
                                        placeholder="House no, Building name"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold mb-1">Address Line 2</label>
                                    <input
                                        type="text"
                                        name="address_line2"
                                        value={formData.address_line2}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border-2 border-gray-300 focus:border-black focus:outline-none"
                                        placeholder="Road name, Area, Colony"
                                    />
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold mb-1">City *</label>
                                        <input
                                            type="text"
                                            name="city"
                                            value={formData.city}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border-2 border-gray-300 focus:border-black focus:outline-none"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold mb-1">State *</label>
                                        <select
                                            name="state"
                                            value={formData.state}
                                            onChange={handleChange}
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
                                            name="pincode"
                                            value={formData.pincode}
                                            onChange={handleChange}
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
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border-2 border-gray-300 focus:border-black focus:outline-none"
                                        placeholder="+91 00000 00000"
                                        required
                                    />
                                </div>

                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        name="is_default"
                                        checked={formData.is_default}
                                        onChange={handleChange}
                                        className="w-4 h-4"
                                    />
                                    <span className="text-sm">Set as default address</span>
                                </label>

                                <div className="flex gap-4 pt-4">
                                    <button
                                        type="submit"
                                        className="flex-1 py-3 bg-black text-white font-semibold uppercase hover:bg-gray-800 transition-colors"
                                    >
                                        {editingAddress ? 'Update Address' : 'Add Address'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowModal(false)
                                            setEditingAddress(null)
                                        }}
                                        className="flex-1 py-3 border-2 border-black font-semibold uppercase hover:bg-gray-100 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
