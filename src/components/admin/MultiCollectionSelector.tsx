'use client'

import { useState, useEffect } from 'react'
import { HiX } from 'react-icons/hi'
import axios from 'axios'

interface MultiCollectionSelectorProps {
    selectedCollections: string[]
    onChange: (collections: string[]) => void
}

export default function MultiCollectionSelector({ selectedCollections, onChange }: MultiCollectionSelectorProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [availableCollections, setAvailableCollections] = useState<string[]>([])

    useEffect(() => {
        // User requested specific collections only, ignoring API for now to ensure strict compliance
        setAvailableCollections([
            'Latest Drop', 'New In', 'More From Lunox'
        ])

        /* 
        const fetchCollections = async () => {
            try {
                const response = await axios.get('http://localhost:4000/api/attributes/collections')
                if (response.data.success) {
                    setAvailableCollections(response.data.data.map((c: any) => c.name))
                }
            } catch (error) {
                console.error('Error fetching collections:', error)
                // Fallback defaults
                setAvailableCollections([
                    'New In', 'Best Sellers', 'Latest Drop', 'Sale', 'Limited Edition'
                ])
            }
        }
        fetchCollections()
        */
    }, [])

    const toggleCollection = (collection: string) => {
        if (selectedCollections.includes(collection)) {
            onChange(selectedCollections.filter((c) => c !== collection))
        } else {
            onChange([...selectedCollections, collection])
        }
    }

    const removeCollection = (collection: string) => {
        onChange(selectedCollections.filter((c) => c !== collection))
    }

    return (
        <div className="relative">
            <label className="block text-sm font-semibold mb-2">Collections</label>

            {/* Selected Collections Tags */}
            <div className="min-h-[48px] px-4 py-2 border-2 border-gray-300 rounded-lg bg-white mb-2 focus-within:border-blue-600">
                <div className="flex flex-wrap gap-2">
                    {selectedCollections.length > 0 ? (
                        selectedCollections.map((collection) => (
                            <span
                                key={collection}
                                className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                            >
                                {collection}
                                <button
                                    type="button"
                                    onClick={() => removeCollection(collection)}
                                    className="hover:bg-blue-200 rounded-full p-0.5 transition-colors"
                                >
                                    <HiX className="h-4 w-4" />
                                </button>
                            </span>
                        ))
                    ) : (
                        <span className="text-gray-400 text-sm">No collections selected</span>
                    )}
                </div>
            </div>

            {/* Dropdown Toggle */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium text-left"
            >
                {isOpen ? 'Hide Collections' : 'Select Collections'}
            </button>

            {/* Dropdown List */}
            {isOpen && (
                <div className="absolute z-10 mt-2 w-full bg-white border-2 border-gray-300 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                    {availableCollections.map((collection) => {
                        const isSelected = selectedCollections.includes(collection)
                        return (
                            <label
                                key={collection}
                                className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors ${isSelected ? 'bg-blue-50' : ''
                                    }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => toggleCollection(collection)}
                                    className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span className={`text-sm ${isSelected ? 'font-semibold text-blue-700' : 'font-normal'}`}>
                                    {collection}
                                </span>
                                {collection === 'Latest Drop' && (
                                    <span className="ml-auto text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                                        New
                                    </span>
                                )}
                            </label>
                        )
                    })}
                </div>
            )}

            <p className="text-xs text-gray-500 mt-2">
                Select one or more collections where this product should appear
            </p>
        </div>
    )
}
