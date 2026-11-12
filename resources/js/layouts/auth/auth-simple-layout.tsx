import { Link } from '@inertiajs/react';
import { ArrowLeft, Heart } from 'lucide-react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-rose-50/70 via-background to-amber-50/30 p-4 sm:p-6 md:p-10 dark:from-zinc-950 dark:via-zinc-900 dark:to-stone-950">
            {/* Ambient Lighting Accents */}
            <div className="pointer-events-none absolute -top-40 -left-40 size-96 rounded-full bg-rose-400/10 blur-3xl dark:bg-rose-500/10" />
            <div className="pointer-events-none absolute -bottom-40 -right-40 size-96 rounded-full bg-amber-400/10 blur-3xl dark:bg-amber-500/10" />

            <div className="relative z-10 w-full max-w-md sm:max-w-lg">
                <div className="rounded-3xl border border-rose-100/80 bg-card/95 p-6 shadow-2xl shadow-rose-950/5 backdrop-blur-xl sm:p-10 dark:border-zinc-800 dark:bg-zinc-900/95">
                    <div className="flex flex-col gap-6 sm:gap-7">
                        {/* Brand Header */}
                        <div className="flex flex-col items-center gap-3">
                            <Link
                                href={home()}
                                className="group flex flex-col items-center gap-2.5 transition"
                            >
                                <div className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-600 to-rose-500 text-white shadow-lg shadow-rose-600/30 ring-4 ring-rose-100 transition group-hover:scale-105 dark:ring-rose-950/40">
                                    <Heart className="size-7 fill-white text-white" />
                                </div>
                                <div className="text-center">
                                    <div className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                                        Wedding Portal
                                    </div>
                                    <div className="text-sm sm:text-base font-semibold tracking-wide text-rose-600 dark:text-rose-400">
                                        ប្រព័ន្ធគ្រប់គ្រងពិធីមង្គលការ
                                    </div>
                                </div>
                            </Link>

                            <div className="mt-1 w-full space-y-1.5 border-t border-border/50 pt-4 text-center">
                                <h1 className="text-lg sm:text-xl font-bold text-foreground tracking-tight">
                                    {title}
                                </h1>
                                {description && (
                                    <p className="text-sm text-muted-foreground leading-normal">
                                        {description}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Page Body Form */}
                        {children}

                        {/* Back to Home Invitation */}
                        <div className="border-t border-border/40 pt-4 text-center">
                            <Link
                                href={home()}
                                className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                            >
                                <ArrowLeft className="size-4" />
                                <span>Back to Wedding Invitation (ត្រឡប់ទៅទំព័រធៀបការ)</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
