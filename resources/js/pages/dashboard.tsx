import { Head, Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    BarChart3,
    Calendar,
    CalendarClock,
    CheckCircle2,
    Clock,
    DollarSign,
    ExternalLink,
    Gift,
    Heart,
    MapPin,
    ReceiptText,
    Settings2,
    Sparkles,
    TrendingDown,
    TrendingUp,
    UserCheck,
    UserPlus,
    Users,
    XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    CurrencyDisplay,
    DashboardCharts,
    EmptyState,
    StatCard,
    StatusBadge,
} from '@/components/wedding';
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
    expensesByCategory: Array<{
        category: string;
        currency: string;
        total: number;
    }>;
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

const QUICK_ACTIONS = [
    {
        href: '/guests',
        title: 'Manage Guests',
        khmer: 'គ្រប់គ្រងភ្ញៀវ',
        icon: UserPlus,
        iconStyle:
            'bg-rose-500/10 text-rose-600 ring-rose-500/20 dark:bg-rose-500/15 dark:text-rose-400',
    },
    {
        href: '/gifts',
        title: 'Record Gift',
        khmer: 'កត់ត្រាចំណងដៃ',
        icon: Gift,
        iconStyle:
            'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-400',
    },
    {
        href: '/expenses',
        title: 'Add Expense',
        khmer: 'បន្ថែមចំណាយ',
        icon: ReceiptText,
        iconStyle:
            'bg-amber-500/10 text-amber-600 ring-amber-500/20 dark:bg-amber-500/15 dark:text-amber-400',
    },
    {
        href: '/reports',
        title: 'Summary Report',
        khmer: 'របាយការណ៍សរុប',
        icon: BarChart3,
        iconStyle:
            'bg-blue-500/10 text-blue-600 ring-blue-500/20 dark:bg-blue-500/15 dark:text-blue-400',
    },
] as const;

function getInitials(name: string): string {
    const cleaned = name.trim();
    if (!cleaned) {
        return '?';
    }

    const parts = cleaned.split(/\s+/);
    if (parts.length >= 2) {
        return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
    }

    return cleaned.slice(0, 2).toUpperCase();
}

