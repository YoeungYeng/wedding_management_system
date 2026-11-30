import { Head, router, useForm } from '@inertiajs/react';
import {
    Filter,
    Gift as GiftIcon,
    Pencil,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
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
import { PageHeader, StatCard } from '@/components/wedding';
import type { Gift, Wedding } from '@/types';

interface GiftsIndexProps {
    wedding: Wedding;
    gifts: {
        data: Gift[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        current_page: number;
        last_page: number;
        total: number;
    };
    totals: {
        usd: number;
        khr: number;
        count: number;
    };
    guests: Array<{ id: number; full_name: string }>;
    filters: {
        search?: string;
        currency?: string;
    };
}

export default function GiftsIndex({
    gifts,
    totals,
    guests,
    filters,
}: GiftsIndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedCurrency, setSelectedCurrency] = useState(
        filters.currency || 'all',
    );

    // Dialog state
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editingGift, setEditingGift] = useState<Gift | null>(null);
    const [deletingGift, setDeletingGift] = useState<Gift | null>(null);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        guest_id: '' as string | number,
        donor_name: '',
        amount: '',
        currency: 'USD' as 'USD' | 'KHR',
        received_at: new Date().toISOString().slice(0, 16),
        notes: '',
    });

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters(search, selectedCurrency);
    };

    const applyFilters = (s: string, curr: string) => {
        router.get(
            '/gifts',
            {
                search: s || undefined,
                currency: curr !== 'all' ? curr : undefined,
            },
            { preserveState: true },
        );
    };

    const openAddDialog = () => {
        reset();
        setEditingGift(null);
        setData('received_at', new Date().toISOString().slice(0, 16));
        setIsAddOpen(true);
    };

    const openEditDialog = (gift: Gift) => {
        setEditingGift(gift);
        setData({
            guest_id: gift.guest_id || '',
            donor_name: gift.donor_name || '',
            amount: String(gift.amount),
            currency: gift.currency,
            received_at: new Date(gift.received_at).toISOString().slice(0, 16),
            notes: gift.notes || '',
        });
        setIsAddOpen(true);
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingGift) {
            put(`/gifts/${editingGift.id}`, {
                onSuccess: () => {
                    setIsAddOpen(false);
                    setEditingGift(null);
                    reset();
                    toast.success('Gift record updated');
                },
            });
        } else {
            post('/gifts', {
                onSuccess: () => {
                    setIsAddOpen(false);
                    reset();
                    toast.success('Monetary gift recorded');
                },
            });
        }
    };

    const handleDelete = () => {
        if (!deletingGift) return;
        router.delete(`/gifts/${deletingGift.id}`, {
            onSuccess: () => {
                setDeletingGift(null);
                toast.success('Gift removed');
            },
        });
    };

    const formatUsd = (num: number) =>
        new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(num);

    const formatKhr = (num: number) =>
        new Intl.NumberFormat('km-KH', { maximumFractionDigits: 0 }).format(
            num,
        ) + ' ៛';

    return (
        <>
            <Head title="Monetary Gifts Tracking" />

            <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 p-4 md:p-5">
                <PageHeader
                    title="Monetary Gifts Ledger"
                    subtitle="Record and track wedding gift contributions with dual currency support · បញ្ជីចំណងដៃ (USD & KHR)"
                    icon={GiftIcon}
                    action={
                        <Button
                            onClick={openAddDialog}
                            className="rounded-xl bg-rose-600 text-white shadow-xs hover:bg-rose-700"
                        >
                            <Plus className="mr-1.5 size-4" />
                            Record Monetary Gift
                        </Button>
                    }
                />

                {/* Totals Summary Cards */}
                <div className="grid gap-3.5 sm:grid-cols-3">
                    <StatCard
                        title="Total Gifts in USD ($)"
                        subtitle="ចំណងដៃជាដុល្លារ"
                        icon={GiftIcon}
                        usdAmount={totals.usd}
                        variant="emerald"
                        type="gift"
                    />

                    <StatCard
                        title="Total Gifts in KHR (៛)"
                        subtitle="ចំណងដៃជារៀល"
                        icon={GiftIcon}
                        khrAmount={totals.khr}
                        variant="emerald"
                        type="gift"
                    />

                    <StatCard
                        title="Total Gift Envelopes"
                        subtitle="ចំនួនស្រោមសំបុត្រសរុប"
                        value={totals.count}
                        description="Recorded contributions"
                    />
                </div>

                {/* Filter and Search Bar */}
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
                                    placeholder="Search by donor name..."
                                    className="h-10 rounded-xl pl-9"
                                />
                            </div>

                            <Select
                                value={selectedCurrency}
                                onValueChange={(val) => {
                                    setSelectedCurrency(val);
                                    applyFilters(search, val);
                                }}
                            >
                                <SelectTrigger className="h-10 w-full rounded-xl sm:w-40">
                                    <Filter className="mr-1.5 size-3.5 text-muted-foreground" />
                                    <SelectValue placeholder="Currency" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Currencies
                                    </SelectItem>
                                    <SelectItem value="USD">USD ($)</SelectItem>
                                    <SelectItem value="KHR">KHR (៛)</SelectItem>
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

                {/* Gifts Table */}
                <Card className="gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs">
                    <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 bg-muted/20 px-4 py-3 sm:px-5">
                        <CardTitle className="text-sm font-bold sm:text-base">
                            Gifts Ledger ({gifts.total} Entries)
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="overflow-x-auto p-0">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-border/60 bg-muted/35 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                <tr>
                                    <th className="px-4 py-3 sm:px-5">
                                        Donor / Guest Name
                                    </th>
                                    <th className="px-4 py-3">
                                        Amount &amp; Currency
                                    </th>
                                    <th className="px-4 py-3">Date Received</th>
                                    <th className="px-4 py-3">
                                        Notes / Channel
                                    </th>
                                    <th className="px-4 py-3 text-right sm:px-5">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/60">
                                {gifts.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="p-8 text-center text-muted-foreground"
                                        >
                                            No gifts recorded yet.
                                        </td>
                                    </tr>
                                ) : (
                                    gifts.data.map((gift) => {
                                        const donorName =
                                            (gift.guest
                                                ? gift.guest.full_name
                                                : gift.donor_name) || 'Guest';
                                        return (
                                            <tr
                                                key={gift.id}
                                                className="transition-colors hover:bg-muted/35"
                                            >
                                                <td className="px-4 py-3 sm:px-5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex size-8.5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 font-mono text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                                                            {donorName
                                                                .trim()
                                                                .slice(0, 2)
                                                                .toUpperCase() ||
                                                                '?'}
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-semibold text-foreground sm:text-base">
                                                                {donorName}
                                                            </div>
                                                            {gift.guest && (
                                                                <div className="text-xs text-muted-foreground">
                                                                    Linked Guest
                                                                    •{' '}
                                                                    {gift.guest
                                                                        .relationship ||
                                                                        'Guest'}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 font-mono font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
                                                    {gift.currency === 'USD'
                                                        ? formatUsd(
                                                              Number(
                                                                  gift.amount,
                                                              ),
                                                          )
                                                        : formatKhr(
                                                              Number(
                                                                  gift.amount,
                                                              ),
                                                          )}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-muted-foreground">
                                                    {new Date(
                                                        gift.received_at,
                                                    ).toLocaleString('km-KH', {
                                                        dateStyle: 'medium',
                                                        timeStyle: 'short',
                                                    })}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-muted-foreground sm:text-sm">
                                                    {gift.notes || '—'}
                                                </td>
                                                <td className="px-4 py-3 text-right sm:px-5">
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-8 rounded-lg"
                                                            onClick={() =>
                                                                openEditDialog(
                                                                    gift,
                                                                )
                                                            }
                                                        >
                                                            <Pencil className="size-3.5" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-8 rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                            onClick={() =>
                                                                setDeletingGift(
                                                                    gift,
                                                                )
                                                            }
                                                        >
                                                            <Trash2 className="size-3.5" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </CardContent>
                </Card>

                {/* Pagination */}
                {gifts.last_page > 1 && (
                    <div className="flex justify-center gap-1">
                        {gifts.links.map((link, i) => (
                            <Button
                                key={i}
                                variant={link.active ? 'default' : 'outline'}
                                size="sm"
                                disabled={!link.url}
                                onClick={() =>
                                    link.url && router.visit(link.url)
                                }
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Add / Edit Gift Dialog */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editingGift
                                ? 'Edit Monetary Gift'
                                : 'Record Monetary Gift'}
                        </DialogTitle>
                        <DialogDescription>
                            Enter contribution amount in USD ($) or Cambodian
                            Riel (៛).
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleFormSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="guest_id">
                                Link to Invited Guest (Optional)
                            </Label>
                            <Select
                                value={String(data.guest_id || '')}
                                onValueChange={(val) =>
                                    setData('guest_id', val ? Number(val) : '')
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select from guest list..." />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">
                                        -- Not linked to guest list --
                                    </SelectItem>
                                    {guests.map((g) => (
                                        <SelectItem
                                            key={g.id}
                                            value={String(g.id)}
                                        >
                                            {g.full_name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {(!data.guest_id || data.guest_id === 'none') && (
                            <div className="space-y-2">
                                <Label htmlFor="donor_name">
                                    Donor Name (ឈ្មោះអ្នកចងដៃ){' '}
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                    id="donor_name"
                                    value={data.donor_name}
                                    onChange={(e) =>
                                        setData('donor_name', e.target.value)
                                    }
                                    placeholder="e.g. លោក អ៊ុំ សុវណ្ណ"
                                    required={
                                        !data.guest_id ||
                                        data.guest_id === 'none'
                                    }
                                />
                                {errors.donor_name && (
                                    <p className="text-xs text-destructive">
                                        {errors.donor_name}
                                    </p>
                                )}
                            </div>
                        )}

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="amount">
                                    Amount (ចំនួនទឹកប្រាក់){' '}
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                    id="amount"
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    value={data.amount}
                                    onChange={(e) =>
                                        setData('amount', e.target.value)
                                    }
                                    placeholder="e.g. 100 or 400000"
                                    required
                                />
                                {errors.amount && (
                                    <p className="text-xs text-destructive">
                                        {errors.amount}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="currency">Currency</Label>
                                <Select
                                    value={data.currency}
                                    onValueChange={(val: 'USD' | 'KHR') =>
                                        setData('currency', val)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="USD">
                                            USD ($ - ដុល្លារ)
                                        </SelectItem>
                                        <SelectItem value="KHR">
                                            KHR (៛ - រៀល)
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="received_at">
                                Date &amp; Time Received
                            </Label>
                            <Input
                                id="received_at"
                                type="datetime-local"
                                value={data.received_at}
                                onChange={(e) =>
                                    setData('received_at', e.target.value)
                                }
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="notes">
                                Notes / Reception Desk Remarks
                            </Label>
                            <Input
                                id="notes"
                                value={data.notes}
                                onChange={(e) =>
                                    setData('notes', e.target.value)
                                }
                                placeholder="Envelope note, ABA transaction or Cashier"
                            />
                        </div>

                        <DialogFooter className="pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsAddOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {editingGift ? 'Update Gift' : 'Record Gift'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog
                open={!!deletingGift}
                onOpenChange={() => setDeletingGift(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Remove Gift Entry</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to remove this gift record?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeletingGift(null)}
                        >
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDelete}>
                            Confirm Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

GiftsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Monetary Gifts',
            href: '/gifts',
        },
    ],
};
