import { Head } from '@inertiajs/react';
import {
    Activity,
    CalendarCheck2,
    DollarSign,
    Heart,
    ListChecks,
    Printer,
    TrendingDown,
    TrendingUp,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CurrencyDisplay, StatCard, StatusBadge } from '@/components/wedding';
import type {
    ActivityLogItem,
    Expense,
    Gift,
    Guest,
    ServiceBooking,
    Wedding,
} from '@/types';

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
        paid_usd: number;
        paid_khr: number;
        unpaid_usd: number;
        unpaid_khr: number;
        budget_usd: number;
        budget_khr: number;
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
    bookings: ServiceBooking[];
    bookingSummary: {
        total: number;
        pending: number;
        confirmed: number;
        completed: number;
        cancelled: number;
        committed_usd: number;
        committed_khr: number;
    };
    checklistSummary: {
        total: number;
        completed: number;
        pending: number;
    };
    activityLogs: ActivityLogItem[];
}

export default function ReportsIndex({
    wedding,
    guestStats,
    guests,
    financialSummary,
    gifts,
    expenses,
    expensesByCategory,
    bookings,
    bookingSummary,
    checklistSummary,
    activityLogs,
}: ReportsIndexProps) {
    return (
        <>
            <Head title="Wedding Summary Reports" />

            <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-5 p-4 md:p-5">
                {/* Header & Print Control */}
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border/80 bg-card px-5 py-4 shadow-2xs sm:flex-row sm:items-center print:rounded-none print:border-0 print:border-b print:px-0 print:pb-4 print:shadow-none">
                    <div className="flex items-start gap-3.5 sm:items-center">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/20 ring-inset dark:text-rose-400">
                            <Heart className="size-5.5 fill-rose-500" />
                        </div>
                        <div>
                            <h1 className="font-serif text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                                {wedding.groom_name} &amp; {wedding.bride_name}
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Official Wedding Master Report, Booking Status
                                &amp; Usage Log · របាយការណ៍សរុប
                            </p>
                            <div className="mt-0.5 text-xs text-muted-foreground">
                                Event Date: {wedding.wedding_date} • Location:{' '}
                                {wedding.location}
                            </div>
                        </div>
                    </div>

                    <div className="print:hidden">
                        <Button
                            onClick={() => window.print()}
                            className="gap-2 rounded-xl bg-rose-600 text-white shadow-xs hover:bg-rose-700"
                        >
                            <Printer className="size-4" />
                            Print / Save as PDF
                        </Button>
                    </div>
                </div>

                {/* Financial Balance, Budget & Payment Status Overview */}
                <section className="space-y-2.5">
                    <h2 className="text-xs font-bold tracking-wider text-muted-foreground uppercase sm:text-sm">
                        I. Financial Ledger, Budget Limits &amp; Payment Status
                    </h2>
                    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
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
                            description={`${expenses.length} line items · Paid $${financialSummary.paid_usd.toLocaleString()}`}
                        />

                        <StatCard
                            title="Remaining Unpaid Bills"
                            subtitle="ប្រាក់នៅជំពាក់មិនទាន់បង់"
                            usdAmount={financialSummary.unpaid_usd}
                            khrAmount={financialSummary.unpaid_khr}
                            variant="amber"
                            type="neutral"
                            description={`Planned Budget: $${financialSummary.budget_usd.toLocaleString()} USD`}
                        />

                        <StatCard
                            title="Net Wedding Balance"
                            subtitle="សមតុល្យចុងក្រោយសរុប"
                            icon={DollarSign}
                            usdAmount={financialSummary.net_usd}
                            khrAmount={financialSummary.net_khr}
                            variant="blue"
                            type="neutral"
                            description="Gifts minus recorded expenses"
                        />
                    </div>
                </section>

                {/* Service Bookings Status & Checklist Summary */}
                <section className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="flex items-center gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase sm:text-sm">
                            <CalendarCheck2 className="size-4 text-rose-500" />
                            II. Service Bookings Status &amp; Checklist Progress
                        </h2>
                        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                            <ListChecks className="size-4 text-emerald-600" />
                            Checklist Completed: {checklistSummary.completed}/
                            {checklistSummary.total}
                        </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-4">
                        <div className="rounded-2xl border border-border/80 bg-card p-3.5 text-center shadow-2xs">
                            <div className="text-xs font-semibold text-muted-foreground">
                                Total Bookings
                            </div>
                            <div className="mt-1 font-mono text-2xl font-extrabold tabular-nums">
                                {bookingSummary.total}
                            </div>
                        </div>
                        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-3.5 text-center shadow-2xs dark:border-emerald-900/60 dark:bg-emerald-950/20">
                            <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                Confirmed / Completed
                            </div>
                            <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-700 tabular-nums dark:text-emerald-300">
                                {bookingSummary.confirmed +
                                    bookingSummary.completed}
                            </div>
                        </div>
                        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-3.5 text-center shadow-2xs dark:border-amber-900/60 dark:bg-amber-950/20">
                            <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                                Pending Review
                            </div>
                            <div className="mt-1 font-mono text-2xl font-extrabold text-amber-700 tabular-nums dark:text-amber-300">
                                {bookingSummary.pending}
                            </div>
                        </div>
                        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-3.5 text-center shadow-2xs dark:border-rose-900/60 dark:bg-rose-950/20">
                            <div className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                                Cancelled
                            </div>
                            <div className="mt-1 font-mono text-2xl font-extrabold text-rose-700 tabular-nums dark:text-rose-300">
                                {bookingSummary.cancelled}
                            </div>
                        </div>
                    </div>

                    <Card className="gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs">
                        <CardContent className="overflow-x-auto p-0">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-border/60 bg-muted/35 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                    <tr>
                                        <th className="px-4 py-3 sm:px-5">
                                            Service Package
                                        </th>
                                        <th className="px-4 py-3">Provider</th>
                                        <th className="px-4 py-3">
                                            Booking Date
                                        </th>
                                        <th className="px-4 py-3">
                                            Agreed Price
                                        </th>
                                        <th className="px-4 py-3 text-right sm:px-5">
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                    {bookings.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={5}
                                                className="px-4 py-6 text-center text-sm text-muted-foreground"
                                            >
                                                No service bookings recorded
                                                yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        bookings.map((booking) => (
                                            <tr
                                                key={booking.id}
                                                className="transition-colors hover:bg-muted/35"
                                            >
                                                <td className="px-4 py-3 font-semibold sm:px-5">
                                                    {booking.service_package
                                                        ?.name || 'Service'}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-muted-foreground sm:text-sm">
                                                    {booking.service_package
                                                        ?.provider_name || '—'}
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                                    {booking.booking_date}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {Number(
                                                        booking.agreed_price_usd,
                                                    ) > 0 && (
                                                        <CurrencyDisplay
                                                            amount={Number(
                                                                booking.agreed_price_usd,
                                                            )}
                                                            currency="USD"
                                                            size="sm"
                                                            className="font-semibold tabular-nums"
                                                        />
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-right sm:px-5">
                                                    <StatusBadge
                                                        status={booking.status}
                                                    />
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </CardContent>
                    </Card>
                </section>

                {/* Expenses by Category Breakdown */}
                <section className="space-y-2.5">
                    <h2 className="text-xs font-bold tracking-wider text-muted-foreground uppercase sm:text-sm">
                        III. Expenses Grouped by Category
                    </h2>
                    <Card className="gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs">
                        <CardContent className="overflow-x-auto p-0">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-border/60 bg-muted/35 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                    <tr>
                                        <th className="px-4 py-3 sm:px-5">
                                            Category
                                        </th>
                                        <th className="px-4 py-3">Currency</th>
                                        <th className="px-4 py-3 text-right sm:px-5">
                                            Subtotal
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                    {expensesByCategory.map((item, idx) => (
                                        <tr
                                            key={idx}
                                            className="transition-colors hover:bg-muted/35"
                                        >
                                            <td className="px-4 py-3 font-semibold sm:px-5">
                                                {item.category}
                                            </td>
                                            <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                                {item.currency}
                                            </td>
                                            <td className="px-4 py-3 text-right sm:px-5">
                                                <CurrencyDisplay
                                                    amount={Number(item.total)}
                                                    currency={item.currency}
                                                    size="md"
                                                    colored
                                                    type="expense"
                                                    className="tabular-nums"
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </CardContent>
                    </Card>
                </section>

                {/* Guest Attendance Breakdown */}
                <section className="space-y-3">
                    <h2 className="text-xs font-bold tracking-wider text-muted-foreground uppercase sm:text-sm">
                        IV. Guest Attendance &amp; Seating Roster
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-4">
                        <div className="rounded-2xl border border-border/80 bg-card p-3.5 text-center shadow-2xs">
                            <div className="text-xs font-semibold text-muted-foreground">
                                Total Invited
                            </div>
                            <div className="mt-1 font-mono text-2xl font-extrabold tabular-nums">
                                {guestStats.total}
                            </div>
                        </div>
                        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-3.5 text-center shadow-2xs dark:border-emerald-900/60 dark:bg-emerald-950/20">
                            <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                Confirmed
                            </div>
                            <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-700 tabular-nums dark:text-emerald-300">
                                {guestStats.confirmed}
                            </div>
                        </div>
                        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-3.5 text-center shadow-2xs dark:border-amber-900/60 dark:bg-amber-950/20">
                            <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                                Pending
                            </div>
                            <div className="mt-1 font-mono text-2xl font-extrabold text-amber-700 tabular-nums dark:text-amber-300">
                                {guestStats.pending}
                            </div>
                        </div>
                        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-3.5 text-center shadow-2xs dark:border-rose-900/60 dark:bg-rose-950/20">
                            <div className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                                Declined
                            </div>
                            <div className="mt-1 font-mono text-2xl font-extrabold text-rose-700 tabular-nums dark:text-rose-300">
                                {guestStats.declined}
                            </div>
                        </div>
                    </div>

                    <Card className="gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs">
                        <CardContent className="overflow-x-auto p-0">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-border/60 bg-muted/35 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                    <tr>
                                        <th className="px-4 py-3 sm:px-5">#</th>
                                        <th className="px-4 py-3">
                                            Guest Name
                                        </th>
                                        <th className="px-4 py-3">Phone</th>
                                        <th className="px-4 py-3">
                                            Relationship
                                        </th>
                                        <th className="px-4 py-3">Table</th>
                                        <th className="px-4 py-3 text-right sm:px-5">
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                    {guests.map((guest, idx) => (
                                        <tr
                                            key={guest.id}
                                            className="transition-colors hover:bg-muted/35"
                                        >
                                            <td className="px-4 py-3 font-mono text-xs text-muted-foreground sm:px-5">
                                                {idx + 1}
                                            </td>
                                            <td className="px-4 py-3 font-semibold">
                                                {guest.full_name}
                                            </td>
                                            <td className="px-4 py-3 font-mono text-xs text-muted-foreground sm:text-sm">
                                                {guest.phone || '—'}
                                            </td>
                                            <td className="px-4 py-3 text-xs sm:text-sm">
                                                {guest.relationship || 'Guest'}
                                            </td>
                                            <td className="px-4 py-3 text-xs font-semibold sm:text-sm">
                                                {guest.table_number || '—'}
                                            </td>
                                            <td className="px-4 py-3 text-right sm:px-5">
                                                <StatusBadge
                                                    status={guest.status}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </CardContent>
                    </Card>
                </section>

                {/* System Usage & Activity Logs */}
                <section className="space-y-2.5">
                    <h2 className="flex items-center gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase sm:text-sm">
                        <Activity className="size-4 text-rose-500" />
                        V. System Usage &amp; Recent Activity Logs ·
                        សកម្មភាពប្រើប្រាស់
                    </h2>
                    <Card className="gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs">
                        <CardContent className="overflow-x-auto p-0">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-border/60 bg-muted/35 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                    <tr>
                                        <th className="px-4 py-3 sm:px-5">
                                            Module
                                        </th>
                                        <th className="px-4 py-3">Action</th>
                                        <th className="px-4 py-3">
                                            Activity Description
                                        </th>
                                        <th className="px-4 py-3">
                                            Staff User
                                        </th>
                                        <th className="px-4 py-3 text-right sm:px-5">
                                            Recorded At
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/60">
                                    {activityLogs.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={5}
                                                className="px-4 py-6 text-center text-sm text-muted-foreground"
                                            >
                                                No activity logs recorded yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        activityLogs.map((log) => (
                                            <tr
                                                key={log.id}
                                                className="transition-colors hover:bg-muted/35"
                                            >
                                                <td className="px-4 py-3 sm:px-5">
                                                    <Badge
                                                        variant="secondary"
                                                        className="rounded-full text-xs font-semibold"
                                                    >
                                                        {log.module}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs font-semibold text-foreground uppercase">
                                                    {log.action}
                                                </td>
                                                <td className="px-4 py-3 text-xs sm:text-sm">
                                                    {log.description}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-muted-foreground">
                                                    {log.user?.name || 'System'}
                                                </td>
                                                <td className="px-4 py-3 text-right font-mono text-xs text-muted-foreground sm:px-5">
                                                    {new Date(
                                                        log.created_at,
                                                    ).toLocaleString()}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </CardContent>
                    </Card>
                </section>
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
