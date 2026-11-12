import { Head } from '@inertiajs/react';
import { DollarSign, FileText, Heart, Printer, TrendingDown, TrendingUp, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
    const formatUsd = (num: number) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);

    const formatKhr = (num: number) =>
        new Intl.NumberFormat('km-KH', { maximumFractionDigits: 0 }).format(num) + ' ៛';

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
                        <Card className="border-emerald-200 bg-emerald-50/20 dark:bg-emerald-950/10">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                                    <TrendingUp className="size-4" />
                                    Total Monetary Gifts
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-1">
                                <div className="text-xl font-bold text-emerald-700 dark:text-emerald-400">
                                    {formatUsd(financialSummary.gifts_usd)}
                                </div>
                                <div className="text-xl font-bold text-emerald-700 dark:text-emerald-400">
                                    {formatKhr(financialSummary.gifts_khr)}
                                </div>
                                <p className="text-xs text-muted-foreground pt-1">
                                    {gifts.length} total gift envelopes recorded
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="border-rose-200 bg-rose-50/20 dark:bg-rose-950/10">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-semibold text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                                    <TrendingDown className="size-4" />
                                    Total Wedding Expenses
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-1">
                                <div className="text-xl font-bold text-rose-700 dark:text-rose-400">
                                    {formatUsd(financialSummary.expenses_usd)}
                                </div>
                                <div className="text-xl font-bold text-rose-700 dark:text-rose-400">
                                    {formatKhr(financialSummary.expenses_khr)}
                                </div>
                                <p className="text-xs text-muted-foreground pt-1">
                                    {expenses.length} budgeted line items
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="border-blue-200 bg-blue-50/20 dark:bg-blue-950/10">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-semibold text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
                                    <DollarSign className="size-4" />
                                    Net Wedding Balance
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-1">
                                <div
                                    className={`text-xl font-bold ${
                                        financialSummary.net_usd >= 0
                                            ? 'text-emerald-700 dark:text-emerald-400'
                                            : 'text-rose-700 dark:text-rose-400'
                                    }`}
                                >
                                    {formatUsd(financialSummary.net_usd)}
                                </div>
                                <div
                                    className={`text-xl font-bold ${
                                        financialSummary.net_khr >= 0
                                            ? 'text-emerald-700 dark:text-emerald-400'
                                            : 'text-rose-700 dark:text-rose-400'
                                    }`}
                                >
                                    {formatKhr(financialSummary.net_khr)}
                                </div>
                                <p className="text-xs text-muted-foreground pt-1">
                                    Net savings after expenses
                                </p>
                            </CardContent>
                        </Card>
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
                                            <td className="px-4 py-3 font-bold text-right">
                                                {item.currency === 'USD'
                                                    ? formatUsd(Number(item.total))
                                                    : formatKhr(Number(item.total))}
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
                                                <Badge
                                                    variant={
                                                        guest.status === 'confirmed'
                                                            ? 'default'
                                                            : guest.status === 'declined'
                                                              ? 'destructive'
                                                              : 'secondary'
                                                    }
                                                    className="capitalize text-[10px]"
                                                >
                                                    {guest.status}
                                                </Badge>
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

