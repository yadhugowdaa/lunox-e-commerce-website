import Link from 'next/link'
import Image from 'next/image'
// import { HomepageSection as Section } from '@/app/page'

// Or if I don't want to import it, I can redefine it, but better to match what was there or what is needed.
// The previous file had the interface defined inline. Let's restore it inline to be safe and quick.

interface Section {
    id: number
    title: string
    subtitle: string
    description: string
    media_url: string
    media_type: 'image' | 'video'
    background_color: string
    button_text: string
    button_link: string
    layout_type: string
    text_color: string
    font_family: string
}

export default function ContentSection({ section }: { section: Section }) {
    const { layout_type, media_type, media_url, title, subtitle, description, button_text, button_link, background_color, text_color, font_family } = section

    const containerStyle = {
        color: text_color || '#000000',
        fontFamily: font_family || 'Inter, sans-serif'
    }

    const buttonStyle = {
        borderColor: text_color || '#000000',
        color: text_color || '#000000'
    }

    // Full Width Layout
    if (layout_type === 'full-width') {
        return (
            <section className="relative w-full h-[600px] overflow-hidden mb-12">
                {media_type === 'video' ? (
                    <video
                        src={media_url}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                ) : (
                    <div className="absolute inset-0 w-full h-full">
                        <Image
                            src={media_url}
                            alt={title}
                            fill
                            className="object-cover"
                            priority
                        />
                    </div>
                )}
                <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                    <div className="text-center px-4 max-w-3xl" style={containerStyle}>
                        {subtitle && <p className="text-sm uppercase tracking-wider mb-2">{subtitle}</p>}
                        {title && <h2 className="text-5xl font-bold mb-4">{title}</h2>}
                        {description && <p className="text-lg mb-8">{description}</p>}
                        {button_text && button_link && (
                            <Link
                                href={button_link}
                                className="inline-block px-8 py-3 border text-sm font-normal uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300"
                                style={buttonStyle}
                            >
                                {button_text}
                            </Link>
                        )}
                    </div>
                </div>
            </section>
        )
    }

    // Split Layout (Image Left)
    if (layout_type === 'split-left') {
        return (
            <section className="py-16 mb-12" style={{ backgroundColor: background_color }}>
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                        <div className="relative h-[500px]">
                            {media_type === 'video' ? (
                                <video
                                    src={media_url}
                                    autoPlay
                                    loop
                                    muted
                                    playsInline
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <Image
                                    src={media_url}
                                    alt={title}
                                    fill
                                    className="object-cover"
                                />
                            )}
                        </div>
                        <div style={containerStyle}>
                            {subtitle && <p className="text-sm uppercase tracking-wider mb-2 opacity-80">{subtitle}</p>}
                            {title && <h2 className="text-4xl font-bold mb-4">{title}</h2>}
                            {description && <p className="text-lg mb-8 opacity-90">{description}</p>}
                            {button_text && button_link && (
                                <Link
                                    href={button_link}
                                    className="inline-block px-8 py-3 border text-sm font-normal uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300"
                                    style={buttonStyle}
                                >
                                    {button_text}
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        )
    }

    // Split Layout (Image Right)
    if (layout_type === 'split-right') {
        return (
            <section className="py-16 mb-12" style={{ backgroundColor: background_color }}>
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                        <div style={containerStyle}>
                            {subtitle && <p className="text-sm uppercase tracking-wider mb-2 opacity-80">{subtitle}</p>}
                            {title && <h2 className="text-4xl font-bold mb-4">{title}</h2>}
                            {description && <p className="text-lg mb-8 opacity-90">{description}</p>}
                            {button_text && button_link && (
                                <Link
                                    href={button_link}
                                    className="inline-block px-8 py-3 border text-sm font-normal uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300"
                                    style={buttonStyle}
                                >
                                    {button_text}
                                </Link>
                            )}
                        </div>
                        <div className="relative h-[500px]">
                            {media_type === 'video' ? (
                                <video
                                    src={media_url}
                                    autoPlay
                                    loop
                                    muted
                                    playsInline
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <Image
                                    src={media_url}
                                    alt={title}
                                    fill
                                    className="object-cover"
                                />
                            )}
                        </div>
                    </div>
                </div>
            </section>
        )
    }

    // Text Only Layout
    if (layout_type === 'text-only') {
        return (
            <section className="py-16" style={{ backgroundColor: background_color }}>
                <div className="container mx-auto px-4 max-w-3xl text-center" style={containerStyle}>
                    {subtitle && <p className="text-sm uppercase tracking-wider mb-2 opacity-80">{subtitle}</p>}
                    {title && <h2 className="text-4xl font-bold mb-4">{title}</h2>}
                    {description && <p className="text-lg mb-8 opacity-90">{description}</p>}
                    {button_text && button_link && (
                        <Link
                            href={button_link}
                            className="inline-block px-8 py-3 border text-sm font-normal uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300"
                            style={buttonStyle}
                        >
                            {button_text}
                        </Link>
                    )}
                </div>
            </section>
        )
    }

    // Marquee Layout
    if (layout_type === 'marquee') {
        return (
            <section className="py-0 mb-12 overflow-hidden" style={{ backgroundColor: background_color || '#000000' }}>
                <div className="flex animate-scroll whitespace-nowrap py-2.5">
                    {[...Array(10)].map((_, i) => (
                        <span
                            key={i}
                            className="inline-block text-xs uppercase tracking-[0.3em] mx-4"
                            style={{ color: text_color || '#ffffff', fontFamily: font_family || 'Inter, sans-serif' }}
                        >
                            {title} &nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp;
                        </span>
                    ))}
                </div>
            </section>
        )
    }

    return null
}
