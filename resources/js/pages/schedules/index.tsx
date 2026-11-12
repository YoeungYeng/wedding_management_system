import { Head, router, useForm } from '@inertiajs/react';
import { Calendar, Clock, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { EmptyState, PageHeader } from '@/components/wedding';
import type { Schedule, Wedding } from '@/types';

interface SchedulesIndexProps {
    wedding: Wedding;
    schedules: Schedule[];
}

export default function SchedulesIndex({ wedding, schedules }: SchedulesIndexProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
    const [deletingSchedule, setDeletingSchedule] = useState<Schedule | null>(null);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        title: '',
        description: '',
        start_time: '08:00',
        end_time: '09:30',
        location: '',
        sort_order: 1,
    });

    const openAddDialog = () => {
        reset();
        setEditingSchedule(null);
        setData('sort_order', schedules.length + 1);
        setIsAddOpen(true);
    };

    const openEditDialog = (sched: Schedule) => {
        setEditingSchedule(sched);
        setData({
            title: sched.title,
            description: sched.description || '',
            start_time: sched.start_time.substring(0, 5),
            end_time: sched.end_time ? sched.end_time.substring(0, 5) : '',
            location: sched.location || '',
            sort_order: sched.sort_order,
        });
        setIsAddOpen(true);
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingSchedule) {
            put(`/schedules/${editingSchedule.id}`, {
                onSuccess: () => {
                    setIsAddOpen(false);
                    setEditingSchedule(null);
                    reset();
                    toast.success('Schedule activity updated');
                },
            });
        } else {
            post('/schedules', {
                onSuccess: () => {
                    setIsAddOpen(false);
                    reset();
                    toast.success('New schedule activity added');
                },
            });
        }
    };

    const handleDelete = () => {
        if (!deletingSchedule) return;
        router.delete(`/schedules/${deletingSchedule.id}`, {
            onSuccess: () => {
                setDeletingSchedule(null);
                toast.success('Schedule item removed');
            },
        });
    };

    return (
        <>
            <Head title="Wedding Schedules & Timeline" />

            <div className="flex flex-col gap-6 p-4 md:p-6 max-w-5xl">
                <PageHeader
                    title="Wedding Timeline & Schedules (FR-08)"
                    subtitle="Organize wedding activities chronologically for the digital invitation and coordinators."
                    icon={Calendar}
                    action={
                        <Button onClick={openAddDialog}>
                            <Plus className="mr-1.5 size-4" />
                            Add Activity
                        </Button>
                    }
                />

                <div className="space-y-4">
                    {schedules.length === 0 ? (
                        <Card>
                            <CardContent className="p-8">
                                <EmptyState
                                    icon={Calendar}
                                    title="No schedule items created yet"
                                    description="Organize your wedding day timeline from morning ceremonies to evening reception."
                                    action={
                                        <Button size="sm" onClick={openAddDialog}>
                                            <Plus className="mr-1.5 size-4" />
                                            Add Activity
                                        </Button>
                                    }
                                />
                            </CardContent>
                        </Card>
                    ) : (
                        schedules.map((item, idx) => (
                            <Card key={item.id} className="relative overflow-hidden transition-shadow hover:shadow-md">
                                <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex items-start gap-4">
                                        <div className="flex flex-col items-center justify-center rounded-xl bg-primary/10 text-primary px-3 py-2 text-center shrink-0 w-20">
                                            <Clock className="size-4 mb-1" />
                                            <span className="text-xs font-bold font-mono">
                                                {item.start_time.substring(0, 5)}
                                            </span>
                                            {item.end_time && (
                                                <span className="text-[10px] text-muted-foreground font-mono">
                                                    - {item.end_time.substring(0, 5)}
                                                </span>
                                            )}
                                        </div>

                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-semibold rounded bg-muted px-1.5 py-0.5 text-muted-foreground">
                                                    #{idx + 1}
                                                </span>
                                                <h3 className="font-semibold text-base">{item.title}</h3>
                                            </div>
                                            {item.description && (
                                                <p className="text-sm text-muted-foreground">
                                                    {item.description}
                                                </p>
                                            )}
                                            {item.location && (
                                                <div className="flex items-center gap-1 text-xs text-muted-foreground pt-1">
                                                    <MapPin className="size-3.5 text-rose-500" />
                                                    <span>{item.location}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => openEditDialog(item)}
                                        >
                                            <Pencil className="mr-1 size-3.5" />
                                            Edit
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-destructive hover:text-destructive"
                                            onClick={() => setDeletingSchedule(item)}
                                        >
                                            <Trash2 className="size-3.5" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            </div>

            {/* Add / Edit Dialog */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editingSchedule ? 'Edit Schedule Activity' : 'Add Schedule Activity'}
                        </DialogTitle>
                        <DialogDescription>
                            Enter timing, description and ceremony location.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleFormSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">
                                Activity Title (ចំណងជើងកម្មវិធី) <span className="text-rose-500">*</span>
                            </Label>
                            <Input
                                id="title"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                placeholder="e.g. ពិធីហែកូនកំឡោះ (Groom's Procession)"
                                required
                            />
                            {errors.title && (
                                <p className="text-xs text-destructive">{errors.title}</p>
                            )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="start_time">
                                    Start Time (ម៉ោងចាប់ផ្តើម) <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                    id="start_time"
                                    type="time"
                                    value={data.start_time}
                                    onChange={(e) => setData('start_time', e.target.value)}
                                    required
                                />
                                {errors.start_time && (
                                    <p className="text-xs text-destructive">{errors.start_time}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="end_time">End Time (ម៉ោងបញ្ចប់)</Label>
                                <Input
                                    id="end_time"
                                    type="time"
                                    value={data.end_time}
                                    onChange={(e) => setData('end_time', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="location">Ceremony Location / Stage</Label>
                            <Input
                                id="location"
                                value={data.location}
                                onChange={(e) => setData('location', e.target.value)}
                                placeholder="e.g. Main Hall A or Stage Front"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Details / Traditional Meaning</Label>
                            <textarea
                                id="description"
                                rows={3}
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                placeholder="Description of the ceremony or ritual..."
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
                                {editingSchedule ? 'Update Activity' : 'Save Activity'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog open={!!deletingSchedule} onOpenChange={() => setDeletingSchedule(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Schedule Item</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to remove <strong>{deletingSchedule?.title}</strong>?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeletingSchedule(null)}>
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

SchedulesIndex.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Schedules',
            href: '/schedules',
        },
    ],
};

