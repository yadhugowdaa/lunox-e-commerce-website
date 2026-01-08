'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { HiPlus, HiTrash } from 'react-icons/hi'
import AdminLayout from '@/components/admin/AdminLayout'

interface Section {
    id?: number
    title: string
    subtitle: string
    description: string
    media_url: string
    media_type: 'image' | 'video'
    background_color: string
    button_text: string
    button_link: string
    layout_type: 'full-width' | 'split-left' | 'split-right' | 'text-only' | 'marquee'
    position: 'between'
    display_order: number
    is_active: boolean
    text_color: string
    font_family: string
}

export default function HomepageSectionsPage() {
    const [sections, setSections] = useState<Section[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        fetchSections()
    }, [])

    const fetchSections = async () => {
        try {
            const token = localStorage.getItem('token')
            const response = await axios.get('http://localhost:4000/api/admin/sections', {
                headers: { Authorization: `Bearer ${token}` }
            })

            if (response.data.success) {
                setSections(response.data.data)
            }
        } catch (error) {
            console.error('Error fetching sections:', error)
            toast.error('Failed to load sections')
        } finally {
            setLoading(false)
        }
    }

    const addNewSection = () => {
        const newSection: Section = {
            title: '',
            subtitle: '',
            description: '',
            media_url: '',
            media_type: 'image',
            background_color: '#ffffff',
            button_text: '',
            button_link: '',
            layout_type: 'full-width',
            position: 'between',
            display_order: sections.length,
            is_active: true,
            text_color: '#000000',
            font_family: 'Inter, sans-serif'
        }
        setSections([...sections, newSection])
    }

    const updateSection = (index: number, field: keyof Section, value: any) => {
        const updated = [...sections]
        updated[index] = { ...updated[index], [field]: value }
        setSections(updated)
    }

    const deleteSection = async (index: number) => {
        const section = sections[index]

        if (section.id) {
            if (!confirm('Are you sure you want to delete this section?')) return

            try {
                const token = localStorage.getItem('token')
                await axios.delete(`http://localhost:4000/api/admin/sections/${section.id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                })
                toast.success('Section deleted successfully')
            } catch (error) {
                console.error('Error deleting section:', error)
                toast.error('Failed to delete section')
                return
            }
        }

        const updated = sections.filter((_, i) => i !== index)
        setSections(updated)
    }

    const saveAllSections = async () => {
        setSaving(true)

        try {
            const token = localStorage.getItem('token')

            for (const section of sections) {
                if (section.id) {
                    // Update existing
                    await axios.put(
                        `http://localhost:4000/api/admin/sections/${section.id}`,
                        section,
                        { headers: { Authorization: `Bearer ${token}` } }
                    )
                } else {
                    // Create new
                    const response = await axios.post(
                        'http://localhost:4000/api/admin/sections',
                        section,
                        { headers: { Authorization: `Bearer ${token}` } }
                    )
                    // Update with returned ID
                    section.id = response.data.data.id
                }
            }

            toast.success('All sections saved successfully!')
            fetchSections() // Refresh to get latest data
        } catch (error: any) {
            console.error('Error saving sections:', error)
            toast.error(error.response?.data?.message || 'Failed to save sections')
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-64">Loading...</div>
            </AdminLayout>
        )
    }

    return (
        <AdminLayout>
            <div className="max-w-6xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold">Homepage Sections</h1>
                    <p className="text-gray-600 mt-1">Manage custom content sections on your homepage</p>
                </div>

                <div className="space-y-6">
                    {sections.map((section, index) => (
                        <div key={index} className="bg-white rounded-lg shadow p-6">
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-lg font-semibold">Section {index + 1}</h3>
                                <button
                                    onClick={() => deleteSection(index)}
                                    className="text-red-600 hover:text-red-800"
                                >
                                    <HiTrash className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                {/* Title & Subtitle */}
                                <div>
                                    <label className="block text-sm font-medium mb-1">Title</label>
                                    <input
                                        type="text"
                                        value={section.title}
                                        onChange={(e) => updateSection(index, 'title', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-black"
                                        placeholder="Section Title"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Subtitle</label>
                                    <input
                                        type="text"
                                        value={section.subtitle}
                                        onChange={(e) => updateSection(index, 'subtitle', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-black"
                                        placeholder="Section Subtitle"
                                    />
                                </div>

                                {/* Description */}
                                <div className="col-span-2">
                                    <label className="block text-sm font-medium mb-1">Description</label>
                                    <textarea
                                        value={section.description}
                                        onChange={(e) => updateSection(index, 'description', e.target.value)}
                                        rows={2}
                                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-black"
                                        placeholder="Section description..."
                                    />
                                </div>

                                {/* Layout & Position */}
                                <div>
                                    <label className="block text-sm font-medium mb-1">Layout Style</label>
                                    <select
                                        value={section.layout_type}
                                        onChange={(e) => updateSection(index, 'layout_type', e.target.value as any)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-black"
                                    >
                                        <option value="full-width">Full Width (Image + Text Overlay)</option>
                                        <option value="split-left">Split Left (Image Left, Text Right)</option>
                                        <option value="split-right">Split Right (Text Left, Image Right)</option>
                                        <option value="text-only">Text Only (Centered)</option>
                                        <option value="marquee">Marquee (Scrolling Text)</option>
                                    </select>
                                </div>

                                {/* Position - Always Between Sections */}
                                <div>
                                    <label className="block text-sm font-medium mb-1">Position</label>
                                    <select
                                        value={section.position}
                                        disabled
                                        className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
                                    >
                                        <option value="between">Between Sections</option>
                                    </select>
                                </div>

                                {/* Media URL - Hide for Text Only and Marquee */}
                                {section.layout_type !== 'text-only' && section.layout_type !== 'marquee' && (
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium mb-1">Media URL (Image or Video)</label>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={section.media_url}
                                                onChange={(e) => updateSection(index, 'media_url', e.target.value)}
                                                className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-black"
                                                placeholder="https://..."
                                            />
                                            <select
                                                value={section.media_type}
                                                onChange={(e) => updateSection(index, 'media_type', e.target.value as 'image' | 'video')}
                                                className="w-32 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-black"
                                            >
                                                <option value="image">Image</option>
                                                <option value="video">Video</option>
                                            </select>
                                        </div>
                                    </div>
                                )}

                                {/* Colors & Fonts */}
                                <div>
                                    <label className="block text-sm font-medium mb-1">Background Color</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="color"
                                            value={section.background_color}
                                            onChange={(e) => updateSection(index, 'background_color', e.target.value)}
                                            className="h-10 w-10 rounded border border-gray-300 cursor-pointer"
                                        />
                                        <input
                                            type="text"
                                            value={section.background_color}
                                            onChange={(e) => updateSection(index, 'background_color', e.target.value)}
                                            className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-black uppercase"
                                            placeholder="#FFFFFF"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-1">Text Color</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="color"
                                            value={section.text_color || '#000000'}
                                            onChange={(e) => updateSection(index, 'text_color', e.target.value)}
                                            className="h-10 w-10 rounded border border-gray-300 cursor-pointer"
                                        />
                                        <input
                                            type="text"
                                            value={section.text_color || '#000000'}
                                            onChange={(e) => updateSection(index, 'text_color', e.target.value)}
                                            className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-black uppercase"
                                            placeholder="#000000"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-1">Font Family</label>
                                    <select
                                        value={section.font_family || 'Inter, sans-serif'}
                                        onChange={(e) => updateSection(index, 'font_family', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-black"
                                    >
                                        <option value="Inter, sans-serif">Inter (Default)</option>
                                        <option value="Playfair Display, serif">Playfair Display</option>
                                        <option value="Montserrat, sans-serif">Montserrat</option>
                                        <option value="Lato, sans-serif">Lato</option>
                                        <option value="Open Sans, sans-serif">Open Sans</option>
                                    </select>
                                </div>

                                {/* Button - Hide for Marquee */}
                                {section.layout_type !== 'marquee' && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-medium mb-1">Button Text</label>
                                            <input
                                                type="text"
                                                value={section.button_text}
                                                onChange={(e) => updateSection(index, 'button_text', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-black"
                                                placeholder="e.g. SHOP NOW"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium mb-1">Button Link</label>
                                            <input
                                                type="text"
                                                value={section.button_link}
                                                onChange={(e) => updateSection(index, 'button_link', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-black"
                                                placeholder="e.g. /collections/all"
                                            />
                                        </div>
                                    </>
                                )}

                                <div>
                                    <label className="block text-sm font-medium mb-1">Display Order</label>
                                    <input
                                        type="number"
                                        value={section.display_order}
                                        onChange={(e) => updateSection(index, 'display_order', parseInt(e.target.value))}
                                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-black"
                                    />
                                </div>

                                {/* Active Toggle */}
                                <div className="col-span-2 flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        id={`active-${index}`}
                                        checked={section.is_active}
                                        onChange={(e) => updateSection(index, 'is_active', e.target.checked)}
                                        className="w-4 h-4"
                                    />
                                    <label htmlFor={`active-${index}`} className="text-sm font-medium cursor-pointer">
                                        Active (show on homepage)
                                    </label>
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Add New Section Button */}
                    <button
                        onClick={addNewSection}
                        className="w-full py-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-gray-400 hover:bg-gray-50 flex items-center justify-center gap-2 text-gray-600"
                    >
                        <HiPlus className="w-5 h-5" />
                        Add New Section
                    </button>

                    {/* Save Button */}
                    <div className="flex justify-end gap-4">
                        <button
                            onClick={saveAllSections}
                            disabled={saving}
                            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50"
                        >
                            {saving ? 'Saving...' : 'Save All Changes'}
                        </button>
                    </div>
                </div>
            </div>
        </AdminLayout>
    )
}
