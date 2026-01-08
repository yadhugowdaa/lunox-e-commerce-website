'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import AdminLayout from '@/components/admin/AdminLayout'
import { toast } from 'react-toastify'
import axios from 'axios'

const FONT_OPTIONS = [
    { label: 'Inter (Default)', value: 'Inter' },
    { label: 'Roboto', value: 'Roboto' },
    { label: 'Open Sans', value: 'Open Sans' },
    { label: 'Montserrat', value: 'Montserrat' },
    { label: 'Playfair Display', value: 'Playfair Display' },
    { label: 'Lato', value: 'Lato' },
    { label: 'Poppins', value: 'Poppins' },
    { label: 'Oswald', value: 'Oswald' },
    { label: 'Raleway', value: 'Raleway' },
]

export default function HomepageCMSPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [heroData, setHeroData] = useState({
        title: '',
        subtitle: '',
        button_text: '',
        button_link: '',
        content_url: '',
        content_type: 'image',
        is_active: true,
        text_color: '#FFFFFF',
        font_family: 'Inter',
        custom_font_url: ''
    })

    const [topBarData, setTopBarData] = useState({
        title: '',
        is_active: true,
        text_color: '#FFFFFF',
        background_color: '#000000',
        font_family: 'Inter',
        custom_font_url: ''
    })

    const [footerMarqueeData, setFooterMarqueeData] = useState({
        title: '',
        is_active: true,
        text_color: '#FFFFFF',
        background_color: '#000000',
        font_family: 'Inter',
        custom_font_url: ''
    })

    useEffect(() => {
        fetchHeroSection()
        fetchSection('top_bar', setTopBarData)
        fetchSection('footer_marquee', setFooterMarqueeData)
    }, [])

    const fetchHeroSection = async () => {
        try {
            const token = localStorage.getItem('token')
            const response = await axios.get(
                'http://localhost:4000/api/public/homepage/hero',
                { headers: { Authorization: `Bearer ${token}` } }
            )

            if (response.data.success && response.data.data) {
                const data = response.data.data
                setHeroData({
                    title: data.title || '',
                    subtitle: data.subtitle || '',
                    button_text: data.button_text || '',
                    button_link: data.button_link || '',
                    content_url: data.content_url || '',
                    content_type: data.content_type || 'image',
                    is_active: data.is_active !== undefined ? data.is_active : true,
                    text_color: data.text_color || '#FFFFFF',
                    font_family: data.font_family || 'Inter',
                    custom_font_url: data.custom_font_url || ''
                })
            }
        } catch (error) {
            console.error('Error fetching hero section:', error)
            toast.error('Failed to load hero section')
        } finally {
            setLoading(false)
        }
    }

    const fetchSection = async (sectionName: string, setter: any) => {
        try {
            const token = localStorage.getItem('token')
            const response = await axios.get(
                `http://localhost:4000/api/admin/homepage/${sectionName}`,
                { headers: { Authorization: `Bearer ${token}` } }
            )

            if (response.data.success && response.data.data) {
                const data = response.data.data
                setter({
                    title: data.title || '',
                    is_active: data.is_active !== undefined ? data.is_active : true,
                    text_color: data.text_color || '#FFFFFF',
                    background_color: data.background_color || '#000000',
                    font_family: data.font_family || 'Inter',
                    custom_font_url: data.custom_font_url || ''
                })
            }
        } catch (error) {
            console.error(`Error fetching ${sectionName}:`, error)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)

        try {
            const token = localStorage.getItem('token')

            // Save Hero
            await axios.put(
                'http://localhost:4000/api/admin/homepage/hero',
                {
                    ...heroData,
                    display_order: 0
                },
                { headers: { Authorization: `Bearer ${token}` } }
            )

            // Save Top Bar
            await axios.put(
                'http://localhost:4000/api/admin/homepage/top_bar',
                {
                    ...topBarData,
                    section: 'top_bar'
                },
                { headers: { Authorization: `Bearer ${token}` } }
            )

            // Save Footer Marquee
            await axios.put(
                'http://localhost:4000/api/admin/homepage/footer_marquee',
                {
                    ...footerMarqueeData,
                    section: 'footer_marquee'
                },
                { headers: { Authorization: `Bearer ${token}` } }
            )

            toast.success('Homepage settings updated successfully!')
        } catch (error: any) {
            console.error('Error updating homepage settings:', error)
            toast.error(error.response?.data?.error || 'Failed to update settings')
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-64">
                    <div className="text-gray-600">Loading...</div>
                </div>
            </AdminLayout>
        )
    }

    return (
        <AdminLayout>
            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold">Homepage Management</h1>
                    <p className="text-gray-600 mt-1">Manage hero banner and homepage content</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-lg font-bold mb-4">Hero Banner Configuration</h2>

                        <div className="space-y-4">
                            {/* Content Type Selector */}
                            <div>
                                <label className="block text-sm font-medium mb-2">Content Type</label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="content_type"
                                            value="image"
                                            checked={heroData.content_type === 'image'}
                                            onChange={(e) => setHeroData({ ...heroData, content_type: e.target.value })}
                                            className="w-4 h-4"
                                        />
                                        <span>Image</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="content_type"
                                            value="video"
                                            checked={heroData.content_type === 'video'}
                                            onChange={(e) => setHeroData({ ...heroData, content_type: e.target.value })}
                                            className="w-4 h-4"
                                        />
                                        <span>Video</span>
                                    </label>
                                </div>
                            </div>

                            {/* Banner URL */}
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    {heroData.content_type === 'video' ? 'Video URL (MP4)' : 'Image URL'}
                                </label>
                                <input
                                    type="url"
                                    value={heroData.content_url}
                                    onChange={(e) => setHeroData({ ...heroData, content_url: e.target.value })}
                                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg"
                                    placeholder={heroData.content_type === 'video' ? "https://example.com/video.mp4" : "https://example.com/banner.jpg"}
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Title (Optional)</label>
                                    <input
                                        type="text"
                                        value={heroData.title}
                                        onChange={(e) => setHeroData({ ...heroData, title: e.target.value })}
                                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg"
                                        placeholder="Welcome to Lunox"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">Subtitle</label>
                                    <input
                                        type="text"
                                        value={heroData.subtitle}
                                        onChange={(e) => setHeroData({ ...heroData, subtitle: e.target.value })}
                                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg"
                                        placeholder="Premium Streetwear Collection"
                                    />
                                </div>
                            </div>

                            {/* Styling Options */}
                            <div className="border-t pt-4 mt-4">
                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Typography & Colors</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Text Color</label>
                                        <div className="flex gap-2">
                                            <input
                                                type="color"
                                                value={heroData.text_color}
                                                onChange={(e) => setHeroData({ ...heroData, text_color: e.target.value })}
                                                className="h-10 w-20 p-1 rounded border border-gray-300 cursor-pointer"
                                            />
                                            <input
                                                type="text"
                                                value={heroData.text_color}
                                                onChange={(e) => setHeroData({ ...heroData, text_color: e.target.value })}
                                                className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg uppercase"
                                                placeholder="#FFFFFF"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-2">Font Family</label>
                                        <select
                                            value={heroData.font_family}
                                            onChange={(e) => setHeroData({ ...heroData, font_family: e.target.value })}
                                            className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg"
                                        >
                                            {FONT_OPTIONS.map(font => (
                                                <option key={font.value} value={font.value}>{font.label}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium mb-2">Custom Font URL (Optional)</label>
                                        <input
                                            type="url"
                                            value={heroData.custom_font_url}
                                            onChange={(e) => setHeroData({ ...heroData, custom_font_url: e.target.value })}
                                            className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg"
                                            placeholder="https://fonts.googleapis.com/css2?family=Your+Font&display=swap"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">Paste a Google Fonts CSS URL or a direct font file URL.</p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Button Text</label>
                                    <input
                                        type="text"
                                        value={heroData.button_text}
                                        onChange={(e) => setHeroData({ ...heroData, button_text: e.target.value })}
                                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg"
                                        placeholder="SHOP NOW"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">Button Link</label>
                                    <input
                                        type="text"
                                        value={heroData.button_link}
                                        onChange={(e) => setHeroData({ ...heroData, button_link: e.target.value })}
                                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg"
                                        placeholder="/collections/all"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-3 pt-2">
                                <input
                                    type="checkbox"
                                    id="is_active"
                                    checked={heroData.is_active}
                                    onChange={(e) => setHeroData({ ...heroData, is_active: e.target.checked })}
                                    className="w-4 h-4"
                                />
                                <label htmlFor="is_active" className="text-sm font-medium cursor-pointer">
                                    Active (show on homepage)
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Top Bar Configuration */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-lg font-bold mb-4">Top Bar Configuration</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Text</label>
                                <input
                                    type="text"
                                    value={topBarData.title}
                                    onChange={(e) => setTopBarData({ ...topBarData, title: e.target.value })}
                                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg"
                                    placeholder="EXTENSION OF YOUR EXPRESSION"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Background Color</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="color"
                                            value={topBarData.background_color}
                                            onChange={(e) => setTopBarData({ ...topBarData, background_color: e.target.value })}
                                            className="h-10 w-20 p-1 rounded border border-gray-300 cursor-pointer"
                                        />
                                        <input
                                            type="text"
                                            value={topBarData.background_color}
                                            onChange={(e) => setTopBarData({ ...topBarData, background_color: e.target.value })}
                                            className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg uppercase"
                                            placeholder="#000000"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Text Color</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="color"
                                            value={topBarData.text_color}
                                            onChange={(e) => setTopBarData({ ...topBarData, text_color: e.target.value })}
                                            className="h-10 w-20 p-1 rounded border border-gray-300 cursor-pointer"
                                        />
                                        <input
                                            type="text"
                                            value={topBarData.text_color}
                                            onChange={(e) => setTopBarData({ ...topBarData, text_color: e.target.value })}
                                            className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg uppercase"
                                            placeholder="#FFFFFF"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Font Family</label>
                                    <select
                                        value={topBarData.font_family}
                                        onChange={(e) => setTopBarData({ ...topBarData, font_family: e.target.value })}
                                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg"
                                    >
                                        {FONT_OPTIONS.map(font => (
                                            <option key={font.value} value={font.value}>{font.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Animation Type</label>
                                    <select
                                        value={topBarData.animation_type}
                                        onChange={(e) => setTopBarData({ ...topBarData, animation_type: e.target.value })}
                                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg"
                                    >
                                        <option value="none">None (Static)</option>
                                        <option value="marquee">Marquee (Scroll Left)</option>
                                        <option value="vertical_slide">Vertical Slide (Up)</option>
                                    </select>
                                </div>
                            </div>

                            {topBarData.animation_type === 'vertical_slide' && (
                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Text Lines (One per line)
                                        <span className="text-xs text-gray-500 ml-2 font-normal">
                                            These will slide up one by one.
                                        </span>
                                    </label>
                                    <textarea
                                        value={topBarData.text_lines?.join('\n') || ''}
                                        onChange={(e) => setTopBarData({ ...topBarData, text_lines: e.target.value.split('\n') })}
                                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg h-32"
                                        placeholder="Line 1&#10;Line 2&#10;Line 3"
                                    />
                                </div>
                            )}

                            <div className="flex items-center gap-3 pt-4">
                                <input
                                    type="checkbox"
                                    id="top_bar_active"
                                    checked={topBarData.is_active}
                                    onChange={(e) => setTopBarData({ ...topBarData, is_active: e.target.checked })}
                                    className="w-4 h-4"
                                />
                                <label htmlFor="top_bar_active" className="text-sm font-medium cursor-pointer">
                                    Active (Show Top Bar)
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Footer Marquee Configuration */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-lg font-bold mb-4">Footer Marquee Configuration</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Marquee Text</label>
                                <input
                                    type="text"
                                    value={footerMarqueeData.title}
                                    onChange={(e) => setFooterMarqueeData({ ...footerMarqueeData, title: e.target.value })}
                                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg"
                                    placeholder="SHIPPING WORLDWIDE"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Background Color</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="color"
                                            value={footerMarqueeData.background_color}
                                            onChange={(e) => setFooterMarqueeData({ ...footerMarqueeData, background_color: e.target.value })}
                                            className="h-10 w-20 p-1 rounded border border-gray-300 cursor-pointer"
                                        />
                                        <input
                                            type="text"
                                            value={footerMarqueeData.background_color}
                                            onChange={(e) => setFooterMarqueeData({ ...footerMarqueeData, background_color: e.target.value })}
                                            className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg uppercase"
                                            placeholder="#000000"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Text Color</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="color"
                                            value={footerMarqueeData.text_color}
                                            onChange={(e) => setFooterMarqueeData({ ...footerMarqueeData, text_color: e.target.value })}
                                            className="h-10 w-20 p-1 rounded border border-gray-300 cursor-pointer"
                                        />
                                        <input
                                            type="text"
                                            value={footerMarqueeData.text_color}
                                            onChange={(e) => setFooterMarqueeData({ ...footerMarqueeData, text_color: e.target.value })}
                                            className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg uppercase"
                                            placeholder="#FFFFFF"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Font Family</label>
                                    <select
                                        value={footerMarqueeData.font_family}
                                        onChange={(e) => setFooterMarqueeData({ ...footerMarqueeData, font_family: e.target.value })}
                                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg"
                                    >
                                        {FONT_OPTIONS.map(font => (
                                            <option key={font.value} value={font.value}>{font.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Animation Type</label>
                                    <select
                                        value={footerMarqueeData.animation_type}
                                        onChange={(e) => setFooterMarqueeData({ ...footerMarqueeData, animation_type: e.target.value })}
                                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg"
                                    >
                                        <option value="none">None (Static)</option>
                                        <option value="marquee">Marquee (Scroll Left)</option>
                                        <option value="vertical_slide">Vertical Slide (Up)</option>
                                    </select>
                                </div>
                            </div>

                            {footerMarqueeData.animation_type === 'vertical_slide' && (
                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Text Lines (One per line)
                                        <span className="text-xs text-gray-500 ml-2 font-normal">
                                            These will slide up one by one.
                                        </span>
                                    </label>
                                    <textarea
                                        value={footerMarqueeData.text_lines?.join('\n') || ''}
                                        onChange={(e) => setFooterMarqueeData({ ...footerMarqueeData, text_lines: e.target.value.split('\n') })}
                                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg h-32"
                                        placeholder="Line 1&#10;Line 2&#10;Line 3"
                                    />
                                </div>
                            )}

                            <div className="flex items-center gap-3 pt-4">
                                <input
                                    type="checkbox"
                                    id="footer_marquee_active"
                                    checked={footerMarqueeData.is_active}
                                    onChange={(e) => setFooterMarqueeData({ ...footerMarqueeData, is_active: e.target.checked })}
                                    className="w-4 h-4"
                                />
                                <label htmlFor="footer_marquee_active" className="text-sm font-medium cursor-pointer">
                                    Active (Show Marquee)
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            type="submit"
                            disabled={saving}
                            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50"
                        >
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button
                            type="button"
                            onClick={() => router.push('/admin')}
                            className="bg-gray-200 text-gray-700 px-8 py-3 rounded-lg hover:bg-gray-300 font-semibold"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    )
}
