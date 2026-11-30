import { BarChart3, PieChart } from 'lucide-react';
import { useState } from 'react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { formatCurrency } from '@/components/wedding/currency-display';

interface ExpenseCategoryItem {
    category: string;
    currency: string;
    total: number;
}

interface DashboardChartsProps {
    guestCounts: {
        total: number;
        confirmed: number;
        pending: number;
        declined: number;
        attended: number;
    };
    finance: {
        gifts_usd: number;
        gifts_khr: number;
        expenses_usd: number;
        expenses_khr: number;
        net_usd: number;
        net_khr: number;
    };
    expensesByCategory: ExpenseCategoryItem[];
}

const CATEGORY_COLORS = [
    'bg-rose-500',
    'bg-amber-500',
    'bg-blue-500',
    'bg-emerald-500',
    'bg-violet-500',
    'bg-pink-500',
] as const;

export function DashboardCharts({
    guestCounts,
    finance,
    expensesByCategory,
}: DashboardChartsProps) {
    const [activeStatus, setActiveStatus] = useState<string | null>(null);
    const [currency, setCurrency] = useState<'USD' | 'KHR'>('USD');

    const statusSegments = [
        {
            key: 'confirmed',
            label: 'Confirmed',
            khmer: 'បញ្ជាក់ចូលរួម',
            value: guestCounts.confirmed,
            stroke: '#10b981',
            dotClass: 'bg-emerald-500',
            pillClass:
                'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
        },
        {
            key: 'attended',
            label: 'Attended',
            khmer: 'បានចូលរួម',
            value: guestCounts.attended,
            stroke: '#3b82f6',
            dotClass: 'bg-blue-500',
            pillClass: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
        },
        {
            key: 'pending',
            label: 'Pending',
            khmer: 'កំពុងរង់ចាំ',
            value: guestCounts.pending,
            stroke: '#f59e0b',
            dotClass: 'bg-amber-500',
            pillClass: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
        },
        {
            key: 'declined',
            label: 'Declined',
            khmer: 'បដិសេធ',
            value: guestCounts.declined,
            stroke: '#f43f5e',
            dotClass: 'bg-rose-500',
            pillClass: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
        },
    ];

    const segmentSum = statusSegments.reduce(
        (sum, item) => sum + item.value,
        0,
    );
    const radius = 64;
    const circumference = 2 * Math.PI * radius;

    let runningOffset = 0;
    const computedArcs = statusSegments.map((segment) => {
        const ratio = segmentSum > 0 ? segment.value / segmentSum : 0;
        const arcLength = ratio * circumference;
        const dashOffset = -runningOffset;
        runningOffset += arcLength;

        return {
            ...segment,
            percent: segmentSum > 0 ? Math.round(ratio * 100) : 0,
            arcLength,
            dashOffset,
        };
    });

    const focusedSegment =
        computedArcs.find((item) => item.key === activeStatus) ?? null;

    // Financial Chart calculations for selected currency
    const activeGifts =
        currency === 'USD' ? finance.gifts_usd : finance.gifts_khr;
    const activeExpenses =
        currency === 'USD' ? finance.expenses_usd : finance.expenses_khr;
    const activeNet = currency === 'USD' ? finance.net_usd : finance.net_khr;
    const financeMax = Math.max(activeGifts, activeExpenses, 1);

    const giftsPercent = Math.round((activeGifts / financeMax) * 100);
    const expensesPercent = Math.round((activeExpenses / financeMax) * 100);

    const filteredCategories = expensesByCategory
        .filter((item) => item.currency === currency && item.total > 0)
        .sort((a, b) => b.total - a.total)
        .slice(0, 5);

    const categoryTotal = filteredCategories.reduce(
        (sum, item) => sum + item.total,
        0,
    );

    return (
        <div className="grid gap-4 lg:grid-cols-12">
            {/* Guest Attendance Donut Chart */}
            <Card className="gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs lg:col-span-5">
                <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 bg-muted/20 px-4 py-3">
                    <div className="flex items-center gap-2.5">
                        <div className="flex size-8 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/20 ring-inset dark:text-rose-400">
                            <PieChart className="size-4" />
                        </div>
                        <div>
                            <CardTitle className="text-sm font-bold sm:text-base">
                                Guest RSVP Distribution
                            </CardTitle>
                            <CardDescription className="text-xs sm:text-sm">
                                សមាមាត្រភ្ញៀវតាមស្ថានភាពចូលរួម
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="p-4">
                    {segmentSum === 0 ? (
                        <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-muted/20 text-center">
                            <p className="text-sm font-semibold text-foreground">
                                No guest data yet
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                                Add guests to visualize attendance statistics.
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
                            {/* Interactive SVG Donut */}
                            <div className="relative flex size-40 shrink-0 items-center justify-center">
                                <svg
                                    viewBox="0 0 160 160"
                                    className="size-full -rotate-90"
                                    role="img"
                                    aria-label="Guest attendance breakdown chart"
                                >
                                    <circle
                                        cx="80"
                                        cy="80"
                                        r={radius}
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="16"
                                        className="text-muted/40"
                                    />
                                    {computedArcs.map((arc) => {
                                        if (arc.value === 0) {
                                            return null;
                                        }

                                        const isFocused =
                                            activeStatus === arc.key;
                                        const isDimmed =
                                            activeStatus !== null && !isFocused;

                                        return (
                                            <circle
                                                key={arc.key}
                                                cx="80"
                                                cy="80"
                                                r={radius}
                                                fill="none"
                                                stroke={arc.stroke}
                                                strokeWidth={
                                                    isFocused ? '20' : '16'
                                                }
                                                strokeDasharray={`${arc.arcLength} ${circumference}`}
                                                strokeDashoffset={
                                                    arc.dashOffset
                                                }
                                                className="cursor-pointer transition-all duration-300"
                                                style={{
                                                    opacity: isDimmed
                                                        ? 0.35
                                                        : 1,
                                                }}
                                                onMouseEnter={() =>
                                                    setActiveStatus(arc.key)
                                                }
                                                onMouseLeave={() =>
                                                    setActiveStatus(null)
                                                }
                                            />
                                        );
                                    })}
                                </svg>

                                {/* Center Readout */}
                                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                                    <span className="font-mono text-2xl font-extrabold tracking-tight text-foreground tabular-nums">
                                        {focusedSegment
                                            ? focusedSegment.value
                                            : guestCounts.total}
                                    </span>
                                    <span className="text-xs font-semibold text-muted-foreground">
                                        {focusedSegment
                                            ? `${focusedSegment.label} (${focusedSegment.percent}%)`
                                            : 'Total Invited'}
                                    </span>
                                </div>
                            </div>

                            {/* Interactive Legend */}
                            <div className="grid w-full gap-2">
                                {computedArcs.map((arc) => {
                                    const isFocused = activeStatus === arc.key;
                                    return (
                                        <button
                                            key={arc.key}
                                            type="button"
                                            onMouseEnter={() =>
                                                setActiveStatus(arc.key)
                                            }
                                            onMouseLeave={() =>
                                                setActiveStatus(null)
                                            }
                                            className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition-all ${
                                                isFocused
                                                    ? 'border-border bg-muted/60 shadow-2xs'
                                                    : 'border-transparent bg-muted/25 hover:bg-muted/45'
                                            }`}
                                        >
                                            <div className="flex min-w-0 items-center gap-2.5">
                                                <span
                                                    className={`size-2.5 shrink-0 rounded-full ${arc.dotClass}`}
                                                />
                                                <div className="min-w-0">
                                                    <div className="truncate text-sm font-semibold text-foreground">
                                                        {arc.label}
                                                    </div>
                                                    <div className="truncate text-xs leading-relaxed text-muted-foreground">
                                                        {arc.khmer}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-2">
                                                <span className="font-mono text-sm font-bold text-foreground tabular-nums">
                                                    {arc.value}
                                                </span>
                                                <span
                                                    className={`rounded-full px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${arc.pillClass}`}
                                                >
                                                    {arc.percent}%
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Financial Comparison & Expense Breakdown Chart */}
            <Card className="gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs lg:col-span-7">
                <CardHeader className="flex flex-col justify-between gap-2.5 border-b border-border/60 bg-muted/20 px-4 py-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2.5">
                        <div className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/20 ring-inset dark:text-emerald-400">
                            <BarChart3 className="size-4" />
                        </div>
                        <div>
                            <CardTitle className="text-sm font-bold sm:text-base">
                                Financial &amp; Expense Chart
                            </CardTitle>
                            <CardDescription className="text-xs sm:text-sm">
                                ការប្រៀបធៀបចំណងដៃ និងការចំណាយតាមប្រភេទ
                            </CardDescription>
                        </div>
                    </div>

                    {/* Currency Switcher */}
                    <div className="inline-flex self-start rounded-xl border border-border/80 bg-background p-0.5 shadow-2xs sm:self-auto">
                        <button
                            type="button"
                            onClick={() => setCurrency('USD')}
                            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors sm:text-sm ${
                                currency === 'USD'
                                    ? 'bg-rose-600 text-white shadow-xs'
                                    : 'text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            USD ($)
                        </button>
                        <button
                            type="button"
                            onClick={() => setCurrency('KHR')}
                            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors sm:text-sm ${
                                currency === 'KHR'
                                    ? 'bg-rose-600 text-white shadow-xs'
                                    : 'text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            KHR (៛)
                        </button>
                    </div>
                </CardHeader>

                <CardContent className="space-y-4 p-4">
                    {/* Gifts vs Expenses Visual Bars */}
                    <div className="space-y-3 rounded-xl border border-border/60 bg-muted/20 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold tracking-wider text-muted-foreground uppercase sm:text-sm">
                                Gifts vs. Expenses ({currency})
                            </span>
                            <span
                                className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums sm:text-sm ${
                                    activeNet >= 0
                                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                        : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                }`}
                            >
                                Net: {formatCurrency(activeNet, currency)}
                            </span>
                        </div>

                        <div className="space-y-3">
                            {/* Gifts Bar */}
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs sm:text-sm">
                                    <span className="font-semibold text-foreground">
                                        Gifts Received (ចំណងដៃ)
                                    </span>
                                    <span className="font-mono font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
                                        {formatCurrency(activeGifts, currency)}
                                    </span>
                                </div>
                                <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                                    <div
                                        style={{
                                            width: `${activeGifts > 0 ? Math.max(giftsPercent, 4) : 0}%`,
                                        }}
                                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                                    />
                                </div>
                            </div>

                            {/* Expenses Bar */}
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs sm:text-sm">
                                    <span className="font-semibold text-foreground">
                                        Total Expenses (ការចំណាយ)
                                    </span>
                                    <span className="font-mono font-bold text-rose-700 tabular-nums dark:text-rose-400">
                                        {formatCurrency(
                                            activeExpenses,
                                            currency,
                                        )}
                                    </span>
                                </div>
                                <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                                    <div
                                        style={{
                                            width: `${activeExpenses > 0 ? Math.max(expensesPercent, 4) : 0}%`,
                                        }}
                                        className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-500"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Top Expense Categories Bar Chart */}
                    <div className="space-y-3">
                        <div className="text-xs font-bold tracking-wider text-muted-foreground uppercase sm:text-sm">
                            Expense Breakdown by Category ({currency})
                        </div>

                        {filteredCategories.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-border/80 bg-muted/15 px-4 py-6 text-center text-sm text-muted-foreground">
                                No expenses recorded in {currency} yet.
                            </div>
                        ) : (
                            <div className="space-y-2.5">
                                {filteredCategories.map((item, idx) => {
                                    const share =
                                        categoryTotal > 0
                                            ? Math.round(
                                                  (item.total / categoryTotal) *
                                                      100,
                                              )
                                            : 0;
                                    const barColor =
                                        CATEGORY_COLORS[
                                            idx % CATEGORY_COLORS.length
                                        ];

                                    return (
                                        <div
                                            key={`${item.category}-${item.currency}`}
                                            className="space-y-1"
                                        >
                                            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                                                <div className="flex min-w-0 items-center gap-2">
                                                    <span
                                                        className={`size-2.5 shrink-0 rounded-full ${barColor}`}
                                                    />
                                                    <span className="truncate font-semibold text-foreground capitalize">
                                                        {item.category}
                                                    </span>
                                                </div>
                                                <div className="flex shrink-0 items-center gap-2 font-mono tabular-nums">
                                                    <span className="text-muted-foreground">
                                                        {share}%
                                                    </span>
                                                    <span className="font-bold text-foreground">
                                                        {formatCurrency(
                                                            item.total,
                                                            currency,
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                                                <div
                                                    style={{
                                                        width: `${Math.max(share, 3)}%`,
                                                    }}
                                                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
