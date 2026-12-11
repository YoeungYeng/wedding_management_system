import { Head, router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    BellRing,
    Filter,
    Pencil,
    Plus,
    ReceiptText,
    Search,
    Settings2,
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
    StatusBadge,
} from '@/components/wedding';
import type { Expense, Wedding } from '@/types';

interface UpcomingAlert {
    id: number;
    title: string;
    currency: 'USD' | 'KHR';
    balance: number;
    due_date: string | null;
    is_overdue: boolean;
}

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
        paid_usd: number;
        paid_khr: number;
        unpaid_usd: number;
        unpaid_khr: number;
        count: number;
        unpaid_count: number;
    };
    budgetSummary: {
        budget_usd: number;
        budget_khr: number;
        remaining_usd: number;
        remaining_khr: number;
        usd_percent: number;
        khr_percent: number;
        over_budget_usd: boolean;
        over_budget_khr: boolean;
        near_budget_usd: boolean;
        near_budget_khr: boolean;
    };
    upcomingAlerts: UpcomingAlert[];
    categories: string[];
    filters: {
        search?: string;
        category?: string;
        currency?: string;
        payment_status?: string;
    };
}

export default function ExpensesIndex({
    wedding,
    expenses,
    totals,
    budgetSummary,
    upcomingAlerts,
    categories,
    filters,
}: ExpensesIndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedCat, setSelectedCat] = useState(filters.category || 'all');
    const [selectedCurrency, setSelectedCurrency] = useState(
        filters.currency || 'all',
    );
    const [selectedPaymentStatus, setSelectedPaymentStatus] = useState(
        filters.payment_status || 'all',
    );

    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isBudgetOpen, setIsBudgetOpen] = useState(false);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const [deletingExpense, setDeletingExpense] = useState<Expense | null>(
        null,
    );

    const { data, setData, post, put, processing, errors, reset } = useForm({
        category: categories[0] || 'Venue & Catering',
        title: '',
        amount: '',
        paid_amount: '',
        payment_status: 'paid' as 'unpaid' | 'partial' | 'paid',
        currency: 'USD' as 'USD' | 'KHR',
        expense_date: new Date().toISOString().slice(0, 10),
        due_date: '',
        paid_to: '',
        description: '',
    });

    const budgetForm = useForm({
        budget_usd: String(wedding.budget_usd || 0),
        budget_khr: String(wedding.budget_khr || 0),
    });

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters(
            search,
            selectedCat,
            selectedCurrency,
            selectedPaymentStatus,
        );
    };

    const applyFilters = (
        s: string,
        cat: string,
        curr: string,
        payStatus: string,
    ) => {
        router.get(
            '/expenses',
            {
                search: s || undefined,
                category: cat !== 'all' ? cat : undefined,
                currency: curr !== 'all' ? curr : undefined,
                payment_status: payStatus !== 'all' ? payStatus : undefined,
            },
            { preserveState: true },
        );
    };

    const openAddDialog = () => {
        reset();
        setEditingExpense(null);
        setData({
            category: categories[0] || 'Venue & Catering',
            title: '',
            amount: '',
            paid_amount: '',
            payment_status: 'paid',
            currency: 'USD',
            expense_date: new Date().toISOString().slice(0, 10),
            due_date: '',
            paid_to: '',
            description: '',
        });
        setIsAddOpen(true);
    };

    const openEditDialog = (expense: Expense) => {
        setEditingExpense(expense);
        setData({
            category: expense.category,
            title: expense.title,
            amount: String(expense.amount),
            paid_amount: String(expense.paid_amount ?? expense.amount),
            payment_status: expense.payment_status || 'paid',
            currency: expense.currency,
            expense_date: expense.expense_date,
            due_date: expense.due_date || '',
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

    const handleBudgetSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        budgetForm.patch('/expenses/budget', {
            preserveScroll: true,
            onSuccess: () => {
                setIsBudgetOpen(false);
                toast.success('Wedding budget limits updated');
            },
        });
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

    const hasBudgetWarning =
        budgetSummary.over_budget_usd ||
        budgetSummary.over_budget_khr ||
        budgetSummary.near_budget_usd ||
        budgetSummary.near_budget_khr;

    return (
        <>
            <Head title="Wedding Budget & Expenses Tracking" />

            <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 p-4 md:p-5">
                <PageHeader
                    title="Budget & Expenses Tracking"
                    subtitle="Set budget limits, track payments, and monitor alerts · កំណត់ថវិកា និងតាមដានការបង់ប្រាក់"
                    icon={ReceiptText}
                    action={
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    budgetForm.setData({
                                        budget_usd: String(
                                            budgetSummary.budget_usd,
                                        ),
                                        budget_khr: String(
                                            budgetSummary.budget_khr,
                                        ),
                                    });
                                    setIsBudgetOpen(true);
                                }}
                                className="rounded-xl"
                            >
                                <Settings2 className="mr-1.5 size-4" />
                                Set Budget Limit
                            </Button>
                            <Button
                                onClick={openAddDialog}
                                className="rounded-xl bg-rose-600 text-white shadow-xs hover:bg-rose-700"
                            >
                                <Plus className="mr-1.5 size-4" />
                                Add New Expense
                            </Button>
                        </div>
                    }
                />

                {/* Alerts & Notifications Banner */}
                {(hasBudgetWarning || upcomingAlerts.length > 0) && (
                    <div className="grid gap-3 md:grid-cols-2">
                        {hasBudgetWarning && (
                            <div className="flex items-start gap-3 rounded-2xl border border-rose-300/80 bg-rose-50/80 p-3.5 text-rose-900 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-200">
                                <AlertTriangle className="mt-0.5 size-5 shrink-0 text-rose-600 dark:text-rose-400" />
                                <div className="space-y-1 text-xs sm:text-sm">
                                    <div className="font-bold">
                                        Budget Threshold Alert · ការជូនដំណឹងអំពីថវិកា
                                    </div>
                                    {budgetSummary.over_budget_usd && (
                                        <p>
                                            USD expenses ($
                                            {totals.usd.toLocaleString()})
                                            exceeded your $
                                            {budgetSummary.budget_usd.toLocaleString()}{' '}
                                            limit.
                                        </p>
                                    )}
                                    {budgetSummary.near_budget_usd && (
                                        <p>
                                            USD expenses reached{' '}
                                            {budgetSummary.usd_percent}% of your
                                            budget.
                                        </p>
                                    )}
                                    {budgetSummary.over_budget_khr && (
                                        <p>
                                            KHR expenses (
                                            {totals.khr.toLocaleString()} ៛)
                                            exceeded your{' '}
                                            {budgetSummary.budget_khr.toLocaleString()}{' '}
                                            ៛ limit.
                                        </p>
                                    )}
                                    {budgetSummary.near_budget_khr && (
                                        <p>
                                            KHR expenses reached{' '}
                                            {budgetSummary.khr_percent}% of your
                                            budget.
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        {upcomingAlerts.length > 0 && (
                            <div className="flex items-start gap-3 rounded-2xl border border-amber-300/80 bg-amber-50/80 p-3.5 text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
                                <BellRing className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
                                <div className="space-y-1 text-xs sm:text-sm">
                                    <div className="font-bold">
                                        Upcoming / Overdue Payment Reminders (
                                        {upcomingAlerts.length})
                                    </div>
                                    <ul className="space-y-0.5">
                                        {upcomingAlerts
                                            .slice(0, 3)
                                            .map((alert) => (
                                                <li key={alert.id}>
                                                    <span className="font-semibold">
                                                        {alert.title}
                                                    </span>{' '}
                                                    — balance{' '}
                                                    {alert.currency === 'USD'
                                                        ? `$${alert.balance.toLocaleString()}`
                                                        : `${alert.balance.toLocaleString()} ៛`}{' '}
                                                    (
                                                    {alert.is_overdue
                                                        ? 'Overdue'
                                                        : `Due ${alert.due_date}`}
                                                    )
                                                </li>
                                            ))}
                                    </ul>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Summary Cards */}
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        title="Total USD Expenses"
                        subtitle="ការចំណាយជាដុល្លារ"
                        icon={ReceiptText}
                        usdAmount={totals.usd}
                        variant="rose"
                        type="expense"
                        description={`Paid $${totals.paid_usd.toLocaleString()} · Unpaid $${totals.unpaid_usd.toLocaleString()}`}
                    />

                    <StatCard
                        title="Total KHR Expenses"
                        subtitle="ការចំណាយជារៀល"
                        icon={ReceiptText}
                        khrAmount={totals.khr}
                        variant="rose"
                        type="expense"
                        description={`Paid ${totals.paid_khr.toLocaleString()} ៛ · Unpaid ${totals.unpaid_khr.toLocaleString()} ៛`}
                    />

                    <StatCard
                        title="USD Budget Utilization"
                        subtitle="ការប្រើប្រាស់ថវិកា (USD)"
                        value={
                            budgetSummary.budget_usd > 0
                                ? `${budgetSummary.usd_percent}%`
                                : 'Not Set'
                        }
                        variant={
                            budgetSummary.over_budget_usd ? 'rose' : 'emerald'
                        }
                        description={
                            budgetSummary.budget_usd > 0
                                ? `Limit: $${budgetSummary.budget_usd.toLocaleString()}`
                                : 'Click Set Budget Limit'
                        }
                    />

                    <StatCard
                        title="Pending / Partial Bills"
                        subtitle="វិក្កយបត្រមិនទាន់បង់ផ្តាច់"
                        value={totals.unpaid_count}
                        variant={totals.unpaid_count > 0 ? 'amber' : 'default'}
                        description={`${totals.count} total line items`}
                    />
                </div>

                {/* Budget Progress Bars */}
                {(budgetSummary.budget_usd > 0 ||
                    budgetSummary.budget_khr > 0) && (
                    <Card className="gap-0 rounded-2xl border-border/80 py-0 shadow-xs">
                        <CardContent className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs font-semibold sm:text-sm">
                                    <span>USD Budget Progress</span>
                                    <span className="font-mono">
                                        ${totals.usd.toLocaleString()} / $
                                        {budgetSummary.budget_usd.toLocaleString()}
                                    </span>
                                </div>
                                <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                                    <div
                                        className={`h-full rounded-full transition-all ${
                                            budgetSummary.over_budget_usd
                                                ? 'bg-rose-600'
                                                : budgetSummary.near_budget_usd
                                                  ? 'bg-amber-500'
                                                  : 'bg-emerald-600'
                                        }`}
                                        style={{
                                            width: `${Math.min(100, budgetSummary.usd_percent)}%`,
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs font-semibold sm:text-sm">
                                    <span>KHR Budget Progress</span>
                                    <span className="font-mono">
                                        {totals.khr.toLocaleString()} ៛ /{' '}
                                        {budgetSummary.budget_khr.toLocaleString()}{' '}
                                        ៛
                                    </span>
                                </div>
                                <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                                    <div
                                        className={`h-full rounded-full transition-all ${
                                            budgetSummary.over_budget_khr
                                                ? 'bg-rose-600'
                                                : budgetSummary.near_budget_khr
                                                  ? 'bg-amber-500'
                                                  : 'bg-emerald-600'
                                        }`}
                                        style={{
                                            width: `${Math.min(100, budgetSummary.khr_percent)}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Search & Filters */}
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
                                    applyFilters(
                                        search,
                                        val,
                                        selectedCurrency,
                                        selectedPaymentStatus,
                                    );
                                }}
                            >
                                <SelectTrigger className="h-10 w-full rounded-xl sm:w-44">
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
                                    applyFilters(
                                        search,
                                        selectedCat,
                                        val,
                                        selectedPaymentStatus,
                                    );
                                }}
                            >
                                <SelectTrigger className="h-10 w-full rounded-xl sm:w-36">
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

                            <Select
                                value={selectedPaymentStatus}
                                onValueChange={(val) => {
                                    setSelectedPaymentStatus(val);
                                    applyFilters(
                                        search,
                                        selectedCat,
                                        selectedCurrency,
                                        val,
                                    );
                                }}
                            >
                                <SelectTrigger className="h-10 w-full rounded-xl sm:w-40">
                                    <SelectValue placeholder="Payment Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Payments
                                    </SelectItem>
                                    <SelectItem value="paid">Paid</SelectItem>
                                    <SelectItem value="partial">
                                        Partial
                                    </SelectItem>
                                    <SelectItem value="unpaid">
                                        Unpaid
                                    </SelectItem>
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
                            Expenses &amp; Payment Breakdown ({expenses.total}{' '}
                            Entries)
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
                                    <th className="px-4 py-3">
                                        Total &amp; Paid
                                    </th>
                                    <th className="px-4 py-3">Payment</th>
                                    <th className="px-4 py-3">Paid To / Due</th>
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
                                                <div className="text-xs text-muted-foreground">
                                                    Paid:{' '}
                                                    {expense.currency === 'USD'
                                                        ? `$${Number(expense.paid_amount ?? expense.amount).toLocaleString()}`
                                                        : `${Number(expense.paid_amount ?? expense.amount).toLocaleString()} ៛`}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusBadge
                                                    status={
                                                        expense.payment_status ||
                                                        'paid'
                                                    }
                                                />
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground sm:text-sm">
                                                <div>
                                                    {expense.paid_to || '—'}
                                                </div>
                                                <div className="font-mono text-xs">
                                                    {expense.due_date
                                                        ? `Due: ${expense.due_date}`
                                                        : expense.expense_date}
                                                </div>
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

            {/* Set Budget Limits Dialog */}
            <Dialog open={isBudgetOpen} onOpenChange={setIsBudgetOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            Set Wedding Budget Targets · កំណត់ដែនកំណត់ថវិកា
                        </DialogTitle>
                        <DialogDescription>
                            Receive alerts automatically when expenses reach 85%
                            or exceed your planned budget.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleBudgetSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="budget_usd">
                                USD Budget Limit ($)
                            </Label>
                            <Input
                                id="budget_usd"
                                type="number"
                                step="0.01"
                                min="0"
                                value={budgetForm.data.budget_usd}
                                onChange={(e) =>
                                    budgetForm.setData(
                                        'budget_usd',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="budget_khr">
                                KHR Budget Limit (៛)
                            </Label>
                            <Input
                                id="budget_khr"
                                type="number"
                                step="1000"
                                min="0"
                                value={budgetForm.data.budget_khr}
                                onChange={(e) =>
                                    budgetForm.setData(
                                        'budget_khr',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsBudgetOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={budgetForm.processing}
                            >
                                Save Budget Limits
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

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
                            Track expense cost, payment status, paid amount, and
                            optional due date reminder.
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
                                    Total Amount{' '}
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
                                <Label>Payment Status</Label>
                                <Select
                                    value={data.payment_status}
                                    onValueChange={(
                                        val: 'unpaid' | 'partial' | 'paid',
                                    ) => setData('payment_status', val)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="paid">
                                            Paid (បង់រួចរាល់)
                                        </SelectItem>
                                        <SelectItem value="partial">
                                            Partial (បង់កក់ខ្លះ)
                                        </SelectItem>
                                        <SelectItem value="unpaid">
                                            Unpaid (មិនទាន់បង់)
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="paid_amount">Paid Amount</Label>
                                <Input
                                    id="paid_amount"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    disabled={data.payment_status !== 'partial'}
                                    value={
                                        data.payment_status === 'paid'
                                            ? data.amount
                                            : data.payment_status === 'unpaid'
                                              ? '0'
                                              : data.paid_amount
                                    }
                                    onChange={(e) =>
                                        setData('paid_amount', e.target.value)
                                    }
                                    placeholder="Partial deposit paid"
                                />
                                {errors.paid_amount && (
                                    <p className="text-xs text-destructive">
                                        {errors.paid_amount}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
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
                                <Label htmlFor="due_date">
                                    Due Date Reminder
                                </Label>
                                <Input
                                    id="due_date"
                                    type="date"
                                    value={data.due_date}
                                    onChange={(e) =>
                                        setData('due_date', e.target.value)
                                    }
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="paid_to">Vendor</Label>
                                <Input
                                    id="paid_to"
                                    value={data.paid_to}
                                    onChange={(e) =>
                                        setData('paid_to', e.target.value)
                                    }
                                    placeholder="Vendor name"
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
            title: 'Budget & Expenses',
            href: '/expenses',
        },
    ],
};
