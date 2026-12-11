import { Head, router, useForm } from '@inertiajs/react';
import {
    CalendarCheck2,
    Check,
    Filter,
    GitCompare,
    Pencil,
    Phone,
    Plus,
    Search,
    Sparkles,
    Store,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    CurrencyDisplay,
    EmptyState,
    PageHeader,
    StatCard,
    StatusBadge,
} from '@/components/wedding';
import type { ServiceBooking, ServicePackage, Wedding } from '@/types';

interface ServicesIndexProps {
    wedding: Wedding;
    packages: ServicePackage[];
    bookings: ServiceBooking[];
    bookingStats: {
        total: number;
        pending: number;
        confirmed: number;
        completed: number;
        cancelled: number;
        total_usd: number;
        total_khr: number;
    };
    categories: string[];
    filters: {
        search?: string;
        category?: string;
    };
}

export default function ServicesIndex({
    wedding,
    packages,
    bookings,
    bookingStats,
    categories,
    filters,
}: ServicesIndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedCategory, setSelectedCategory] = useState(
        filters.category || 'all',
    );
    const [compareIds, setCompareIds] = useState<number[]>([]);
    const [isCompareOpen, setIsCompareOpen] = useState(false);

    // Booking modal state
    const [bookingPackage, setBookingPackage] = useState<ServicePackage | null>(
        null,
    );
    const bookingForm = useForm({
        service_package_id: 0,
        booking_date:
            wedding.wedding_date || new Date().toISOString().slice(0, 10),
        status: 'pending' as
            | 'pending'
            | 'confirmed'
            | 'completed'
            | 'cancelled',
        agreed_price_usd: '0',
        agreed_price_khr: '0',
        notes: '',
    });

    // Package create/edit modal state
    const [isPackageOpen, setIsPackageOpen] = useState(false);
    const [editingPackage, setEditingPackage] = useState<ServicePackage | null>(
        null,
    );
    const [deletingPackage, setDeletingPackage] =
        useState<ServicePackage | null>(null);
    const [deletingBooking, setDeletingBooking] =
        useState<ServiceBooking | null>(null);

    const packageForm = useForm({
        name: '',
        khmer_name: '',
        category: categories[0] || 'Venue & Catering',
        provider_name: '',
        price_usd: '0',
        price_khr: '0',
        contact_phone: '',
        description: '',
        features_text: '',
        is_featured: false,
    });

    const applyFilters = (nextSearch: string, nextCategory: string) => {
        router.get(
            '/services',
            {
                search: nextSearch || undefined,
                category: nextCategory !== 'all' ? nextCategory : undefined,
            },
            { preserveState: true },
        );
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters(search, selectedCategory);
    };

    const toggleCompare = (id: number) => {
        setCompareIds((prev) => {
            if (prev.includes(id)) {
                return prev.filter((item) => item !== id);
            }
            if (prev.length >= 3) {
                toast.error(
                    'You can compare up to 3 service packages at once.',
                );
                return prev;
            }
            return [...prev, id];
        });
    };

    const comparedPackages = packages.filter((pkg) =>
        compareIds.includes(pkg.id),
    );

    const openBookingDialog = (pkg: ServicePackage) => {
        setBookingPackage(pkg);
        bookingForm.clearErrors();
        bookingForm.setData({
            service_package_id: pkg.id,
            booking_date:
                wedding.wedding_date || new Date().toISOString().slice(0, 10),
            status: 'pending',
            agreed_price_usd: String(pkg.price_usd),
            agreed_price_khr: String(pkg.price_khr),
            notes: '',
        });
    };

    const handleBookingSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        bookingForm.post('/services/bookings', {
            preserveScroll: true,
            onSuccess: () => {
                setBookingPackage(null);
                bookingForm.reset();
                toast.success('Service booking request submitted');
            },
        });
    };

    const handleBookingStatusChange = (
        booking: ServiceBooking,
        nextStatus: string,
    ) => {
        router.patch(
            `/services/bookings/${booking.id}/status`,
            { status: nextStatus },
            {
                preserveScroll: true,
                onSuccess: () => toast.success('Booking status updated'),
                onError: (errs) => {
                    if (errs.status) {
                        toast.error(errs.status);
                    }
                },
            },
        );
    };

    const openAddPackageDialog = () => {
        setEditingPackage(null);
        packageForm.clearErrors();
        packageForm.setData({
            name: '',
            khmer_name: '',
            category: categories[0] || 'Venue & Catering',
            provider_name: '',
            price_usd: '0',
            price_khr: '0',
            contact_phone: '',
            description: '',
            features_text: '',
            is_featured: false,
        });
        setIsPackageOpen(true);
    };

    const openEditPackageDialog = (pkg: ServicePackage) => {
        setEditingPackage(pkg);
        packageForm.clearErrors();
        packageForm.setData({
            name: pkg.name,
            khmer_name: pkg.khmer_name || '',
            category: pkg.category,
            provider_name: pkg.provider_name,
            price_usd: String(pkg.price_usd),
            price_khr: String(pkg.price_khr),
            contact_phone: pkg.contact_phone || '',
            description: pkg.description || '',
            features_text: (pkg.features || []).join('\n'),
            is_featured: pkg.is_featured,
        });
        setIsPackageOpen(true);
    };

    const handlePackageSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const features = packageForm.data.features_text
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean);

        const payload = {
            name: packageForm.data.name,
            khmer_name: packageForm.data.khmer_name || null,
            category: packageForm.data.category,
            provider_name: packageForm.data.provider_name,
            price_usd: packageForm.data.price_usd,
            price_khr: packageForm.data.price_khr,
            contact_phone: packageForm.data.contact_phone || null,
            description: packageForm.data.description || null,
            features,
            is_featured: packageForm.data.is_featured,
        };

        if (editingPackage) {
            router.put(`/services/packages/${editingPackage.id}`, payload, {
                preserveScroll: true,
                onSuccess: () => {
                    setIsPackageOpen(false);
                    setEditingPackage(null);
                    toast.success('Service package updated');
                },
            });
        } else {
            router.post('/services/packages', payload, {
                preserveScroll: true,
                onSuccess: () => {
                    setIsPackageOpen(false);
                    toast.success('New service package added');
                },
            });
        }
    };

    const handleDeletePackage = () => {
        if (!deletingPackage) return;
        router.delete(`/services/packages/${deletingPackage.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setDeletingPackage(null);
                toast.success('Service package deleted');
            },
        });
    };

    const handleDeleteBooking = () => {
        if (!deletingBooking) return;
        router.delete(`/services/bookings/${deletingBooking.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setDeletingBooking(null);
                toast.success('Booking removed');
            },
        });
    };

    return (
        <>
            <Head title="Service Packages & Bookings" />

            <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 p-4 md:p-5">
                <PageHeader
                    title="Service Packages & Bookings"
                    subtitle="Compare vendor packages and submit wedding service bookings · ស្វែងរក ប្រៀបធៀប និងកក់សេវាកម្ម"
                    icon={Store}
                    action={
                        <div className="flex flex-wrap items-center gap-2">
                            {compareIds.length >= 2 && (
                                <Button
                                    variant="outline"
                                    onClick={() => setIsCompareOpen(true)}
                                    className="rounded-xl border-amber-400/60 bg-amber-50/70 text-amber-800 hover:bg-amber-100 dark:bg-amber-950/30 dark:text-amber-300"
                                >
                                    <GitCompare className="mr-1.5 size-4" />
                                    Compare ({compareIds.length})
                                </Button>
                            )}
                            <Button
                                onClick={openAddPackageDialog}
                                className="rounded-xl bg-rose-600 text-white shadow-xs hover:bg-rose-700"
                            >
                                <Plus className="mr-1.5 size-4" />
                                Add Package
                            </Button>
                        </div>
                    }
                />

                {/* Booking Stats */}
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        title="Available Packages"
                        subtitle="កញ្ចប់សេវាកម្មសរុប"
                        icon={Store}
                        value={packages.length}
                        variant="default"
                        description="Search & compare packages"
                    />
                    <StatCard
                        title="Active Bookings"
                        subtitle="សំណើកក់សេវាកម្ម"
                        icon={CalendarCheck2}
                        value={bookingStats.total}
                        variant="blue"
                        description={`${bookingStats.confirmed} confirmed · ${bookingStats.pending} pending`}
                    />
                    <StatCard
                        title="Committed (USD)"
                        subtitle="តម្លៃកក់ជាដុល្លារ"
                        usdAmount={bookingStats.total_usd}
                        variant="rose"
                        type="expense"
                        description="Excludes cancelled requests"
                    />
                    <StatCard
                        title="Committed (KHR)"
                        subtitle="តម្លៃកក់ជារៀល"
                        khrAmount={bookingStats.total_khr}
                        variant="emerald"
                        type="neutral"
                        description="Active vendor agreements"
                    />
                </div>

                {/* Search & Category Filter */}
                <Card className="gap-0 rounded-2xl border-border/80 py-0 shadow-xs">
                    <CardContent className="p-3.5 sm:p-4">
                        <form
                            onSubmit={handleSearchSubmit}
                            className="flex flex-col gap-2.5 sm:flex-row"
                        >
                            <div className="relative flex-1">
                                <Search className="absolute top-3 left-3 size-4 text-muted-foreground" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search package name, vendor provider, features..."
                                    className="h-10 rounded-xl pl-9"
                                />
                            </div>

                            <Select
                                value={selectedCategory}
                                onValueChange={(val) => {
                                    setSelectedCategory(val);
                                    applyFilters(search, val);
                                }}
                            >
                                <SelectTrigger className="h-10 w-full rounded-xl sm:w-56">
                                    <Filter className="mr-1.5 size-3.5 text-muted-foreground" />
                                    <SelectValue placeholder="Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Service Categories
                                    </SelectItem>
                                    {categories.map((cat) => (
                                        <SelectItem key={cat} value={cat}>
                                            {cat}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Button
                                type="submit"
                                variant="secondary"
                                className="h-10 rounded-xl px-5"
                            >
                                Search
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Comparison Notice */}
                {compareIds.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300/70 bg-amber-50/70 px-4 py-2.5 text-sm dark:border-amber-500/30 dark:bg-amber-950/30">
                        <span className="font-medium text-amber-900 dark:text-amber-200">
                            Selected {compareIds.length} package
                            {compareIds.length > 1 ? 's' : ''} for comparison
                            (select 2–3 to compare side-by-side).
                        </span>
                        <div className="flex items-center gap-2">
                            {compareIds.length >= 2 && (
                                <Button
                                    size="sm"
                                    onClick={() => setIsCompareOpen(true)}
                                    className="rounded-xl bg-amber-600 text-white hover:bg-amber-700"
                                >
                                    Open Comparison
                                </Button>
                            )}
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setCompareIds([])}
                            >
                                Clear
                            </Button>
                        </div>
                    </div>
                )}

                {/* Packages Catalog Grid */}
                {packages.length === 0 ? (
                    <EmptyState
                        icon={Store}
                        title="No matching service packages"
                        description="Try another keyword or add a custom wedding vendor package."
                        action={
                            <Button size="sm" onClick={openAddPackageDialog}>
                                <Plus className="mr-1.5 size-4" />
                                Add Service Package
                            </Button>
                        }
                    />
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {packages.map((pkg) => {
                            const isSelected = compareIds.includes(pkg.id);
                            return (
                                <Card
                                    key={pkg.id}
                                    className={`flex flex-col justify-between gap-0 overflow-hidden rounded-2xl py-0 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                                        isSelected
                                            ? 'border-amber-500 ring-2 ring-amber-400/30'
                                            : 'border-border/80'
                                    }`}
                                >
                                    <CardContent className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="space-y-1">
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <Badge
                                                        variant="secondary"
                                                        className="rounded-full text-xs font-semibold"
                                                    >
                                                        {pkg.category}
                                                    </Badge>
                                                    {pkg.is_featured && (
                                                        <Badge className="gap-1 rounded-full bg-amber-500/15 text-xs font-semibold text-amber-800 hover:bg-amber-500/20 dark:text-amber-300">
                                                            <Sparkles className="size-3" />
                                                            Popular
                                                        </Badge>
                                                    )}
                                                </div>
                                                <h3 className="text-base font-bold text-foreground">
                                                    {pkg.name}
                                                </h3>
                                                {pkg.khmer_name && (
                                                    <p className="text-xs font-medium text-rose-700 dark:text-rose-300">
                                                        {pkg.khmer_name}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex shrink-0 items-center gap-1">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 rounded-lg"
                                                    onClick={() =>
                                                        openEditPackageDialog(
                                                            pkg,
                                                        )
                                                    }
                                                >
                                                    <Pencil className="size-3.5" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                    onClick={() =>
                                                        setDeletingPackage(pkg)
                                                    }
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/45 px-3 py-2">
                                            <div>
                                                <div className="text-xs font-semibold text-foreground">
                                                    {pkg.provider_name}
                                                </div>
                                                {pkg.contact_phone && (
                                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                        <Phone className="size-3" />
                                                        <span>
                                                            {pkg.contact_phone}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="text-right">
                                                {Number(pkg.price_usd) > 0 && (
                                                    <CurrencyDisplay
                                                        amount={Number(
                                                            pkg.price_usd,
                                                        )}
                                                        currency="USD"
                                                        size="md"
                                                        className="font-bold text-foreground tabular-nums"
                                                    />
                                                )}
                                                {Number(pkg.price_khr) > 0 && (
                                                    <div className="text-xs text-muted-foreground">
                                                        <CurrencyDisplay
                                                            amount={Number(
                                                                pkg.price_khr,
                                                            )}
                                                            currency="KHR"
                                                            size="sm"
                                                            className="tabular-nums"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {pkg.description && (
                                            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                                                {pkg.description}
                                            </p>
                                        )}

                                        {pkg.features &&
                                            pkg.features.length > 0 && (
                                                <ul className="space-y-1.5 border-t border-border/50 pt-2.5 text-xs text-foreground/90">
                                                    {pkg.features
                                                        .slice(0, 4)
                                                        .map((feat, idx) => (
                                                            <li
                                                                key={idx}
                                                                className="flex items-center gap-2"
                                                            >
                                                                <Check className="size-3.5 shrink-0 text-emerald-600" />
                                                                <span>
                                                                    {feat}
                                                                </span>
                                                            </li>
                                                        ))}
                                                </ul>
                                            )}
                                    </CardContent>

                                    <div className="flex items-center justify-between gap-2 border-t border-border/60 bg-muted/20 px-4 py-3 sm:px-5">
                                        <Button
                                            type="button"
                                            variant={
                                                isSelected
                                                    ? 'secondary'
                                                    : 'outline'
                                            }
                                            size="sm"
                                            className="rounded-xl"
                                            onClick={() =>
                                                toggleCompare(pkg.id)
                                            }
                                        >
                                            <GitCompare className="mr-1.5 size-3.5" />
                                            {isSelected
                                                ? 'Selected'
                                                : 'Compare'}
                                        </Button>

                                        <Button
                                            type="button"
                                            size="sm"
                                            className="rounded-xl bg-rose-600 text-white hover:bg-rose-700"
                                            onClick={() =>
                                                openBookingDialog(pkg)
                                            }
                                        >
                                            <CalendarCheck2 className="mr-1.5 size-3.5" />
                                            Book Package
                                        </Button>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                )}

                {/* Submitted Service Bookings Table */}
                <Card className="gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs">
                    <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 bg-muted/20 px-4 py-3 sm:px-5">
                        <CardTitle className="text-sm font-bold sm:text-base">
                            Submitted Service Bookings · បញ្ជីការកក់សេវាកម្ម (
                            {bookings.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="overflow-x-auto p-0">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-border/60 bg-muted/35 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                <tr>
                                    <th className="px-4 py-3 sm:px-5">
                                        Package &amp; Provider
                                    </th>
                                    <th className="px-4 py-3">Booking Date</th>
                                    <th className="px-4 py-3">Agreed Price</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right sm:px-5">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/60">
                                {bookings.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-0">
                                            <EmptyState
                                                icon={CalendarCheck2}
                                                title="No service bookings submitted yet"
                                                description="Choose any package above to submit a booking request for your wedding date."
                                                className="rounded-none border-0 shadow-none"
                                            />
                                        </td>
                                    </tr>
                                ) : (
                                    bookings.map((booking) => (
                                        <tr
                                            key={booking.id}
                                            className="transition-colors hover:bg-muted/35"
                                        >
                                            <td className="px-4 py-3 sm:px-5">
                                                <div className="font-semibold text-foreground">
                                                    {booking.service_package
                                                        ?.name || 'Package'}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {booking.service_package
                                                        ?.provider_name || ''}
                                                    {booking.notes
                                                        ? ` • ${booking.notes}`
                                                        : ''}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 font-mono text-xs text-muted-foreground sm:text-sm">
                                                {booking.booking_date}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex flex-col gap-0.5">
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
                                                    {Number(
                                                        booking.agreed_price_khr,
                                                    ) > 0 && (
                                                        <CurrencyDisplay
                                                            amount={Number(
                                                                booking.agreed_price_khr,
                                                            )}
                                                            currency="KHR"
                                                            size="sm"
                                                            className="text-muted-foreground tabular-nums"
                                                        />
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <StatusBadge
                                                        status={booking.status}
                                                    />
                                                    <Select
                                                        value={booking.status}
                                                        onValueChange={(val) =>
                                                            handleBookingStatusChange(
                                                                booking,
                                                                val,
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger className="h-8 w-32 rounded-lg text-xs">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="pending">
                                                                Pending
                                                            </SelectItem>
                                                            <SelectItem value="confirmed">
                                                                Confirmed
                                                            </SelectItem>
                                                            <SelectItem value="completed">
                                                                Completed
                                                            </SelectItem>
                                                            <SelectItem value="cancelled">
                                                                Cancelled
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-right sm:px-5">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                    onClick={() =>
                                                        setDeletingBooking(
                                                            booking,
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </CardContent>
                </Card>
            </div>

            {/* Side-by-Side Comparison Dialog */}
            <Dialog open={isCompareOpen} onOpenChange={setIsCompareOpen}>
                <DialogContent className="max-w-4xl">
                    <DialogHeader>
                        <DialogTitle>
                            Compare Service Packages · ប្រៀបធៀបកញ្ចប់សេវាកម្ម
                        </DialogTitle>
                        <DialogDescription>
                            Side-by-side comparison of selected vendor prices
                            and inclusions.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-3 md:grid-cols-3">
                        {comparedPackages.map((pkg) => (
                            <div
                                key={pkg.id}
                                className="flex flex-col justify-between rounded-xl border border-border bg-muted/20 p-4"
                            >
                                <div className="space-y-2.5">
                                    <Badge
                                        variant="secondary"
                                        className="rounded-full text-xs"
                                    >
                                        {pkg.category}
                                    </Badge>
                                    <div>
                                        <h4 className="font-bold text-foreground">
                                            {pkg.name}
                                        </h4>
                                        <p className="text-xs text-muted-foreground">
                                            {pkg.provider_name}
                                        </p>
                                    </div>
                                    <div className="rounded-lg bg-card p-2.5">
                                        {Number(pkg.price_usd) > 0 && (
                                            <CurrencyDisplay
                                                amount={Number(pkg.price_usd)}
                                                currency="USD"
                                                size="md"
                                                className="font-bold tabular-nums"
                                            />
                                        )}
                                        {Number(pkg.price_khr) > 0 && (
                                            <div className="text-xs text-muted-foreground">
                                                <CurrencyDisplay
                                                    amount={Number(
                                                        pkg.price_khr,
                                                    )}
                                                    currency="KHR"
                                                    size="sm"
                                                    className="tabular-nums"
                                                />
                                            </div>
                                        )}
                                    </div>
                                    <ul className="space-y-1.5 text-xs">
                                        {(pkg.features || []).map(
                                            (feat, idx) => (
                                                <li
                                                    key={idx}
                                                    className="flex items-start gap-1.5"
                                                >
                                                    <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                                                    <span>{feat}</span>
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                </div>

                                <Button
                                    size="sm"
                                    className="mt-4 w-full rounded-xl bg-rose-600 text-white hover:bg-rose-700"
                                    onClick={() => {
                                        setIsCompareOpen(false);
                                        openBookingDialog(pkg);
                                    }}
                                >
                                    Book This Package
                                </Button>
                            </div>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Submit Booking Request Dialog */}
            <Dialog
                open={!!bookingPackage}
                onOpenChange={(open) => !open && setBookingPackage(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            Request Service Booking · ដាក់សំណើកក់សេវាកម្ម
                        </DialogTitle>
                        <DialogDescription>
                            {bookingPackage?.name} (
                            {bookingPackage?.provider_name})
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleBookingSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="booking_date">
                                Service / Event Date{' '}
                                <span className="text-rose-500">*</span>
                            </Label>
                            <Input
                                id="booking_date"
                                type="date"
                                value={bookingForm.data.booking_date}
                                onChange={(e) =>
                                    bookingForm.setData(
                                        'booking_date',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                            {bookingForm.errors.booking_date && (
                                <p className="text-xs font-medium text-destructive">
                                    {bookingForm.errors.booking_date}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="agreed_price_usd">
                                    Agreed Price (USD)
                                </Label>
                                <Input
                                    id="agreed_price_usd"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={bookingForm.data.agreed_price_usd}
                                    onChange={(e) =>
                                        bookingForm.setData(
                                            'agreed_price_usd',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="agreed_price_khr">
                                    Agreed Price (KHR)
                                </Label>
                                <Input
                                    id="agreed_price_khr"
                                    type="number"
                                    step="100"
                                    min="0"
                                    value={bookingForm.data.agreed_price_khr}
                                    onChange={(e) =>
                                        bookingForm.setData(
                                            'agreed_price_khr',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="booking_notes">
                                Contract / Booking Notes
                            </Label>
                            <Input
                                id="booking_notes"
                                value={bookingForm.data.notes}
                                onChange={(e) =>
                                    bookingForm.setData('notes', e.target.value)
                                }
                                placeholder="Deposit terms, arrival time, or special requests"
                            />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setBookingPackage(null)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={bookingForm.processing}
                            >
                                Submit Booking Request
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Add / Edit Service Package Dialog */}
            <Dialog open={isPackageOpen} onOpenChange={setIsPackageOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editingPackage
                                ? 'Edit Service Package'
                                : 'Add Service Package'}
                        </DialogTitle>
                        <DialogDescription>
                            Add vendor package details for comparison and
                            booking.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={handlePackageSubmit}
                        className="space-y-3.5"
                    >
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="pkg_name">
                                    Package Name{' '}
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                    id="pkg_name"
                                    value={packageForm.data.name}
                                    onChange={(e) =>
                                        packageForm.setData(
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="pkg_khmer_name">
                                    Khmer Name
                                </Label>
                                <Input
                                    id="pkg_khmer_name"
                                    value={packageForm.data.khmer_name}
                                    onChange={(e) =>
                                        packageForm.setData(
                                            'khmer_name',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Category</Label>
                                <Select
                                    value={packageForm.data.category}
                                    onValueChange={(val) =>
                                        packageForm.setData('category', val)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((c) => (
                                            <SelectItem key={c} value={c}>
                                                {c}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="pkg_provider">
                                    Vendor / Provider{' '}
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                    id="pkg_provider"
                                    value={packageForm.data.provider_name}
                                    onChange={(e) =>
                                        packageForm.setData(
                                            'provider_name',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="pkg_usd">Price (USD)</Label>
                                <Input
                                    id="pkg_usd"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={packageForm.data.price_usd}
                                    onChange={(e) =>
                                        packageForm.setData(
                                            'price_usd',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="pkg_khr">Price (KHR)</Label>
                                <Input
                                    id="pkg_khr"
                                    type="number"
                                    step="100"
                                    min="0"
                                    value={packageForm.data.price_khr}
                                    onChange={(e) =>
                                        packageForm.setData(
                                            'price_khr',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="pkg_phone">Contact Phone</Label>
                                <Input
                                    id="pkg_phone"
                                    value={packageForm.data.contact_phone}
                                    onChange={(e) =>
                                        packageForm.setData(
                                            'contact_phone',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="pkg_desc">Description</Label>
                            <Input
                                id="pkg_desc"
                                value={packageForm.data.description}
                                onChange={(e) =>
                                    packageForm.setData(
                                        'description',
                                        e.target.value,
                                    )
                                }
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="pkg_features">
                                Included Features (one per line)
                            </Label>
                            <textarea
                                id="pkg_features"
                                rows={3}
                                value={packageForm.data.features_text}
                                onChange={(e) =>
                                    packageForm.setData(
                                        'features_text',
                                        e.target.value,
                                    )
                                }
                                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                placeholder="e.g. LED Stage&#10;VIP Suite"
                            />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsPackageOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit">
                                {editingPackage
                                    ? 'Update Package'
                                    : 'Save Package'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Package Confirmation */}
            <Dialog
                open={!!deletingPackage}
                onOpenChange={() => setDeletingPackage(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Service Package</DialogTitle>
                        <DialogDescription>
                            Remove <strong>{deletingPackage?.name}</strong> from
                            the service catalog?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeletingPackage(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDeletePackage}
                        >
                            Confirm Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Booking Confirmation */}
            <Dialog
                open={!!deletingBooking}
                onOpenChange={() => setDeletingBooking(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Cancel &amp; Remove Booking</DialogTitle>
                        <DialogDescription>
                            Remove booking for{' '}
                            <strong>
                                {deletingBooking?.service_package?.name}
                            </strong>
                            ?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeletingBooking(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDeleteBooking}
                        >
                            Confirm Remove
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

ServicesIndex.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Services & Bookings',
            href: '/services',
        },
    ],
};
