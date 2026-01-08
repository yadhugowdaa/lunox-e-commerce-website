'use client'

import { useMemo } from 'react'
import { HiCheckCircle, HiExclamationCircle } from 'react-icons/hi'

interface StockSummaryProps {
    totalStock: number
    colors: Array<{ color_name: string; stock: number }>
    sizes: Array<{ size: string; stock: number }>
}

export default function StockSummary({ totalStock, colors, sizes }: StockSummaryProps) {
    // Parse totalStock as number to fix type comparison issue
    const parsedTotalStock = useMemo(() => {
        return parseInt(String(totalStock)) || 0
    }, [totalStock])

    const colorStockSum = useMemo(() => {
        return colors.reduce((sum, color) => sum + (parseInt(String(color.stock)) || 0), 0)
    }, [colors])

    const sizeStockSum = useMemo(() => {
        return sizes.reduce((sum, size) => sum + (parseInt(String(size.stock)) || 0), 0)
    }, [sizes])

    const distributedStock = Math.max(colorStockSum, sizeStockSum)
    const difference = distributedStock - parsedTotalStock
    const isValid = distributedStock === 0 || distributedStock === parsedTotalStock

    return (
        <div className={`bg-white rounded-lg shadow p-6 border-2 ${isValid ? 'border-green-200' : 'border-red-200'}`}>
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">Stock Validation</h3>
                {isValid ? (
                    <HiCheckCircle className="h-6 w-6 text-green-600" />
                ) : (
                    <HiExclamationCircle className="h-6 w-6 text-red-600" />
                )}
            </div>

            <div className="space-y-3">
                {/* Total Stock */}
                <div className="flex justify-between items-center py-2 border-b">
                    <span className="text-sm font-semibold">Total Stock:</span>
                    <span className="text-lg font-bold">{parsedTotalStock}</span>
                </div>

                {/* Color Stock */}
                {colors.length > 0 && (
                    <div className="flex justify-between items-center py-2">
                        <span className="text-sm text-gray-600">Color Stock Sum:</span>
                        <span className="text-sm font-semibold">{colorStockSum}</span>
                    </div>
                )}

                {/* Size Stock */}
                {sizes.length > 0 && (
                    <div className="flex justify-between items-center py-2">
                        <span className="text-sm text-gray-600">Size Stock Sum:</span>
                        <span className="text-sm font-semibold">{sizeStockSum}</span>
                    </div>
                )}

                {/* Distributed Stock */}
                {distributedStock > 0 && (
                    <div className="flex justify-between items-center py-2 border-t">
                        <span className="text-sm font-semibold">Distributed Stock:</span>
                        <span className="text-sm font-bold">{distributedStock}</span>
                    </div>
                )}

                {/* Difference */}
                {difference !== 0 && distributedStock > 0 && (
                    <div className={`flex justify-between items-center py-2 px-3 rounded ${difference > 0 ? 'bg-red-50' : 'bg-yellow-50'}`}>
                        <span className="text-sm font-semibold">Difference:</span>
                        <span className={`text-sm font-bold ${difference > 0 ? 'text-red-600' : 'text-yellow-600'}`}>
                            {difference > 0 ? '+' : ''}{difference}
                        </span>
                    </div>
                )}

                {/* Validation Message */}
                <div className={`p-3 rounded-lg ${isValid ? 'bg-green-50' : 'bg-red-50'}`}>
                    <p className={`text-sm font-medium ${isValid ? 'text-green-700' : 'text-red-700'}`}>
                        {isValid ? (
                            '✓ Stock distribution is valid'
                        ) : distributedStock === 0 ? (
                            '⚠ Add size or color stocks to distribute inventory'
                        ) : (
                            `✗ Stock mismatch! Total stock (${parsedTotalStock}) must equal distributed stock (${distributedStock})`
                        )}
                    </p>
                </div>

                {/* Progress Bar */}
                {distributedStock > 0 && parsedTotalStock > 0 && (
                    <div className="pt-2">
                        <div className="flex justify-between text-xs text-gray-600 mb-1">
                            <span>Distribution Progress</span>
                            <span>{Math.min(100, Math.round((distributedStock / parsedTotalStock) * 100))}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                                className={`h-2 rounded-full transition-all duration-300 ${isValid ? 'bg-green-500' : distributedStock > parsedTotalStock ? 'bg-red-500' : 'bg-yellow-500'
                                    }`}
                                style={{ width: `${Math.min(100, (distributedStock / parsedTotalStock) * 100)}%` }}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
