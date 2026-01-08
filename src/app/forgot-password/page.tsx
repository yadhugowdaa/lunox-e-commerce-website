'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { HiEye, HiEyeOff, HiArrowLeft } from 'react-icons/hi'
import { api } from '@/lib/api'
import { toast } from 'react-toastify'

export default function ForgotPasswordPage() {
    const router = useRouter()
    const [step, setStep] = useState<'contact' | 'otp' | 'reset'>('contact')
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)

    const [formData, setFormData] = useState({
        email: '',
        otp: '',
        password: '',
        confirmPassword: ''
    })

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            const response = await api.forgotPassword(formData.email)
            toast.success(response.data.message)
            if (response.data.debug_otp) {
                // For development/demo purposes only
                toast.info(`DEBUG: OTP is ${response.data.debug_otp}`)
            }
            setStep('otp')
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to send OTP')
        } finally {
            setLoading(false)
        }
    }

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            await api.verifyOtp(formData.email, formData.otp)
            toast.success('OTP Verified!')
            setStep('reset')
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Invalid OTP')
        } finally {
            setLoading(false)
        }
    }

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault()
        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match')
            return
        }

        setLoading(true)
        try {
            const response = await api.resetPassword(formData.email, formData.otp, formData.password)
            const { token, user } = response.data.data

            localStorage.setItem('token', token)
            localStorage.setItem('user', JSON.stringify(user))

            toast.success('Password reset successful! Logging you in...')
            router.push('/account')
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to reset password')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-white py-16">
            <div className="container mx-auto px-4">
                <div className="max-w-md mx-auto">
                    <div className="mb-8">
                        <Link href="/login" className="flex items-center text-sm text-gray-600 hover:text-black transition-colors mb-6">
                            <HiArrowLeft className="mr-2" /> Back to Login
                        </Link>
                        <h1 className="text-3xl font-bold mb-2 uppercase">
                            {step === 'contact' && 'Forgot Password'}
                            {step === 'otp' && 'Verify OTP'}
                            {step === 'reset' && 'Reset Password'}
                        </h1>
                        <p className="text-gray-600">
                            {step === 'contact' && 'Enter your email or phone number to receive an OTP.'}
                            {step === 'otp' && `Enter the 6-digit code sent to ${formData.email}`}
                            {step === 'reset' && 'Create a new password for your account.'}
                        </p>
                    </div>

                    {/* Step 1: Contact Input */}
                    {step === 'contact' && (
                        <form onSubmit={handleSendOtp} className="space-y-6">
                            <div>
                                <label htmlFor="email" className="block text-sm font-semibold mb-2 uppercase tracking-wide">
                                    Email / Phone
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                    className="w-full px-4 py-3 border-2 border-black focus:outline-none focus:border-gray-600"
                                    placeholder="Enter your email"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-black text-white py-4 font-bold uppercase tracking-widest hover:bg-gray-800 transition-colors disabled:opacity-50"
                            >
                                {loading ? 'SENDING OTP...' : 'SEND OTP'}
                            </button>
                        </form>
                    )}

                    {/* Step 2: OTP Input */}
                    {step === 'otp' && (
                        <form onSubmit={handleVerifyOtp} className="space-y-6">
                            <div>
                                <label htmlFor="otp" className="block text-sm font-semibold mb-2 uppercase tracking-wide">
                                    One-Time Password
                                </label>
                                <input
                                    type="text"
                                    id="otp"
                                    value={formData.otp}
                                    onChange={(e) => setFormData({ ...formData, otp: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                                    required
                                    maxLength={6}
                                    className="w-full px-4 py-3 border-2 border-black focus:outline-none focus:border-gray-600 text-center text-2xl tracking-[0.5em]"
                                    placeholder="000000"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading || formData.otp.length !== 6}
                                className="w-full bg-black text-white py-4 font-bold uppercase tracking-widest hover:bg-gray-800 transition-colors disabled:opacity-50"
                            >
                                {loading ? 'VERIFYING...' : 'VERIFY OTP'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setStep('contact')}
                                className="w-full text-sm text-gray-600 hover:text-black underline"
                            >
                                Change Email / Phone
                            </button>
                        </form>
                    )}

                    {/* Step 3: Reset Password */}
                    {step === 'reset' && (
                        <form onSubmit={handleResetPassword} className="space-y-6">
                            <div>
                                <label htmlFor="password" className="block text-sm font-semibold mb-2 uppercase tracking-wide">
                                    New Password
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        id="password"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        required
                                        className="w-full px-4 py-3 border-2 border-black focus:outline-none focus:border-gray-600 pr-12"
                                        placeholder="Enter new password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 hover:text-black"
                                    >
                                        {showPassword ? <HiEyeOff className="h-5 w-5" /> : <HiEye className="h-5 w-5" />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label htmlFor="confirmPassword" className="block text-sm font-semibold mb-2 uppercase tracking-wide">
                                    Confirm Password
                                </label>
                                <input
                                    type="password"
                                    id="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    required
                                    className="w-full px-4 py-3 border-2 border-black focus:outline-none focus:border-gray-600"
                                    placeholder="Confirm new password"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-black text-white py-4 font-bold uppercase tracking-widest hover:bg-gray-800 transition-colors disabled:opacity-50"
                            >
                                {loading ? 'RESETTING...' : 'RESET PASSWORD & LOGIN'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}
