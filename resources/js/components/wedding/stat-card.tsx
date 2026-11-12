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
    const borderColors = {
        default: 'border-border',
        emerald: 'border-emerald-200 dark:border-emerald-950 bg-emerald-50/20 dark:bg-emerald-950/10',
        rose: 'border-rose-200 dark:border-rose-950 bg-rose-50/20 dark:bg-rose-950/10',
        blue: 'border-blue-200 dark:border-blue-950 bg-blue-50/20 dark:bg-blue-950/10',
        amber: 'border-amber-200 dark:border-amber-950 bg-amber-50/20 dark:bg-amber-950/10',
    }[variant];

    const titleColors = {
        default: 'text-foreground',
        emerald: 'text-emerald-800 dark:text-emerald-300',
        rose: 'text-rose-800 dark:text-rose-300',
        blue: 'text-blue-800 dark:text-blue-300',
        amber: 'text-amber-800 dark:text-amber-300',
    }[variant];

    const iconBg = {
        default: 'bg-muted text-muted-foreground',
        emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300',
        rose: 'bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300',
        blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
        amber: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
    }[variant];

    const isDualCurrency = usdAmount !== undefined && khrAmount !== undefined;

    return (
        <Card className={`transition shadow-2xs hover:shadow-sm ${borderColors}`}>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <div>
                    <CardTitle className={`text-base font-bold ${titleColors}`}>
                        {title}
                    </CardTitle>
                    {subtitle && (
                        <p className="text-xs sm:text-sm text-muted-foreground pt-0.5 leading-relaxed">
                            {subtitle}
                        </p>
                    )}
                </div>

                {Icon && (
                    <div className={`rounded-xl p-2.5 shrink-0 ${iconBg}`}>
                        <Icon className="size-5" />
                    </div>
                )}
            </CardHeader>

            <CardContent className="space-y-2">
                {isDualCurrency ? (
                    <div className="space-y-1.5">
                        <div className="flex items-baseline justify-between border-b border-border/50 pb-1.5">
                            <span className="text-xs sm:text-sm text-muted-foreground font-medium">USD ($):</span>
                            <CurrencyDisplay
                                amount={usdAmount}
                                currency="USD"
                                size="lg"
                                colored
                                type={type}
                            />
                        </div>
                        <div className="flex items-baseline justify-between pt-0.5">
                            <span className="text-xs sm:text-sm text-muted-foreground font-medium">KHR (៛):</span>
                            <CurrencyDisplay
                                amount={khrAmount}
                                currency="KHR"
                                size="lg"
                                colored
                                type={type}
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
                        />
                    </div>
                ) : (
                    <div className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground">
                        {value}
                    </div>
                )}

                {description && (
                    <p className="text-xs sm:text-sm text-muted-foreground pt-1 leading-relaxed">
                        {description}
                    </p>
                )}
            </CardContent>
        </Card>
    );
}
