import { Head, Link } from '@inertiajs/react';
import {
    Calendar,
    CheckCircle2,
    Clock,
    DollarSign,
    ExternalLink,
    Gift,
    Heart,
    MapPin,
    Plus,
    ReceiptText,
    TrendingDown,
    TrendingUp,
    UserCheck,
    Users,
    XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Guest, Schedule, Wedding } from '@/types';

interface DashboardProps {
    wedding: Wedding;
    guestCounts: {
        total: number;
        confirmed: number;
        pending: number;
        declined: number;
        attended: number;
        attending_pax: number;
    };
    finance: {
        gifts_usd: number;
        gifts_khr: number;
        expenses_usd: number;
        expenses_khr: number;
        net_usd: number;
        net_khr: number;
    };
    recentGuests: Guest[];
    recentGifts: Array<{
        id: number;
        donor_name: string;
        amount: number;
        currency: 'USD' | 'KHR';
        received_at: string;
    }>;
    schedules: Schedule[];
}

export default function Dashboard({
    wedding,
    guestCounts,
    finance,
    recentGuests,
    recentGifts,
    schedules,
}: DashboardProps) {
    // Calculate days remaining
    const weddingDate = new Date(wedding.wedding_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffTime = weddingDate.getTime() - today.getTime();
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const formatUsd = (num: number) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);

    const formatKhr = (num: number) =>
        new Intl.NumberFormat('km-KH', { maximumFractionDigits: 0 }).format(num) + ' ៛';

    return (
        <>
            <Head title="Wedding Dashboard" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                {/* Hero Wedding Header */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 p-6 text-white shadow-md">
                    <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
                        <div className="space-y-1.5">
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                                <Heart className="size-3.5 fill-current" />
                                <span>Wedding Management System</span>
                            </div>
                            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                                {wedding.groom_name} &amp; {wedding.bride_name}
                            </h1>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-white/90 md:text-sm">
                                <span className="flex items-center gap-1">
                                    <Calendar className="size-4" />
                                    {new Date(wedding.wedding_date).toLocaleDateString('km-KH', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                    })}
                                </span>
                                <span className="flex items-center gap-1">
                                    <MapPin className="size-4" />
                                    {wedding.location}
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <div className="rounded-xl bg-white/15 px-4 py-2.5 text-center backdrop-blur-md">
                                <div className="text-2xl font-extrabold">
                                    {daysRemaining > 0 ? daysRemaining : 0}
                                </div>
                                <div className="text-[11px] font-medium tracking-wide uppercase text-white/80">
                                    {daysRemaining >= 0 ? 'Days Remaining' : 'Completed'}
                                </div>
                            </div>
                            <Button
                                asChild
                                variant="secondary"
                                className="bg-white text-rose-600 shadow-sm hover:bg-white/90"
                            >
                                <a href={`/invitation/${wedding.slug}`} target="_blank" rel="noreferrer">
                                    <ExternalLink className="mr-1.5 size-4" />
                                    Public Invitation
                                </a>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Quick Navigation / Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-sm font-semibold text-muted-foreground">
                        Quick Management Actions
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button asChild size="sm" variant="outline">
                            <Link href="/guests">
                                <Plus className="mr-1 size-3.5" />
                                Manage Guests
                            </Link>
                        </Button>
                        <Button asChild size="sm" variant="outline">
                            <Link href="/gifts">
                                <Gift className="mr-1 size-3.5" />
                                Record Gift
                            </Link>
                        </Button>
                        <Button asChild size="sm" variant="outline">
                            <Link href="/expenses">
                                <ReceiptText className="mr-1 size-3.5" />
                                Add Expense
                            </Link>
                        </Button>
                        <Button asChild size="sm" variant="outline">
                            <Link href="/reports">
                                Summary Report
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Guest Statistics Cards */}
                <div>
                    <h2 className="mb-3 text-sm font-semibold tracking-tight text-muted-foreground uppercase">
                        Guest Attendance Overview (FR-02 / FR-04)
                    </h2>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Total Invited</CardTitle>
                                <Users className="size-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{guestCounts.total}</div>
                                <p className="text-xs text-muted-foreground">Registered on list</p>
                            </CardContent>
                        </Card>

                        <Card className="border-emerald-200 dark:border-emerald-950">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                                    Confirmed
                                </CardTitle>
                                <UserCheck className="size-4 text-emerald-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                    {guestCounts.confirmed}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    ~ {guestCounts.attending_pax} total attendees
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="border-amber-200 dark:border-amber-950">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium text-amber-600 dark:text-amber-400">
                                    Pending RSVP
                                </CardTitle>
                                <Clock className="size-4 text-amber-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                                    {guestCounts.pending}
                                </div>
                                <p className="text-xs text-muted-foreground">Awaiting response</p>
                            </CardContent>
                        </Card>

                        <Card className="border-rose-200 dark:border-rose-950">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium text-rose-600 dark:text-rose-400">
                                    Declined
                                </CardTitle>
                                <XCircle className="size-4 text-rose-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-rose-600 dark:text-rose-400">
                                    {guestCounts.declined}
                                </div>
                                <p className="text-xs text-muted-foreground">Cannot attend</p>
                            </CardContent>
                        </Card>

                        <Card className="border-blue-200 dark:border-blue-950">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium text-blue-600 dark:text-blue-400">
                                    Attended
                                </CardTitle>
                                <CheckCircle2 className="size-4 text-blue-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                    {guestCounts.attended}
                                </div>
                                <p className="text-xs text-muted-foreground">Checked in at hall</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Financial Overview (USD & KHR) */}
                <div>
                    <h2 className="mb-3 text-sm font-semibold tracking-tight text-muted-foreground uppercase">
                        Financial Tracking (USD &amp; KHR Multi-Currency)
                    </h2>
                    <div className="grid gap-4 md:grid-cols-3">
                        {/* Gifts Card */}
                        <Card className="border-emerald-100 bg-emerald-50/30 dark:border-emerald-900 dark:bg-emerald-950/20">
                            <CardHeader className="pb-2">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-base font-semibold text-emerald-800 dark:text-emerald-300">
                                        Total Gifts Received
                                    </CardTitle>
                                    <div className="rounded-full bg-emerald-100 p-2 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                                        <TrendingUp className="size-4" />
                                    </div>
                                </div>
                                <CardDescription>ចំណងដៃទទួលបានសរុប</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <div className="flex items-baseline justify-between border-b pb-1.5">
                                    <span className="text-xs text-muted-foreground">USD ($):</span>
                                    <span className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                                        {formatUsd(finance.gifts_usd)}
                                    </span>
                                </div>
                                <div className="flex items-baseline justify-between">
                                    <span className="text-xs text-muted-foreground">KHR (៛):</span>
                                    <span className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                                        {formatKhr(finance.gifts_khr)}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Expenses Card */}
                        <Card className="border-rose-100 bg-rose-50/30 dark:border-rose-900 dark:bg-rose-950/20">
                            <CardHeader className="pb-2">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-base font-semibold text-rose-800 dark:text-rose-300">
                                        Total Wedding Expenses
                                    </CardTitle>
                                    <div className="rounded-full bg-rose-100 p-2 text-rose-700 dark:bg-rose-900 dark:text-rose-300">
                                        <TrendingDown className="size-4" />
                                    </div>
                                </div>
                                <CardDescription>ការចំណាយពិធីការសរុប</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <div className="flex items-baseline justify-between border-b pb-1.5">
                                    <span className="text-xs text-muted-foreground">USD ($):</span>
                                    <span className="text-lg font-bold text-rose-700 dark:text-rose-400">
                                        {formatUsd(finance.expenses_usd)}
                                    </span>
                                </div>
                                <div className="flex items-baseline justify-between">
                                    <span className="text-xs text-muted-foreground">KHR (៛):</span>
                                    <span className="text-lg font-bold text-rose-700 dark:text-rose-400">
                                        {formatKhr(finance.expenses_khr)}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Net Balance Card */}
                        <Card className="border-blue-100 bg-blue-50/30 dark:border-blue-900 dark:bg-blue-950/20">
                            <CardHeader className="pb-2">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-base font-semibold text-blue-800 dark:text-blue-300">
                                        Net Balance (Ledger)
                                    </CardTitle>
                                    <div className="rounded-full bg-blue-100 p-2 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                                        <DollarSign className="size-4" />
                                    </div>
                                </div>
                                <CardDescription>ជញ្ជីងថវិកាចំណងដៃដកចំណាយ</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <div className="flex items-baseline justify-between border-b pb-1.5">
                                    <span className="text-xs text-muted-foreground">USD Balance:</span>
                                    <span
                                        className={`text-lg font-bold ${
                                            finance.net_usd >= 0
                                                ? 'text-emerald-700 dark:text-emerald-400'
                                                : 'text-rose-700 dark:text-rose-400'
                                        }`}
                                    >
                                        {formatUsd(finance.net_usd)}
                                    </span>
                                </div>
                                <div className="flex items-baseline justify-between">
                                    <span className="text-xs text-muted-foreground">KHR Balance:</span>
                                    <span
                                        className={`text-lg font-bold ${
                                            finance.net_khr >= 0
                                                ? 'text-emerald-700 dark:text-emerald-400'
                                                : 'text-rose-700 dark:text-rose-400'
                                        }`}
                                    >
                                        {formatKhr(finance.net_khr)}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Two Column Layout: Recent Guests & Recent Gifts */}
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Recent Guests */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-3">
                            <div>
                                <CardTitle className="text-base font-semibold">Latest Guests &amp; RSVPs</CardTitle>
                                <CardDescription>Recent guest entries and status updates</CardDescription>
                            </div>
                            <Button asChild variant="ghost" size="sm">
                                <Link href="/guests">View All</Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="divide-y p-0">
                            {recentGuests.length === 0 ? (
                                <div className="p-4 text-center text-sm text-muted-foreground">
                                    No guests recorded yet.
                                </div>
                            ) : (
                                recentGuests.map((guest) => (
                                    <div key={guest.id} className="flex items-center justify-between p-4">
                                        <div className="space-y-0.5">
                                            <div className="font-medium text-sm">{guest.full_name}</div>
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <span>{guest.relationship || 'Guest'}</span>
                                                {guest.phone && <span>• {guest.phone}</span>}
                                                {guest.table_number && (
                                                    <span className="font-medium text-primary">
                                                        • {guest.table_number}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div>
                                            <Badge
                                                variant={
                                                    guest.status === 'confirmed'
                                                        ? 'default'
                                                        : guest.status === 'attended'
                                                          ? 'outline'
                                                          : guest.status === 'declined'
                                                            ? 'destructive'
                                                            : 'secondary'
                                                }
                                                className="capitalize"
                                            >
                                                {guest.status}
                                            </Badge>
                                        </div>
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>

                    {/* Recent Gifts & Schedules */}
                    <div className="flex flex-col gap-6">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-3">
                                <div>
                                    <CardTitle className="text-base font-semibold">Recent Monetary Gifts</CardTitle>
                                    <CardDescription>Latest contributions received</CardDescription>
                                </div>
                                <Button asChild variant="ghost" size="sm">
                                    <Link href="/gifts">View Ledger</Link>
                                </Button>
                            </CardHeader>
                            <CardContent className="divide-y p-0">
                                {recentGifts.length === 0 ? (
                                    <div className="p-4 text-center text-sm text-muted-foreground">
                                        No gifts recorded yet.
                                    </div>
                                ) : (
                                    recentGifts.map((gift) => (
                                        <div key={gift.id} className="flex items-center justify-between p-4">
                                            <div>
                                                <div className="text-sm font-medium">{gift.donor_name}</div>
                                                <div className="text-xs text-muted-foreground">
                                                    {gift.received_at}
                                                </div>
                                            </div>
                                            <div className="font-bold text-sm text-emerald-600 dark:text-emerald-400">
                                                {gift.currency === 'USD'
                                                    ? formatUsd(gift.amount)
                                                    : formatKhr(gift.amount)}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </CardContent>
                        </Card>

                        {/* Schedules preview */}
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-3">
                                <div>
                                    <CardTitle className="text-base font-semibold">Wedding Day Timeline</CardTitle>
                                    <CardDescription>Program flow highlights</CardDescription>
                                </div>
                                <Button asChild variant="ghost" size="sm">
                                    <Link href="/schedules">Edit Program</Link>
                                </Button>
                            </CardHeader>
                            <CardContent className="space-y-3 p-4 pt-0">
                                {schedules.map((item) => (
                                    <div key={item.id} className="flex items-start gap-3 text-sm">
                                        <div className="min-w-16 rounded-md bg-muted px-2 py-1 text-center text-xs font-semibold">
                                            {item.start_time.substring(0, 5)}
                                        </div>
                                        <div>
                                            <div className="font-medium">{item.title}</div>
                                            {item.location && (
                                                <div className="text-xs text-muted-foreground">
                                                    📍 {item.location}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
    ],
};
