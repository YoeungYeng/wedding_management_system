import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

const FLOATING_PETALS = [
    { left: '7%', size: 15, duration: '14s', delay: '0s', tone: 'rose' },
    { left: '19%', size: 12, duration: '17s', delay: '-4s', tone: 'gold' },
    { left: '31%', size: 14, duration: '15s', delay: '-8s', tone: 'cream' },
    { left: '48%', size: 11, duration: '18s', delay: '-2s', tone: 'rose' },
    { left: '66%', size: 14, duration: '16s', delay: '-10s', tone: 'gold' },
    { left: '78%', size: 16, duration: '13.5s', delay: '-6s', tone: 'rose' },
    { left: '89%', size: 13, duration: '16.5s', delay: '-11s', tone: 'cream' },
] as const;

const GOLDEN_SPARKLES = [
    { top: '16%', left: '14%', duration: '3.2s', delay: '0s' },
    { top: '28%', left: '36%', duration: '4.1s', delay: '-1.2s' },
    { top: '20%', left: '62%', duration: '3.6s', delay: '-2.1s' },
    { top: '38%', left: '84%', duration: '4.4s', delay: '-0.8s' },
    { top: '62%', left: '24%', duration: '3.8s', delay: '-1.7s' },
    { top: '58%', left: '74%', duration: '3.4s', delay: '-2.6s' },
] as const;

function KhmerWeddingCrest() {
    return (
        <div className="animate-khmer-crest-halo relative flex size-16 items-center justify-center rounded-full border-2 border-amber-400 bg-gradient-to-b from-amber-50 via-[#FFFDF7] to-amber-100/80 transition-transform duration-300 group-hover:scale-105 dark:border-amber-500/80 dark:from-zinc-800 dark:via-zinc-900 dark:to-amber-950/60">
            <svg
                viewBox="0 0 64 64"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="size-11"
                aria-hidden="true"
            >
                {/* Decorative Khmer Kbach Halo Dots */}
                <circle
                    cx="32"
                    cy="32"
                    r="26"
                    stroke="url(#khmerGoldGradient)"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                />
                {/* Stylized Khmer Lotus Petals */}
                <path
                    d="M32 10C35.2 15.5 36.5 19.5 32 24C27.5 19.5 28.8 15.5 32 10Z"
                    fill="url(#khmerGoldGradient)"
                    opacity="0.9"
                />
                <path
                    d="M20.5 16C25.5 18.2 28.2 21.2 27.5 26C23 24 20.5 20.8 20.5 16Z"
                    fill="url(#khmerGoldGradient)"
                    opacity="0.7"
                />
                <path
                    d="M43.5 16C38.5 18.2 35.8 21.2 36.5 26C41 24 43.5 20.8 43.5 16Z"
                    fill="url(#khmerGoldGradient)"
                    opacity="0.7"
                />
                {/* Interlocking Wedding Rings */}
                <circle
                    cx="26.5"
                    cy="36"
                    r="9.5"
                    stroke="url(#khmerGoldGradient)"
                    strokeWidth="2.8"
                />
                <circle
                    cx="37.5"
                    cy="36"
                    r="9.5"
                    stroke="#9F1239"
                    strokeWidth="2.4"
                />
                {/* Center Ruby Heart Accent */}
                <path
                    d="M32 31.2C31.1 29.9 29.2 29.9 28.4 31.1C27.7 32.1 28.1 33.5 32 36.2C35.9 33.5 36.3 32.1 35.6 31.1C34.8 29.9 32.9 29.9 32 31.2Z"
                    fill="#E11D48"
                />
                <defs>
                    <linearGradient
                        id="khmerGoldGradient"
                        x1="12"
                        y1="10"
                        x2="52"
                        y2="52"
                        gradientUnits="userSpaceOnUse"
                    >
                        <stop stopColor="#D97706" />
                        <stop offset="0.5" stopColor="#F59E0B" />
                        <stop offset="1" stopColor="#B45309" />
                    </linearGradient>
                </defs>
            </svg>
        </div>
    );
}

function renderAnimatedTitle(title?: string) {
    if (!title) {
        return null;
    }

    if (title.startsWith('👋 ')) {
        return (
            <>
                <span
                    className="animate-khmer-wave-hand mr-1.5"
                    aria-hidden="true"
                >
                    👋
                </span>
                <span>{title.slice(3)}</span>
            </>
        );
    }

    return title;
}

