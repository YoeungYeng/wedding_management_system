import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CurrencyDisplay } from '@/components/wedding/currency-display';

interface StatCardProps {
    title: string;
    subtitle?: string;
    icon?: LucideIcon;
    value?: string | number | ReactNode;
    usdAmount?: number;
    khrAmount?: number;
    description?: string;
    variant?: 'default' | 'emerald' | 'rose' | 'blue' | 'amber';
    type?: 'gift' | 'expense' | 'neutral';
}

const VARIANT_STYLES = {
    default: {
        card: 'border-border/80 bg-card hover:border-border',
        accentBar: 'from-slate-400/70 via-slate-300/40 to-transparent',
        title: 'text-foreground',
        icon: 'bg-muted/80 text-muted-foreground ring-border/60',
    },
    emerald: {
        card: 'border-border/80 bg-card hover:border-emerald-300/80 dark:hover:border-emerald-800/70',
        accentBar: 'from-emerald-500 via-teal-400 to-emerald-200/30',
        title: 'text-emerald-900 dark:text-emerald-300',
        icon: 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-400',
    },
    rose: {
        card: 'border-border/80 bg-card hover:border-rose-300/80 dark:hover:border-rose-800/70',
        accentBar: 'from-rose-500 via-pink-400 to-rose-200/30',
        title: 'text-rose-900 dark:text-rose-300',
        icon: 'bg-rose-500/10 text-rose-600 ring-rose-500/20 dark:bg-rose-500/15 dark:text-rose-400',
    },
    blue: {
        card: 'border-border/80 bg-card hover:border-blue-300/80 dark:hover:border-blue-800/70',
        accentBar: 'from-blue-500 via-sky-400 to-blue-200/30',
        title: 'text-blue-900 dark:text-blue-300',
        icon: 'bg-blue-500/10 text-blue-600 ring-blue-500/20 dark:bg-blue-500/15 dark:text-blue-400',
    },
    amber: {
        card: 'border-border/80 bg-card hover:border-amber-300/80 dark:hover:border-amber-800/70',
        accentBar: 'from-amber-500 via-yellow-400 to-amber-200/30',
        title: 'text-amber-900 dark:text-amber-300',
        icon: 'bg-amber-500/10 text-amber-600 ring-amber-500/20 dark:bg-amber-500/15 dark:text-amber-400',
    },
} as const;

export function StatCard({
    title,
    subtitle,
    icon: Icon,
    value,
    usdAmount,
    khrAmount,
    description,
    variant = 'default',
    type = 'neutral',
}: StatCardProps) {
    const styles = VARIANT_STYLES[variant];
    const isDualCurrency = usdAmount !== undefined && khrAmount !== undefined;

    return (
        <Card
            className={`group relative gap-1.5 overflow-hidden rounded-2xl py-0 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${styles.card}`}
        >
            <div
                aria-hidden="true"
                className={`h-1 w-full bg-gradient-to-r ${styles.accentBar}`}
            />

            <CardHeader className="flex flex-row items-start justify-between gap-2.5 px-4 pt-3 pb-0.5">
                <div className="min-w-0 space-y-0.5">
                    <CardTitle
                        className={`text-sm font-semibold tracking-tight sm:text-base ${styles.title}`}
                    >
                        {title}
                    </CardTitle>
                    {subtitle && (
                        <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                            {subtitle}
                        </p>
                    )}
                </div>

                {Icon && (
                    <div
                        className={`shrink-0 rounded-xl p-2 ring-1 transition-transform duration-200 ring-inset group-hover:scale-105 ${styles.icon}`}
                    >
                        <Icon className="size-4.5" />
                    </div>
                )}
            </CardHeader>

            <CardContent className="space-y-1.5 px-4 pt-0 pb-3.5">
                {isDualCurrency ? (
                    <div className="space-y-1.5 rounded-xl bg-muted/45 px-3 py-2 dark:bg-muted/25">
                        <div className="flex items-baseline justify-between gap-2 border-b border-border/60 pb-1.5">
                            <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                USD ($)
                            </span>
                            <CurrencyDisplay
                                amount={usdAmount}
                                currency="USD"
                                size="lg"
                                colored
                                type={type}
                                className="tabular-nums"
                            />
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                            <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                KHR (៛)
                            </span>
                            <CurrencyDisplay
                                amount={khrAmount}
                                currency="KHR"
                                size="lg"
                                colored
                                type={type}
                                className="tabular-nums"
                            />
                        </div>
                    </div>
                ) : usdAmount !== undefined ? (
                    <div>
                        <CurrencyDisplay
                            amount={usdAmount}
                            currency="USD"
                            size="xl"
                            colored
                            type={type}
                            className="tabular-nums"
                        />
                    </div>
                ) : khrAmount !== undefined ? (
                    <div>
                        <CurrencyDisplay
                            amount={khrAmount}
                            currency="KHR"
                            size="xl"
                            colored
                            type={type}
                            className="tabular-nums"
                        />
                    </div>
                ) : (
                    <div className="font-mono text-2xl font-extrabold tracking-tight text-foreground tabular-nums sm:text-[28px]">
                        {value}
                    </div>
                )}

                {description && (
                    <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        {description}
                    </p>
                )}
            </CardContent>
        </Card>
    );
}
