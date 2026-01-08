'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import axios from 'axios'
import { toast } from 'react-toastify'

interface SectionForm {
    title: string
    subtitle: string
    description: string
    media_url: string
    media_type: 'image' | 'video'
    background_color: string
    button_text: string
    button_link: string
    layout_type: string
    position: string
    display_order: number
    is_active: boolean
}

export default function SectionFormPage() {
    const router = useRouter()
    const params = useParams()
    const isEdit = params?.id && params.id !== 'new'

    const [loading, setLoading] = useState(isEdit)
    const [saving, setSaving] = useState(false)
    const [formData, setFormData] = useState<SectionForm>({
        title: '',
        subtitle: '',
        description: '',
        media_url: '',
        media_type: 'image',
        background_color: '#ffffff',
        button_text: '',
        button_link: '',
        layout_type: 'full-width',
        position: 'before-latest',
        display_order: 0,
        is_active: true
    })

    useEffect(() => {
        if (isEdit) {
            fetchSection()
        }
    }, [isEdit])

    const fetchSection = async () => {
        try {
            const token = localStorage.getItem('token')
            const response = await axios.get(`http://localhost:4000/api/admin/sections/${params.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            })

            if (response.data.success) {
                setFormData(response.data.data)
            }
        } catch (error) {
            console.error('Error fetching section:', error)
            toast.error('Failed to load section')
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)

        try {
            const token = localStorage.getItem('token')
            const url = isEdit
                ? `http://localhost:4000/api/admin/sections/${params.id}`
                : 'http://localhost:4000/api/admin/sections'

            const method = isEdit ? 'put' : 'post'

            await axios[method](url, formData, {
                headers: { Authorization: `Bearer ${token}` }
            })

            toast.success(`Section ${isEdit ? 'updated' : 'created'} successfully`)
            router.push('/admin/homepage-sections')
        } catch (error) {
            console.error('Error saving section:', error)
            toast.error(`Failed to ${isEdit ? 'update' : 'create'} section`)
        } finally {
            setSaving(false)
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
        }))
    }

    if (loading) {
        return <div className="flex items-center justify-center h-64">Loading...</div>
    }

    return (
        <div className="max-w-4xl">
            <h1 className="text-2xl font-bold mb-6">{isEdit ? 'Edit' : 'Create'} Section</h1>

            <form onSubmit={handleSubmit} className="bg-white shadow-sm p-6 space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-black"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Subtitle</label>
                        <input
                            type="text"
                            name="subtitle"
                            value={formData.subtitle}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-black"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-black"
                    />
                </div>

                {/* Media */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Media Type</label>
                        <select
                            name="media_type"
                            value={formData.media_type}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-black"
                        >
                            <option value="image">Image</option>
                            <option value="video">Video</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            {formData.media_type === 'image' ? 'Image' : 'Video'} URL
                        </label>
                        <input
                            type="text"
                            name="media_url"
                            value={formData.media_url}
                            onChange={handleChange}
                            placeholder="https://..."
                            className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-black"
                        />
                    </div>
                </div>

                {/* Layout & Position */}
                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Layout Type</label>
                        <select
                            name="layout_type"
                            value={formData.layout_type}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-black"
                        >
                            <option value="full-width">Full Width Image</option>
                            <option value="split-left">Split (Image Left)</option>
                            <option value="split-right">Split (Image Right)</option>
                            <option value="text-only">Text Only</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
                        <select
                            name="position"
                            value={formData.position}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-black"
                        >
                            <option value="before-latest">Before Latest Drop</option>
                            <option value="between">Between Sections</option>
                            <option value="after-more">After More From Lunox</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Display Order</label>
                        <input
                            type="number"
                            name="display_order"
                            value={formData.display_order}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-black"
                        />
                    </div>
                </div>

                {/* Button */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Button Text</label>
                        <input
                            type="text"
                            name="button_text"
                            value={formData.button_text}
                            onChange={handleChange}
                            placeholder="Shop Now"
                            className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-black"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Button Link</label>
                        <input
                            type="text"
                            name="button_link"
                            value={formData.button_link}
                            onChange={handleChange}
                            placeholder="/collections/new-in"
                            className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-black"
                        />
                    </div>
                </div>

                {/* Background Color */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Background Color</label>
                        <input
                            type="color"
                            name="background_color"
                            value={formData.background_color}
                            onChange={handleChange}
                            className="w-full h-10 px-1 py-1 border border-gray-300"
                        />
                    </div>
                    <div className="flex items-end">
                        <label className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                name="is_active"
                                checked={formData.is_active}
                                onChange={handleChange}
                                className="w-4 h-4"
                            />
                            <span className="text-sm font-medium text-gray-700">Active</span>
                        </label>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end space-x-4 pt-4">
                    <button
                        type="button"
                        onClick={() => router.push('/admin/homepage-sections')}
                        className="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className="px-4 py-2 bg-black text-white hover:bg-gray-800 disabled:opacity-50"
                    >
                        {saving ? 'Saving...' : isEdit ? 'Update Section' : 'Create Section'}
                    </button>
                </div>
            </form>
        </div>
    )
}
