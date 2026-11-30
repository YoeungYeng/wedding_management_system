import { Head, router, useForm } from '@inertiajs/react';
import {
    Filter,
    Pencil,
    Plus,
    ReceiptText,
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
import {
    CurrencyDisplay,
    EmptyState,
    PageHeader,
    StatCard,
} from '@/components/wedding';
import type { Expense, Wedding } from '@/types';

interface ExpensesIndexProps {
    wedding: Wedding;
    expenses: {
        data: Expense[];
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
    categories: string[];
    filters: {
        search?: string;
        category?: string;
        currency?: string;
    };
}

export default function ExpensesIndex({
    expenses,
    totals,
    categories,
    filters,
}: ExpensesIndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedCat, setSelectedCat] = useState(filters.category || 'all');
    const [selectedCurrency, setSelectedCurrency] = useState(
        filters.currency || 'all',
    );

    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const [deletingExpense, setDeletingExpense] = useState<Expense | null>(
        null,
    );

    const { data, setData, post, put, processing, errors, reset } = useForm({
        category: categories[0] || 'Venue & Catering',
        title: '',
        amount: '',
        currency: 'USD' as 'USD' | 'KHR',
        expense_date: new Date().toISOString().slice(0, 10),
        paid_to: '',
        description: '',
    });

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters(search, selectedCat, selectedCurrency);
    };

    const applyFilters = (s: string, cat: string, curr: string) => {
        router.get(
            '/expenses',
            {
                search: s || undefined,
                category: cat !== 'all' ? cat : undefined,
                currency: curr !== 'all' ? curr : undefined,
            },
            { preserveState: true },
        );
    };

    const openAddDialog = () => {
        reset();
        setEditingExpense(null);
        setData('expense_date', new Date().toISOString().slice(0, 10));
        setIsAddOpen(true);
    };

    const openEditDialog = (expense: Expense) => {
        setEditingExpense(expense);
        setData({
            category: expense.category,
            title: expense.title,
            amount: String(expense.amount),
            currency: expense.currency,
            expense_date: expense.expense_date,
            paid_to: expense.paid_to || '',
            description: expense.description || '',
        });
        setIsAddOpen(true);
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingExpense) {
            put(`/expenses/${editingExpense.id}`, {
                onSuccess: () => {
                    setIsAddOpen(false);
                    setEditingExpense(null);
                    reset();
                    toast.success('Expense item updated');
                },
            });
        } else {
            post('/expenses', {
                onSuccess: () => {
                    setIsAddOpen(false);
                    reset();
                    toast.success('Expense item added');
                },
            });
        }
    };

    const handleDelete = () => {
        if (!deletingExpense) return;
        router.delete(`/expenses/${deletingExpense.id}`, {
            onSuccess: () => {
                setDeletingExpense(null);
                toast.success('Expense deleted');
            },
        });
    };

    return (
        <>
            <Head title="Wedding Expenses Tracking" />

            <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 p-4 md:p-5">
                <PageHeader
                    title="Expenses Tracking"
                    subtitle="Record budget expenditure by category in USD and Cambodian Riel · ការចំណាយពិធីការ"
                    icon={ReceiptText}
                    action={
                        <Button
                            onClick={openAddDialog}
                            className="rounded-xl bg-rose-600 text-white shadow-xs hover:bg-rose-700"
                        >
                            <Plus className="mr-1.5 size-4" />
                            Add New Expense
                        </Button>
                    }
                />

                {/* Summary Cards */}
                <div className="grid gap-3.5 sm:grid-cols-3">
                    <StatCard
                        title="Total USD Expenses"
                        subtitle="ការចំណាយជាដុល្លារ"
                        icon={ReceiptText}
                        usdAmount={totals.usd}
                        variant="rose"
                        type="expense"
                        description="Vendor deposits & supplies in USD"
                    />

                    <StatCard
                        title="Total KHR Expenses"
                        subtitle="ការចំណាយជារៀល"
                        icon={ReceiptText}
                        khrAmount={totals.khr}
                        variant="rose"
                        type="expense"
                        description="Local services & cash in KHR"
                    />

                    <StatCard
                        title="Recorded Expenses"
                        subtitle="ចំនួនមុខចំណាយ"
                        value={totals.count}
                        variant="default"
                        description="Active budget line items"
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
                                    placeholder="Search expense title, paid to, notes..."
                                    className="h-10 rounded-xl pl-9"
                                />
                            </div>

                            <Select
                                value={selectedCat}
                                onValueChange={(val) => {
                                    setSelectedCat(val);
                                    applyFilters(search, val, selectedCurrency);
                                }}
                            >
                                <SelectTrigger className="h-10 w-full rounded-xl sm:w-48">
                                    <Filter className="mr-1.5 size-3.5 text-muted-foreground" />
                                    <SelectValue placeholder="Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Categories
                                    </SelectItem>
                                    {categories.map((c) => (
                                        <SelectItem key={c} value={c}>
                                            {c}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={selectedCurrency}
                                onValueChange={(val) => {
                                    setSelectedCurrency(val);
                                    applyFilters(search, selectedCat, val);
                                }}
                            >
                                <SelectTrigger className="h-10 w-full rounded-xl sm:w-40">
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

                {/* Table */}
                <Card className="gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs">
                    <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 bg-muted/20 px-4 py-3 sm:px-5">
                        <CardTitle className="text-sm font-bold sm:text-base">
                            Expenses Breakdown ({expenses.total} Entries)
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="overflow-x-auto p-0">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-border/60 bg-muted/35 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                <tr>
                                    <th className="px-4 py-3 sm:px-5">
                                        Expense Item
                                    </th>
                                    <th className="px-4 py-3">Category</th>
                                    <th className="px-4 py-3">Amount</th>
                                    <th className="px-4 py-3">Paid To</th>
                                    <th className="px-4 py-3">Date</th>
                                    <th className="px-4 py-3 text-right sm:px-5">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/60">
                                {expenses.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="p-0">
                                            <EmptyState
                                                icon={ReceiptText}
                                                title="No expenses recorded yet"
                                                description="Record your first vendor payment or budget expense."
                                                className="rounded-none border-0 shadow-none"
                                                action={
                                                    <Button
                                                        size="sm"
                                                        onClick={openAddDialog}
                                                    >
                                                        <Plus className="mr-1.5 size-4" />
                                                        Add Expense
                                                    </Button>
                                                }
                                            />
                                        </td>
                                    </tr>
                                ) : (
                                    expenses.data.map((expense) => (
                                        <tr
                                            key={expense.id}
                                            className="transition-colors hover:bg-muted/35"
                                        >
                                            <td className="px-4 py-3 sm:px-5">
                                                <div className="text-sm font-semibold text-foreground sm:text-base">
                                                    {expense.title}
                                                </div>
                                                {expense.description && (
                                                    <div className="text-xs text-muted-foreground">
                                                        {expense.description}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex items-center rounded-full border border-border/70 bg-muted/50 px-2.5 py-0.5 text-xs font-semibold text-foreground">
                                                    {expense.category}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <CurrencyDisplay
                                                    amount={Number(
                                                        expense.amount,
                                                    )}
                                                    currency={expense.currency}
                                                    size="md"
                                                    colored
                                                    type="expense"
                                                    className="tabular-nums"
                                                />
                                            </td>
                                            <td className="px-4 py-3 text-sm text-muted-foreground">
                                                {expense.paid_to || '—'}
                                            </td>
                                            <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                                {expense.expense_date}
                                            </td>
                                            <td className="px-4 py-3 text-right sm:px-5">
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8 rounded-lg"
                                                        onClick={() =>
                                                            openEditDialog(
                                                                expense,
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
                                                            setDeletingExpense(
                                                                expense,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </CardContent>
                </Card>

                {/* Pagination */}
                {expenses.last_page > 1 && (
                    <div className="flex justify-center gap-1">
                        {expenses.links.map((link, i) => (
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

            {/* Add / Edit Expense Dialog */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editingExpense
                                ? 'Edit Expense Record'
                                : 'Record New Expense'}
                        </DialogTitle>
                        <DialogDescription>
                            Enter expense cost in USD ($) or Cambodian Riel (៛).
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleFormSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="category">Expense Category</Label>
                            <Select
                                value={data.category}
                                onValueChange={(val) =>
                                    setData('category', val)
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

                        <div className="space-y-2">
                            <Label htmlFor="title">
                                Expense Title / Description{' '}
                                <span className="text-rose-500">*</span>
                            </Label>
                            <Input
                                id="title"
                                value={data.title}
                                onChange={(e) =>
                                    setData('title', e.target.value)
                                }
                                placeholder="e.g. Venue & Catering Deposit"
                                required
                            />
                            {errors.title && (
                                <p className="text-xs text-destructive">
                                    {errors.title}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="amount">
                                    Amount{' '}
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
                                    placeholder="e.g. 500 or 2000000"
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
                                            USD ($)
                                        </SelectItem>
                                        <SelectItem value="KHR">
                                            KHR (៛)
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="expense_date">
                                    Date of Expense
                                </Label>
                                <Input
                                    id="expense_date"
                                    type="date"
                                    value={data.expense_date}
                                    onChange={(e) =>
                                        setData('expense_date', e.target.value)
                                    }
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="paid_to">
                                    Vendor / Paid To
                                </Label>
                                <Input
                                    id="paid_to"
                                    value={data.paid_to}
                                    onChange={(e) =>
                                        setData('paid_to', e.target.value)
                                    }
                                    placeholder="Company or person name"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">
                                Detailed Remarks / Receipt Notes
                            </Label>
                            <Input
                                id="description"
                                value={data.description}
                                onChange={(e) =>
                                    setData('description', e.target.value)
                                }
                                placeholder="Payment terms, contract ID or invoice note"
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
                                {editingExpense
                                    ? 'Update Expense'
                                    : 'Save Expense'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog
                open={!!deletingExpense}
                onOpenChange={() => setDeletingExpense(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Expense Entry</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to remove this expense record?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeletingExpense(null)}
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

ExpensesIndex.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Expenses',
            href: '/expenses',
        },
    ],
};