export default function AuthSimpleLayout({
    children,
    title,
    description,
    subtitleBrand,
    subtitleKhmer,
    hideBackLink = false,
}: AuthLayoutProps) {
    return (
        <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-[#FDF6EE] px-4 py-8 sm:px-6 sm:py-10 dark:bg-zinc-950">
            {/* Traditional Khmer Wedding Full-Bleed Background with Slow Ambient Drift */}
            <div
                aria-hidden="true"
                className="animate-khmer-bg-drift pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: "url('/images/khmer-wedding-login-bg.jpg')",
                }}
            />

            {/* Soft Warm Sunlit Veil (light) / Deep Elegant Veil (dark) */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-amber-50/25 via-transparent to-[#FFF7ED]/50 dark:from-zinc-950/75 dark:via-zinc-950/65 dark:to-zinc-950/85"
            />

            {/* Floating Rose, Jasmine & Marigold Petals */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
            >
                {FLOATING_PETALS.map((petal, index) => (
                    <svg
                        key={index}
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="animate-khmer-petal absolute -top-8 drop-shadow-xs"
                        style={{
                            left: petal.left,
                            width: `${petal.size}px`,
                            height: `${petal.size}px`,
                            animationDuration: petal.duration,
                            animationDelay: petal.delay,
                        }}
                    >
                        <path
                            d="M12 2C16.5 5 19.5 10 18.5 15.5C17.5 19.5 14 22 12 22C10 22 6.5 19.5 5.5 15.5C4.5 10 7.5 5 12 2Z"
                            fill={
                                petal.tone === 'rose'
                                    ? '#FDA4AF'
                                    : petal.tone === 'gold'
                                      ? '#FCD34D'
                                      : '#FFF1F2'
                            }
                            fillOpacity="0.82"
                        />
                    </svg>
                ))}

                {/* Soft Golden Sunlit Sparkles */}
                {GOLDEN_SPARKLES.map((sparkle, index) => (
                    <span
                        key={index}
                        className="animate-khmer-sparkle absolute size-2 rounded-full bg-amber-200/90 shadow-[0_0_12px_3px_rgba(251,191,36,0.6)] dark:bg-amber-300/70"
                        style={{
                            top: sparkle.top,
                            left: sparkle.left,
                            animationDuration: sparkle.duration,
                            animationDelay: sparkle.delay,
                        }}
                    />
                ))}
            </div>

            {/* Sweeping Cream Bottom Wave (matching reference composition) */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] overflow-hidden leading-none"
            >
                <svg
                    viewBox="0 0 1440 240"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-28 w-full sm:h-40 md:h-48 lg:h-52"
                    preserveAspectRatio="none"
                >
                    <path
                        d="M0 104C220 26 490 8 720 46C970 88 1220 120 1440 34V240H0V104Z"
                        className="animate-khmer-wave-sway fill-[#FBE8D3]/75 dark:fill-amber-950/35"
                    />
                    <path
                        d="M0 130C240 42 520 26 760 66C1010 108 1245 132 1440 58V240H0V130Z"
                        className="fill-[#FFF9F2] dark:fill-zinc-950"
                    />
                </svg>
            </div>

            {/* Centered Elevated Login Card */}
            <div className="animate-khmer-card-enter relative z-10 w-full max-w-[420px] sm:max-w-[440px]">
                <div className="rounded-[28px] border border-amber-100/90 bg-white/95 px-6 py-7 shadow-[0_24px_60px_-15px_rgba(92,26,36,0.22)] backdrop-blur-md transition-shadow duration-300 hover:shadow-[0_28px_70px_-15px_rgba(92,26,36,0.28)] sm:px-8 sm:py-8 dark:border-amber-500/20 dark:bg-zinc-900/95 dark:shadow-black/60">
                    <div className="flex flex-col gap-5">
                        {/* Top Circular Khmer Wedding Crest & Title */}
                        <div className="flex flex-col items-center gap-3 text-center">
                            <Link
                                href={home()}
                                className="group inline-flex flex-col items-center"
                                aria-label="Wedding Management System Home"
                            >
                                <KhmerWeddingCrest />
                            </Link>

                            <div className="space-y-1">
                                <h1 className="text-2xl font-extrabold tracking-tight text-[#6D192B] sm:text-[26px] dark:text-amber-100">
                                    {renderAnimatedTitle(title)}
                                </h1>
                                {description && (
                                    <p className="text-sm leading-relaxed text-stone-500 dark:text-zinc-400">
                                        {description}
                                    </p>
                                )}
                                {subtitleBrand && (
                                    <div className="font-serif text-base font-bold tracking-tight text-[#6D192B] sm:text-lg dark:text-amber-300">
                                        {subtitleBrand}
                                    </div>
                                )}
                                {subtitleKhmer && (
                                    <div className="text-sm leading-relaxed font-semibold text-rose-700 sm:text-base dark:text-rose-300">
                                        {subtitleKhmer}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Page Body Form */}
                        {children}

                        {/* Back to Home Invitation (shown on non-login auth pages) */}
                        {!hideBackLink && (
                            <div className="border-t border-amber-100/80 pt-4 text-center dark:border-zinc-800">
                                <Link
                                    href={home()}
                                    className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 transition-colors hover:text-[#6D192B] dark:text-zinc-400 dark:hover:text-amber-200"
                                >
                                    <ArrowLeft className="size-4" />
                                    <span>
                                        Back to Wedding Invitation
                                        (ត្រឡប់ទៅទំព័រធៀបការ)
                                    </span>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
