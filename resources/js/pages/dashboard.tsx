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
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CurrencyDisplay, EmptyState, StatCard, StatusBadge } from '@/components/wedding';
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
    const weddingDate = new Date(wedding.wedding_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffTime = weddingDate.getTime() - today.getTime();
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return (
        <>
            <Head title="Wedding Dashboard" />

            <div className="flex flex-col gap-6 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
                {/* Hero Wedding Header */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 p-6 md:p-8 text-white shadow-md">
                    <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                                <Heart className="size-3.5 fill-current" />
                                <span>Wedding Management System</span>
                            </div>
                            <h1 className="font-serif text-2xl font-bold tracking-tight md:text-4xl text-white">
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
                                <div className="text-2xl font-extrabold font-mono">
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

                {/* Quick Navigation Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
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

                {/* Guest Attendance Overview Cards */}
                <div>
                    <h2 className="mb-3 text-xs font-bold tracking-wider uppercase text-muted-foreground">
                        Guest Attendance Overview (FR-02)
                    </h2>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        <StatCard
                            title="Total Invited"
                            icon={Users}
                            value={guestCounts.total}
                            description="Registered on list"
                        />
                        <StatCard
                            title="Confirmed"
                            icon={UserCheck}
                            value={guestCounts.confirmed}
                            description={`~ ${guestCounts.attending_pax} total attendees`}
                            variant="emerald"
                        />
                        <StatCard
                            title="Pending RSVP"
                            icon={Clock}
                            value={guestCounts.pending}
                            description="Awaiting response"
                            variant="amber"
                        />
                        <StatCard
                            title="Declined"
                            icon={XCircle}
                            value={guestCounts.declined}
                            description="Cannot attend"
                            variant="rose"
                        />
                        <StatCard
                            title="Attended"
                            icon={CheckCircle2}
                            value={guestCounts.attended}
                            description="Checked in at hall"
                            variant="blue"
                        />
                    </div>
                </div>

                {/* Financial Overview (Dual USD & KHR) */}
                <div>
                    <h2 className="mb-3 text-xs font-bold tracking-wider uppercase text-muted-foreground">
                        Financial Tracking (USD &amp; KHR Multi-Currency)
                    </h2>
                    <div className="grid gap-4 md:grid-cols-3">
                        <StatCard
                            title="Total Gifts Received"
                            subtitle="ចំណងដៃទទួលបានសរុប"
                            icon={TrendingUp}
                            usdAmount={finance.gifts_usd}
                            khrAmount={finance.gifts_khr}
                            variant="emerald"
                            type="gift"
                        />
                        <StatCard
                            title="Total Wedding Expenses"
                            subtitle="ការចំណាយពិធីការសរុប"
                            icon={TrendingDown}
                            usdAmount={finance.expenses_usd}
                            khrAmount={finance.expenses_khr}
                            variant="rose"
                            type="expense"
                        />
                        <StatCard
                            title="Net Wedding Balance"
                            subtitle="ជញ្ជីងថវិកាចំណងដៃដកចំណាយ"
                            icon={DollarSign}
                            usdAmount={finance.net_usd}
                            khrAmount={finance.net_khr}
                            variant="blue"
                            type="neutral"
                        />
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
                                <EmptyState
                                    icon={Users}
                                    title="No guests recorded yet"
                                    description="Start adding guests to the wedding list."
                                />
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
                                            <StatusBadge status={guest.status} />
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
                                    <EmptyState
                                        icon={Gift}
                                        title="No gifts recorded yet"
                                        description="Contributions will appear here when recorded."
                                    />
                                ) : (
                                    recentGifts.map((gift) => (
                                        <div key={gift.id} className="flex items-center justify-between p-4">
                                            <div>
                                                <div className="text-sm font-medium">{gift.donor_name}</div>
                                                <div className="text-xs text-muted-foreground">
                                                    {gift.received_at}
                                                </div>
                                            </div>
                                            <CurrencyDisplay
                                                amount={gift.amount}
                                                currency={gift.currency}
                                                size="md"
                                                colored
                                                type="gift"
                                            />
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
                                        <div className="min-w-16 rounded-md bg-muted px-2 py-1 text-center text-xs font-semibold font-mono">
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