export default function Dashboard({
    wedding,
    guestCounts,
    finance,
    expensesByCategory,
    recentGuests,
    recentGifts,
    schedules,
}: DashboardProps) {
    const weddingDate = new Date(wedding.wedding_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffTime = weddingDate.getTime() - today.getTime();
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const totalGuests = Math.max(guestCounts.total, 0);
    const confirmedAndAttended = guestCounts.confirmed + guestCounts.attended;
    const confirmationRate =
        totalGuests > 0
            ? Math.min(
                  100,
                  Math.round((confirmedAndAttended / totalGuests) * 100),
              )
            : 0;

    const confirmedWidth =
        totalGuests > 0 ? (guestCounts.confirmed / totalGuests) * 100 : 0;
    const attendedWidth =
        totalGuests > 0 ? (guestCounts.attended / totalGuests) * 100 : 0;
    const pendingWidth =
        totalGuests > 0 ? (guestCounts.pending / totalGuests) * 100 : 0;
    const declinedWidth =
        totalGuests > 0 ? (guestCounts.declined / totalGuests) * 100 : 0;

    return (
        <>
            <Head title="Wedding Dashboard" />

            <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 p-4 md:p-5">
                {/* Compact Editorial Wedding Hero + Integrated Quick Actions */}
                <section className="relative overflow-hidden rounded-2xl border border-rose-200/70 bg-gradient-to-br from-[#FFF8F6] via-white to-[#FFFBF2] p-5 shadow-xs dark:border-rose-500/20 dark:from-zinc-900 dark:via-zinc-900 dark:to-rose-950/30">
                    {/* Subtle Ambient Glow Orbs */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-amber-300/20 blur-3xl dark:bg-amber-500/10"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-24 -left-24 size-64 rounded-full bg-rose-300/20 blur-3xl dark:bg-rose-500/10"
                    />

                    <div className="relative z-10 flex flex-col gap-4">
                        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                            <div className="space-y-2.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-rose-50/90 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300">
                                        <Heart className="size-3 fill-rose-500 text-rose-500" />
                                        <span>Wedding Management System</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50/80 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-300">
                                        <Sparkles className="size-3 text-amber-500" />
                                        <span>ប្រព័ន្ធគ្រប់គ្រងពិធីមង្គលការ</span>
                                    </span>
                                </div>

                                <h1 className="font-serif text-2xl font-extrabold tracking-tight text-[#4A1220] sm:text-3xl dark:text-amber-50">
                                    {wedding.groom_name} &amp;{' '}
                                    {wedding.bride_name}
                                </h1>

                                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600 sm:text-sm dark:text-zinc-300">
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/85 px-2.5 py-1 shadow-2xs">
                                        <Calendar className="size-3.5 text-rose-600 dark:text-rose-400" />
                                        <span>
                                            {weddingDate.toLocaleDateString(
                                                'km-KH',
                                                {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric',
                                                },
                                            )}
                                        </span>
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/85 px-2.5 py-1 shadow-2xs">
                                        <MapPin className="size-3.5 text-amber-600 dark:text-amber-400" />
                                        <span>{wedding.location}</span>
                                    </span>
                                </div>
                            </div>

                            {/* Right Countdown Tile + Actions */}
                            <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
                                <div className="flex items-center gap-2.5 rounded-xl border border-rose-200/80 bg-white/90 px-3.5 py-2 shadow-2xs backdrop-blur-sm dark:border-zinc-700/80 dark:bg-zinc-800/80">
                                    <div className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-rose-500 to-amber-500 text-white shadow-2xs">
                                        <CalendarClock className="size-4.5" />
                                    </div>
                                    <div>
                                        <div className="font-mono text-xl leading-none font-extrabold text-[#4A1220] tabular-nums dark:text-amber-100">
                                            {daysRemaining > 0
                                                ? daysRemaining
                                                : 0}
                                        </div>
                                        <div className="mt-0.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                            {daysRemaining >= 0
                                                ? 'Days Left'
                                                : 'Completed'}
                                        </div>
                                    </div>
                                </div>

                                <Button
                                    asChild
                                    variant="outline"
                                    className="h-10 rounded-xl border-border/80 bg-background/90 shadow-2xs hover:bg-muted/70"
                                >
                                    <Link href="/wedding">
                                        <Settings2 className="size-4" />
                                        <span>Details</span>
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    className="h-10 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 text-white shadow-sm shadow-rose-600/20 transition hover:from-rose-700 hover:to-rose-800"
                                >
                                    <a
                                        href={`/invitation/${wedding.slug}`}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <ExternalLink className="size-4" />
                                        <span>Public Invitation</span>
                                    </a>
                                </Button>
                            </div>
                        </div>

                        {/* Integrated Quick Action Strip */}
                        <div className="grid gap-2.5 border-t border-rose-200/50 pt-3.5 sm:grid-cols-2 lg:grid-cols-4 dark:border-rose-500/15">
                            {QUICK_ACTIONS.map((action) => {
                                const Icon = action.icon;
                                return (
                                    <Link
                                        key={action.href}
                                        href={action.href}
                                        className="group flex items-center justify-between gap-2.5 rounded-xl border border-border/70 bg-background/85 px-3 py-2.5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-300/80 hover:bg-background hover:shadow-sm dark:hover:border-rose-800/60"
                                    >
                                        <div className="flex min-w-0 items-center gap-2.5">
                                            <div
                                                className={`flex size-8.5 shrink-0 items-center justify-center rounded-lg ring-1 transition-transform duration-200 ring-inset group-hover:scale-105 ${action.iconStyle}`}
                                            >
                                                <Icon className="size-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="truncate text-sm font-semibold text-foreground">
                                                    {action.title}
                                                </div>
                                                <div className="truncate text-xs leading-relaxed text-muted-foreground">
                                                    {action.khmer}
                                                </div>
                                            </div>
                                        </div>
                                        <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Guest Attendance KPIs */}
                <section className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-baseline gap-2">
                            <h2 className="text-sm font-bold tracking-tight text-foreground sm:text-base">
                                Guest Attendance
                            </h2>
                            <span className="text-xs text-muted-foreground sm:text-sm">
                                · ទិដ្ឋភាពទូទៅនៃភ្ញៀវកិត្តិយស
                            </span>
                        </div>

                        <div className="flex items-center gap-2.5 rounded-full border border-border/70 bg-card px-3 py-1 shadow-2xs">
                            <span className="text-xs font-semibold text-muted-foreground">
                                Confirmed Rate
                            </span>
                            <div className="h-2 w-24 overflow-hidden rounded-full bg-muted sm:w-32">
                                <div className="flex h-full w-full">
                                    <div
                                        style={{
                                            width: `${confirmedWidth}%`,
                                        }}
                                        className="bg-emerald-500 transition-all duration-500"
                                    />
                                    <div
                                        style={{
                                            width: `${attendedWidth}%`,
                                        }}
                                        className="bg-blue-500 transition-all duration-500"
                                    />
                                    <div
                                        style={{
                                            width: `${pendingWidth}%`,
                                        }}
                                        className="bg-amber-400 transition-all duration-500"
                                    />
                                    <div
                                        style={{
                                            width: `${declinedWidth}%`,
                                        }}
                                        className="bg-rose-400 transition-all duration-500"
                                    />
                                </div>
                            </div>
                            <span className="font-mono text-xs font-bold text-foreground tabular-nums sm:text-sm">
                                {confirmationRate}%
                            </span>
                        </div>
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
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
                </section>

                {/* Financial Overview (Dual USD & KHR) */}
                <section className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-baseline gap-2">
                            <h2 className="text-sm font-bold tracking-tight text-foreground sm:text-base">
                                Financial Tracking
                            </h2>
                            <span className="text-xs text-muted-foreground sm:text-sm">
                                · ចំណងដៃ និងការចំណាយ (USD &amp; KHR)
                            </span>
                        </div>
                        <span className="rounded-full border border-border/80 bg-muted/50 px-2.5 py-0.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                            Multi-Currency
                        </span>
                    </div>

                    <div className="grid gap-3.5 md:grid-cols-3">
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
                </section>

                {/* Analytics & Visual Charts */}
                <DashboardCharts
                    guestCounts={guestCounts}
                    finance={finance}
                    expensesByCategory={expensesByCategory}
                />

                {/* Balanced 3-Column Bento Row: Recent Guests, Recent Gifts & Timeline */}
                <section className="grid gap-4 lg:grid-cols-3">
                    {/* Recent Guests */}
                    <Card className="gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs">
                        <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 bg-muted/20 px-4 py-3">
                            <div className="flex items-center gap-2.5">
                                <div className="flex size-8 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/20 ring-inset dark:text-rose-400">
                                    <Users className="size-4" />
                                </div>
                                <div>
                                    <CardTitle className="text-sm font-bold sm:text-base">
                                        Latest Guests &amp; RSVPs
                                    </CardTitle>
                                    <CardDescription className="text-xs">
                                        Recent guest status updates
                                    </CardDescription>
                                </div>
                            </div>
                            <Button
                                asChild
                                variant="ghost"
                                size="sm"
                                className="h-8 rounded-lg px-2.5 text-xs font-semibold"
                            >
                                <Link href="/guests">
                                    <span>View All</span>
                                    <ArrowUpRight className="size-3.5" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="divide-y divide-border/60 p-0">
                            {recentGuests.length === 0 ? (
                                <EmptyState
                                    icon={Users}
                                    title="No guests recorded yet"
                                    description="Start adding guests to the wedding list."
                                    className="rounded-none border-0 shadow-none"
                                />
                            ) : (
                                recentGuests.map((guest) => (
                                    <div
                                        key={guest.id}
                                        className="flex items-center justify-between gap-2.5 px-4 py-2.5 transition-colors hover:bg-muted/35"
                                    >
                                        <div className="flex min-w-0 items-center gap-2.5">
                                            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-rose-500/10 font-mono text-xs font-bold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                                                {getInitials(guest.full_name)}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="truncate text-sm font-semibold text-foreground">
                                                    {guest.full_name}
                                                </div>
                                                <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
                                                    <span>
                                                        {guest.relationship ||
                                                            'Guest'}
                                                    </span>
                                                    {guest.table_number && (
                                                        <span className="font-semibold text-rose-600 dark:text-rose-400">
                                                            •{' '}
                                                            {guest.table_number}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="shrink-0">
                                            <StatusBadge
                                                status={guest.status}
                                            />
                                        </div>
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>

                    {/* Recent Monetary Gifts */}
                    <Card className="gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs">
                        <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 bg-muted/20 px-4 py-3">
                            <div className="flex items-center gap-2.5">
                                <div className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/20 ring-inset dark:text-emerald-400">
                                    <Gift className="size-4" />
                                </div>
                                <div>
                                    <CardTitle className="text-sm font-bold sm:text-base">
                                        Recent Monetary Gifts
                                    </CardTitle>
                                    <CardDescription className="text-xs">
                                        Latest contributions received
                                    </CardDescription>
                                </div>
                            </div>
                            <Button
                                asChild
                                variant="ghost"
                                size="sm"
                                className="h-8 rounded-lg px-2.5 text-xs font-semibold"
                            >
                                <Link href="/gifts">
                                    <span>View Ledger</span>
                                    <ArrowUpRight className="size-3.5" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="divide-y divide-border/60 p-0">
                            {recentGifts.length === 0 ? (
                                <EmptyState
                                    icon={Gift}
                                    title="No gifts recorded yet"
                                    description="Contributions will appear here when recorded."
                                    className="rounded-none border-0 shadow-none"
                                />
                            ) : (
                                recentGifts.map((gift) => (
                                    <div
                                        key={gift.id}
                                        className="flex items-center justify-between gap-2.5 px-4 py-2.5 transition-colors hover:bg-muted/35"
                                    >
                                        <div className="flex min-w-0 items-center gap-2.5">
                                            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 font-mono text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                                                {getInitials(gift.donor_name)}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="truncate text-sm font-semibold text-foreground">
                                                    {gift.donor_name}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {gift.received_at}
                                                </div>
                                            </div>
                                        </div>
                                        <CurrencyDisplay
                                            amount={gift.amount}
                                            currency={gift.currency}
                                            size="md"
                                            colored
                                            type="gift"
                                            className="shrink-0 tabular-nums"
                                        />
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>

                    {/* Wedding Day Timeline */}
                    <Card className="gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs">
                        <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 bg-muted/20 px-4 py-3">
                            <div className="flex items-center gap-2.5">
                                <div className="flex size-8 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 ring-1 ring-amber-500/20 ring-inset dark:text-amber-400">
                                    <Clock className="size-4" />
                                </div>
                                <div>
                                    <CardTitle className="text-sm font-bold sm:text-base">
                                        Wedding Day Timeline
                                    </CardTitle>
                                    <CardDescription className="text-xs">
                                        Program flow highlights
                                    </CardDescription>
                                </div>
                            </div>
                            <Button
                                asChild
                                variant="ghost"
                                size="sm"
                                className="h-8 rounded-lg px-2.5 text-xs font-semibold"
                            >
                                <Link href="/schedules">
                                    <span>Edit Program</span>
                                    <ArrowUpRight className="size-3.5" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="p-4">
                            {schedules.length === 0 ? (
                                <EmptyState
                                    icon={Clock}
                                    title="No schedule items yet"
                                    description="Add ceremony milestones to display the timeline."
                                    className="rounded-none border-0 shadow-none"
                                />
                            ) : (
                                <div className="relative space-y-3 before:absolute before:top-2 before:bottom-2 before:left-[31px] before:w-px before:bg-border">
                                    {schedules.map((item) => (
                                        <div
                                            key={item.id}
                                            className="relative flex items-start gap-3 text-sm"
                                        >
                                            <div className="relative z-10 min-w-[62px] rounded-lg border border-amber-200/80 bg-amber-50/80 px-2 py-0.5 text-center font-mono text-xs font-bold text-amber-800 shadow-2xs dark:border-amber-500/25 dark:bg-amber-950/40 dark:text-amber-300">
                                                {item.start_time.substring(
                                                    0,
                                                    5,
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="text-sm font-semibold text-foreground">
                                                    {item.title}
                                                </div>
                                                {item.location && (
                                                    <div className="flex items-center gap-1 text-xs leading-relaxed text-muted-foreground">
                                                        <MapPin className="size-3 shrink-0 text-rose-500" />
                                                        <span className="truncate">
                                                            {item.location}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </section>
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
