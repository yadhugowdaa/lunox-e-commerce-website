'use client'

import { useState, useEffect } from 'react'
import AdminLayout from '@/components/admin/AdminLayout'
import { Plus, Edit2, Trash2, X, ChevronRight } from 'lucide-react'
import { toast } from 'react-toastify'
import axios from 'axios'

interface FooterLink {
    id: number
    section: 'help' | 'company'
    label: string
    path: string
    display_order: number
    is_active: boolean
}

export default function FooterCMSPage() {
    const [links, setLinks] = useState<FooterLink[]>([])
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingLink, setEditingLink] = useState<FooterLink | null>(null)
    const [activeTab, setActiveTab] = useState<'help' | 'company'>('help')

    const [formData, setFormData] = useState({
        section: 'help',
        label: '',
        path: '',
        display_order: 0,
        is_active: true
    })

    useEffect(() => {
        fetchLinks()
    }, [])

    const fetchLinks = async () => {
        try {
            const token = localStorage.getItem('token')
            const response = await axios.get('http://localhost:4000/api/admin/footer', {
                headers: { Authorization: `Bearer ${token}` }
            })
            if (response.data.success) {
                setLinks(response.data.data)
            }
        } catch (error) {
            console.error('Error fetching footer links:', error)
            toast.error('Failed to fetch footer links')
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const token = localStorage.getItem('token')
            const headers = { Authorization: `Bearer ${token}` }

            if (editingLink) {
                await axios.put(`http://localhost:4000/api/admin/footer/${editingLink.id}`, formData, { headers })
                toast.success('Link updated successfully')
            } else {
                await axios.post('http://localhost:4000/api/admin/footer', formData, { headers })
                toast.success('Link created successfully')
            }

            closeModal()
            fetchLinks()
        } catch (error) {
            console.error('Error saving link:', error)
            toast.error('Failed to save link')
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this link?')) return

        try {
            const token = localStorage.getItem('token')
            await axios.delete(`http://localhost:4000/api/admin/footer/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            })

            // Manually update state to remove the deleted link immediately
            setLinks(links.filter(l => l.id !== id))
            toast.success('Link deleted successfully')
        } catch (error) {
            console.error('Error deleting link:', error)
            toast.error('Failed to delete link')
        }
    }

    const openModal = (link?: FooterLink) => {
        if (link) {
            setEditingLink(link)
            setFormData({
                section: link.section,
                label: link.label,
                path: link.path,
                display_order: link.display_order,
                is_active: link.is_active
            })
        } else {
            setEditingLink(null)
            setFormData({
                section: activeTab,
                label: '',
                path: '',
                display_order: links.filter(l => l.section === activeTab).length + 1,
                is_active: true
            })
        }
        setIsModalOpen(true)
    }

    const closeModal = () => {
        setIsModalOpen(false)
        setEditingLink(null)
        setFormData({
            section: 'help',
            label: '',
            path: '',
            display_order: 0,
            is_active: true
        })
    }

    const filteredLinks = links.filter(link => link.section === activeTab)

    return (
        <AdminLayout>
            <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold">Footer Manager</h1>
                    <button
                        onClick={() => openModal()}
                        className="bg-black text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-800"
                    >
                        <Plus size={20} />
                        Add Link
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex gap-4 mb-6 border-b border-gray-200">
                    <button
                        className={`pb-2 px-4 font-medium transition-colors ${activeTab === 'help'
                            ? 'border-b-2 border-black text-black'
                            : 'text-gray-500 hover:text-black'
                            }`}
                        onClick={() => setActiveTab('help')}
                    >
                        Help Section
                    </button>
                    <button
                        className={`pb-2 px-4 font-medium transition-colors ${activeTab === 'company'
                            ? 'border-b-2 border-black text-black'
                            : 'text-gray-500 hover:text-black'
                            }`}
                        onClick={() => setActiveTab('company')}
                    >
                        Company Section
                    </button>
                </div>

                {/* List */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Label</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Path</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredLinks.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                                        No links found in this section.
                                    </td>
                                </tr>
                            ) : (
                                filteredLinks.map((link) => (
                                    <tr key={link.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {link.display_order}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {link.label}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {link.path}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${link.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                }`}>
                                                {link.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => openModal(link)}
                                                className="text-indigo-600 hover:text-indigo-900 mr-4"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(link.id)}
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
                            <h2 className="text-xl font-bold">{editingLink ? 'Edit Link' : 'Add Link'}</h2>
                            <button onClick={closeModal} className="text-gray-500 hover:text-black">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
                                <select
                                    value={formData.section}
                                    onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                                    className="w-full border border-gray-300 rounded-md p-2"
                                >
                                    <option value="help">Help</option>
                                    <option value="company">Company</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Label</label>
                                <input
                                    type="text"
                                    value={formData.label}
                                    onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                                    className="w-full border border-gray-300 rounded-md p-2"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Path</label>
                                <input
                                    type="text"
                                    value={formData.path}
                                    onChange={(e) => setFormData({ ...formData, path: e.target.value })}
                                    className="w-full border border-gray-300 rounded-md p-2"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Display Order</label>
                                <input
                                    type="number"
                                    value={formData.display_order}
                                    onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) })}
                                    className="w-full border border-gray-300 rounded-md p-2"
                                />
                            </div>

                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={formData.is_active}
                                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                    className="h-4 w-4 text-black border-gray-300 rounded"
                                />
                                <label className="ml-2 text-sm text-gray-700">Active</label>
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
