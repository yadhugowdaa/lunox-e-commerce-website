'use client'

import { useState, useEffect } from 'react'
import AdminLayout from '@/components/admin/AdminLayout'
import { Plus, Trash2, X } from 'lucide-react'
import { toast } from 'react-toastify'
import axios from 'axios'

interface Attribute {
    id: number
    name: string
    slug: string
    description: string
    is_active: boolean
}

export default function AttributesPage() {
    const [activeTab, setActiveTab] = useState<'categories' | 'collections'>('categories')
    const [items, setItems] = useState<Attribute[]>([])
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        description: ''
    })

    useEffect(() => {
        fetchItems()
    }, [activeTab])

    const fetchItems = async () => {
        try {
            const token = localStorage.getItem('token')
            const endpoint = activeTab === 'categories' ? 'categories' : 'collections'
            const response = await axios.get(`http://localhost:4000/api/attributes/${endpoint}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            if (response.data.success) {
                setItems(response.data.data)
            }
        } catch (error) {
            console.error(`Error fetching ${activeTab}:`, error)
            toast.error(`Failed to fetch ${activeTab}`)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const token = localStorage.getItem('token')
            const endpoint = activeTab === 'categories' ? 'categories' : 'collections'

            await axios.post(`http://localhost:4000/api/attributes/${endpoint}`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            })

            toast.success(`${activeTab === 'categories' ? 'Category' : 'Collection'} created successfully`)
            closeModal()
            fetchItems()
        } catch (error: any) {
            console.error('Error creating item:', error)
            toast.error(error.response?.data?.error || 'Failed to create item')
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this item?')) return

        try {
            const token = localStorage.getItem('token')
            const endpoint = activeTab === 'categories' ? 'categories' : 'collections'

            await axios.delete(`http://localhost:4000/api/attributes/${endpoint}/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            })

            toast.success('Item deleted successfully')
            fetchItems()
        } catch (error) {
            console.error('Error deleting item:', error)
            toast.error('Failed to delete item')
        }
    }

    const closeModal = () => {
        setIsModalOpen(false)
        setFormData({ name: '', description: '' })
    }

    return (
        <AdminLayout>
            <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold capitalize">{activeTab} Manager</h1>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-black text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-800"
                    >
                        <Plus size={20} />
                        Add {activeTab === 'categories' ? 'Category' : 'Collection'}
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex gap-4 mb-6 border-b border-gray-200">
                    <button
                        className={`pb-2 px-4 font-medium transition-colors ${activeTab === 'categories'
                                ? 'border-b-2 border-black text-black'
                                : 'text-gray-500 hover:text-black'
                            }`}
                        onClick={() => setActiveTab('categories')}
                    >
                        Categories
                    </button>
                    <button
                        className={`pb-2 px-4 font-medium transition-colors ${activeTab === 'collections'
                                ? 'border-b-2 border-black text-black'
                                : 'text-gray-500 hover:text-black'
                            }`}
                        onClick={() => setActiveTab('collections')}
                    >
                        Collections
                    </button>
                </div>

                {/* List */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Slug</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {items.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-4 text-center text-gray-500">
                                        No {activeTab} found.
                                    </td>
                                </tr>
                            ) : (
                                items.map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {item.name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {item.slug}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">
                                            {item.description}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => handleDelete(item.id)}
                                                className="text-red-600 hover:text-red-900"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">Add {activeTab === 'categories' ? 'Category' : 'Collection'}</h2>
                            <button onClick={closeModal} className="text-gray-500 hover:text-black">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full border border-gray-300 rounded-md p-2"
                                    required
                                    placeholder={`e.g., ${activeTab === 'categories' ? 'T-Shirts' : 'Summer 2025'}`}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full border border-gray-300 rounded-md p-2"
                                    rows={3}
                                />
                            </div>

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800"
                                >
                                    Save
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    )
}
