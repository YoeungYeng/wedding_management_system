import { Head, router, useForm } from '@inertiajs/react';
import {
    Copy,
    Filter,
    Pencil,
    Plus,
    Search,
    Trash2,
    UserCheck,
    Users,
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
import { EmptyState, PageHeader } from '@/components/wedding';
import type { Guest, Wedding } from '@/types';

interface GuestsIndexProps {
    wedding: Wedding;
    guests: {
        data: Guest[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        current_page: number;
        last_page: number;
        total: number;
    };
    counts: {
        all: number;
        pending: number;
        confirmed: number;
        declined: number;
        attended: number;
    };
    filters: {
        search?: string;
        status?: string;
        relationship?: string;
    };
}

export default function GuestsIndex({ wedding, guests, counts, filters }: GuestsIndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || 'all');
    const [selectedRel, setSelectedRel] = useState(filters.relationship || 'all');

    // Dialog state
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
    const [deletingGuest, setDeletingGuest] = useState<Guest | null>(null);

    // Form for Add/Edit
    const { data, setData, post, put, processing, errors, reset } = useForm({
        full_name: '',
        phone: '',
        relationship: 'Friend',
        status: 'pending' as Guest['status'],
        table_number: '',
        notes: '',
    });

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters(search, selectedStatus, selectedRel);
    };

    const applyFilters = (s: string, statusVal: string, relVal: string) => {
        router.get(
            '/guests',
            {
                search: s || undefined,
                status: statusVal !== 'all' ? statusVal : undefined,
                relationship: relVal !== 'all' ? relVal : undefined,
            },
            { preserveState: true }
        );
    };

    const openAddDialog = () => {
        reset();
        setEditingGuest(null);
        setIsAddOpen(true);
    };

    const openEditDialog = (guest: Guest) => {
        setEditingGuest(guest);
        setData({
            full_name: guest.full_name,
            phone: guest.phone || '',
            relationship: guest.relationship || 'Friend',
            status: guest.status,
            table_number: guest.table_number || '',
            notes: guest.notes || '',
        });
        setIsAddOpen(true);
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingGuest) {
            put(`/guests/${editingGuest.id}`, {
                onSuccess: () => {
                    setIsAddOpen(false);
                    setEditingGuest(null);
                    reset();
                    toast.success('Guest details updated');
                },
            });
        } else {
            post('/guests', {
                onSuccess: () => {
                    setIsAddOpen(false);
                    reset();
                    toast.success('New guest registered');
                },
            });
        }
    };

    const handleDelete = () => {
        if (!deletingGuest) return;
        router.delete(`/guests/${deletingGuest.id}`, {
            onSuccess: () => {
                setDeletingGuest(null);
                toast.success('Guest removed');
            },
        });
    };

    const handleQuickStatus = (guestId: number, status: string) => {
        router.patch(`/guests/${guestId}/status`, { status }, { preserveScroll: true });
    };

    const copyInviteCode = (code: string | null) => {
        if (!code) return;
        navigator.clipboard.writeText(code);
        toast.info(`Invitation Code ${code} copied to clipboard!`);
    };

    return (
        <>
            <Head title="Guest Management" />

            <div className="flex flex-col gap-6 p-4 md:p-6 max-w-7xl mx-auto">
                {/* Header */}
                <PageHeader
                    title="Guest Management (FR-04)"
                    subtitle="Manage guest lists, invitations, table assignments, and attendance status."
                    icon={Users}
                    action={
                        <Button onClick={openAddDialog}>
                            <Plus className="mr-1.5 size-4" />
                            Add New Guest
                        </Button>
                    }
                />

                {/* Status Badges Filter Bar */}
                <div className="flex flex-wrap gap-2">
                    {[
                        { label: 'All Guests', key: 'all', count: counts.all },
                        { label: 'Confirmed', key: 'confirmed', count: counts.confirmed },
                        { label: 'Pending', key: 'pending', count: counts.pending },
                        { label: 'Declined', key: 'declined', count: counts.declined },
                        { label: 'Attended', key: 'attended', count: counts.attended },
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => {
                                setSelectedStatus(tab.key);
                                applyFilters(search, tab.key, selectedRel);
                            }}
                            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                                selectedStatus === tab.key
                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                    : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                            }`}
                        >
                            <span>{tab.label}</span>
                            <span className="rounded-full bg-black/10 dark:bg-white/20 px-1.5 py-0.2 text-[10px]">
                                {tab.count}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Search & Filter Controls */}
                <Card>
                    <CardContent className="p-4">
                        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 sm:flex-row">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search by name, phone, or invitation code..."
                                    className="pl-9"
                                />
                            </div>

                            <Select
                                value={selectedRel}
                                onValueChange={(val) => {
                                    setSelectedRel(val);
                                    applyFilters(search, selectedStatus, val);
                                }}
                            >
                                <SelectTrigger className="w-full sm:w-44">
                                    <Filter className="mr-1.5 size-3.5 text-muted-foreground" />
                                    <SelectValue placeholder="Relationship" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Relationships</SelectItem>
                                    <SelectItem value="Family">Family</SelectItem>
                                    <SelectItem value="Friend">Friend</SelectItem>
                                    <SelectItem value="Colleague">Colleague</SelectItem>
                                    <SelectItem value="Groom side">Groom side</SelectItem>
                                    <SelectItem value="Bride side">Bride side</SelectItem>
                                    <SelectItem value="VIP">VIP</SelectItem>
                                </SelectContent>
                            </Select>

                            <Button type="submit" variant="secondary">
                                Search
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Guests Table */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between py-4">
                        <CardTitle className="text-base font-semibold">
                            Guests List ({guests.total} Total)
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground border-y">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Guest Name</th>
                                    <th className="px-4 py-3 font-medium">Phone</th>
                                    <th className="px-4 py-3 font-medium">Relationship</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Table</th>
                                    <th className="px-4 py-3 font-medium">Invite Code</th>
                                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {guests.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="p-8 text-center">
                                            <EmptyState
                                                icon={Users}
                                                title="No guests match your criteria"
                                                description="Try adjusting your search query or register a new wedding guest."
                                                action={
                                                    <Button size="sm" onClick={openAddDialog}>
                                                        <Plus className="mr-1.5 size-4" />
                                                        Add Guest
                                                    </Button>
                                                }
                                            />
                                        </td>
                                    </tr>
                                ) : (
                                    guests.data.map((guest) => (
                                        <tr key={guest.id} className="hover:bg-muted/30 transition-colors">
                                            <td className="px-4 py-3.5">
                                                <div className="font-medium">{guest.full_name}</div>
                                                {guest.notes && (
                                                    <div className="text-xs text-muted-foreground">
                                                        Note: {guest.notes}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5 text-muted-foreground">
                                                {guest.phone || '—'}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-xs font-medium">
                                                    {guest.relationship || 'Guest'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <Select
                                                    value={guest.status}
                                                    onValueChange={(val) => handleQuickStatus(guest.id, val)}
                                                >
                                                    <SelectTrigger className="h-7 w-28 text-xs font-medium capitalize">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="pending">Pending</SelectItem>
                                                        <SelectItem value="confirmed">Confirmed</SelectItem>
                                                        <SelectItem value="declined">Declined</SelectItem>
                                                        <SelectItem value="attended">Attended</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </td>
                                            <td className="px-4 py-3.5 font-medium">
                                                {guest.table_number || '—'}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                {guest.invitation_code ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => copyInviteCode(guest.invitation_code)}
                                                        className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5 font-mono text-xs hover:bg-muted/80"
                                                        title="Click to copy code"
                                                    >
                                                        <span>{guest.invitation_code}</span>
                                                        <Copy className="size-3 text-muted-foreground" />
                                                    </button>
                                                ) : (
                                                    '—'
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5 text-right">
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8"
                                                        onClick={() => openEditDialog(guest)}
                                                    >
                                                        <Pencil className="size-3.5" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8 text-destructive hover:text-destructive"
                                                        onClick={() => setDeletingGuest(guest)}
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
                {guests.last_page > 1 && (
                    <div className="flex justify-center gap-1">
                        {guests.links.map((link, i) => (
                            <Button
                                key={i}
                                variant={link.active ? 'default' : 'outline'}
                                size="sm"
                                disabled={!link.url}
                                onClick={() => link.url && router.visit(link.url)}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Add / Edit Guest Dialog */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editingGuest ? 'Edit Guest Details' : 'Register New Guest'}
                        </DialogTitle>
                        <DialogDescription>
                            Enter guest names, contact, relationship category and table arrangement.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleFormSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="full_name">
                                Full Name (ឈ្មោះភ្ញៀវ) <span className="text-rose-500">*</span>
                            </Label>
                            <Input
                                id="full_name"
                                value={data.full_name}
                                onChange={(e) => setData('full_name', e.target.value)}
                                placeholder="e.g. ហេង ចាន់រិទ្ធ (Heng Chanrith)"
                                required
                            />
                            {errors.full_name && (
                                <p className="text-xs text-destructive">{errors.full_name}</p>
                            )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone Number</Label>
                                <Input
                                    id="phone"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    placeholder="012 345 678"
                                />
                                {errors.phone && (
                                    <p className="text-xs text-destructive">{errors.phone}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="relationship">Relationship</Label>
                                <Select
                                    value={data.relationship}
                                    onValueChange={(val) => setData('relationship', val)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Family">Family</SelectItem>
                                        <SelectItem value="Friend">Friend</SelectItem>
                                        <SelectItem value="Colleague">Colleague</SelectItem>
                                        <SelectItem value="Groom side">Groom side</SelectItem>
                                        <SelectItem value="Bride side">Bride side</SelectItem>
                                        <SelectItem value="VIP">VIP</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="status">Attendance Status</Label>
                                <Select
                                    value={data.status}
                                    onValueChange={(val: Guest['status']) => setData('status', val)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="confirmed">Confirmed</SelectItem>
                                        <SelectItem value="declined">Declined</SelectItem>
                                        <SelectItem value="attended">Attended</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="table_number">Table Number</Label>
                                <Input
                                    id="table_number"
                                    value={data.table_number}
                                    onChange={(e) => setData('table_number', e.target.value)}
                                    placeholder="e.g. Table 5 / VIP-1"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="notes">Notes</Label>
                            <Input
                                id="notes"
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                placeholder="Dietary restrictions or special remarks"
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
                                {editingGuest ? 'Update Guest' : 'Save Guest'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={!!deletingGuest} onOpenChange={() => setDeletingGuest(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Guest Record</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete <strong>{deletingGuest?.full_name}</strong>?
                            This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeletingGuest(null)}>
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

GuestsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Guests',
            href: '/guests',
        },
    ],
};

