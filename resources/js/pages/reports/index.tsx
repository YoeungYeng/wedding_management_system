import { Head } from '@inertiajs/react';
import { DollarSign, FileText, Heart, Printer, TrendingDown, TrendingUp, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CurrencyDisplay, StatCard, StatusBadge } from '@/components/wedding';
import type { Expense, Gift, Guest, Wedding } from '@/types';

interface ReportsIndexProps {
    wedding: Wedding;
    guestStats: {
        total: number;
        confirmed: number;
        attended: number;
        pending: number;
        declined: number;
    };
    guests: Guest[];
    financialSummary: {
        gifts_usd: number;
        gifts_khr: number;
        expenses_usd: number;
        expenses_khr: number;
        net_usd: number;
        net_khr: number;
    };
    gifts: Gift[];
    expenses: Expense[];
    expensesByCategory: Array<{
        category: string;
        currency: 'USD' | 'KHR';
        total: string | number;
    }>;
}

export default function ReportsIndex({
    wedding,
    guestStats,
    guests,
    financialSummary,
    gifts,
    expenses,
    expensesByCategory,
}: ReportsIndexProps) {
    return (
        <>
            <Head title="Wedding Summary Reports" />

            <div className="flex flex-col gap-8 p-4 md:p-8 max-w-6xl mx-auto">
                {/* Header & Print Control */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center print:border-b print:pb-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <Heart className="size-6 text-rose-500 fill-rose-500" />
                            <h1 className="text-2xl font-bold tracking-tight">
                                {wedding.groom_name} &amp; {wedding.bride_name}
                            </h1>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Official Wedding Master Report &amp; Accounting Balance Sheet (FR-11)
                        </p>
                        <div className="mt-1 text-xs text-muted-foreground">
                            Event Date: {wedding.wedding_date} • Location: {wedding.location}
                        </div>
                    </div>

                    <div className="print:hidden">
                        <Button onClick={() => window.print()} className="gap-2">
                            <Printer className="size-4" />
                            Print / Save as PDF
                        </Button>
                    </div>
                </div>

                {/* Financial Balance Overview Cards */}
                <div>
                    <h2 className="mb-3 text-sm font-semibold tracking-tight uppercase text-muted-foreground">
                        I. Financial Ledger &amp; Currency Balance
                    </h2>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <StatCard
                            title="Total Monetary Gifts"
                            subtitle="ចំណងដៃទទួលបានសរុប"
                            icon={TrendingUp}
                            usdAmount={financialSummary.gifts_usd}
                            khrAmount={financialSummary.gifts_khr}
                            variant="emerald"
                            type="gift"
                            description={`${gifts.length} total gift envelopes recorded`}
                        />

                        <StatCard
                            title="Total Wedding Expenses"
                            subtitle="ការចំណាយមង្គលការសរុប"
                            icon={TrendingDown}
                            usdAmount={financialSummary.expenses_usd}
                            khrAmount={financialSummary.expenses_khr}
                            variant="rose"
                            type="expense"
                            description={`${expenses.length} budgeted line items`}
                        />

                        <StatCard
                            title="Net Wedding Balance"
                            subtitle="សមតុល្យចុងក្រោយសរុប"
                            icon={DollarSign}
                            usdAmount={financialSummary.net_usd}
                            khrAmount={financialSummary.net_khr}
                            variant="blue"
                            type="neutral"
                            description="Net financial result after expenses"
                        />
                    </div>
                </div>

                {/* Expenses by Category Breakdown */}
                <div>
                    <h2 className="mb-3 text-sm font-semibold tracking-tight uppercase text-muted-foreground">
                        II. Expenses Grouped by Category
                    </h2>
                    <Card>
                        <CardContent className="p-0 overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-muted/50 text-xs uppercase text-muted-foreground border-y">
                                    <tr>
                                        <th className="px-4 py-3 font-medium">Category</th>
                                        <th className="px-4 py-3 font-medium">Currency</th>
                                        <th className="px-4 py-3 font-medium text-right">Subtotal</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {expensesByCategory.map((item, idx) => (
                                        <tr key={idx} className="hover:bg-muted/30">
                                            <td className="px-4 py-3 font-medium">{item.category}</td>
                                            <td className="px-4 py-3 text-xs">{item.currency}</td>
                                            <td className="px-4 py-3 text-right">
                                                <CurrencyDisplay
                                                    amount={Number(item.total)}
                                                    currency={item.currency}
                                                    size="md"
                                                    colored
                                                    type="expense"
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </CardContent>
                    </Card>
                </div>

                {/* Guest Attendance Breakdown */}
                <div>
                    <h2 className="mb-3 text-sm font-semibold tracking-tight uppercase text-muted-foreground">
                        III. Guest Attendance &amp; Seating Roster
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-4 mb-4">
                        <div className="rounded-lg border bg-card p-3 text-center">
                            <div className="text-xs text-muted-foreground">Total Invited</div>
                            <div className="text-xl font-bold">{guestStats.total}</div>
                        </div>
                        <div className="rounded-lg border bg-emerald-50/50 dark:bg-emerald-950/20 p-3 text-center">
                            <div className="text-xs text-emerald-700">Confirmed</div>
                            <div className="text-xl font-bold text-emerald-700">{guestStats.confirmed}</div>
                        </div>
                        <div className="rounded-lg border bg-amber-50/50 dark:bg-amber-950/20 p-3 text-center">
                            <div className="text-xs text-amber-700">Pending</div>
                            <div className="text-xl font-bold text-amber-700">{guestStats.pending}</div>
                        </div>
                        <div className="rounded-lg border bg-rose-50/50 dark:bg-rose-950/20 p-3 text-center">
                            <div className="text-xs text-rose-700">Declined</div>
                            <div className="text-xl font-bold text-rose-700">{guestStats.declined}</div>
                        </div>
                    </div>

                    <Card>
                        <CardContent className="p-0 overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-muted/50 text-xs uppercase text-muted-foreground border-y">
                                    <tr>
                                        <th className="px-4 py-3 font-medium">#</th>
                                        <th className="px-4 py-3 font-medium">Guest Name</th>
                                        <th className="px-4 py-3 font-medium">Phone</th>
                                        <th className="px-4 py-3 font-medium">Relationship</th>
                                        <th className="px-4 py-3 font-medium">Table</th>
                                        <th className="px-4 py-3 font-medium text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {guests.map((guest, idx) => (
                                        <tr key={guest.id} className="hover:bg-muted/30">
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {idx + 1}
                                            </td>
                                            <td className="px-4 py-3 font-medium">{guest.full_name}</td>
                                            <td className="px-4 py-3 text-muted-foreground text-xs">
                                                {guest.phone || '—'}
                                            </td>
                                            <td className="px-4 py-3 text-xs">
                                                {guest.relationship || 'Guest'}
                                            </td>
                                            <td className="px-4 py-3 font-medium text-xs">
                                                {guest.table_number || '—'}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <StatusBadge status={guest.status} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

ReportsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Reports',
            href: '/reports',
        },
    ],
};

