import { Head, router, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    Calendar,
    CheckCircle2,
    Circle,
    Clock,
    ListChecks,
    MapPin,
    Pencil,
    Plus,
    Trash2,
    UserRound,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import type { Schedule, Wedding, WeddingChecklist } from '@/types';

interface SchedulesIndexProps {
    wedding: Wedding;
    schedules: Schedule[];
    checklists: WeddingChecklist[];
    checklistStats: {
        total: number;
        completed: number;
        pending: number;
        high_priority_pending: number;
        percent: number;
    };
    checklistCategories: string[];
}

export default function SchedulesIndex({
    schedules,
    checklists,
    checklistStats,
    checklistCategories,
}: SchedulesIndexProps) {
    const [activeTab, setActiveTab] = useState<'timeline' | 'checklist'>(
        'timeline',
    );

    // Schedule Dialog State
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(
        null,
    );
    const [deletingSchedule, setDeletingSchedule] = useState<Schedule | null>(
        null,
    );

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            title: '',
            description: '',
            start_time: '08:00',
            end_time: '09:30',
            location: '',
            sort_order: 1,
        });

    // Checklist Dialog State
    const [isTaskOpen, setIsTaskOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<WeddingChecklist | null>(
        null,
    );
    const [deletingTask, setDeletingTask] = useState<WeddingChecklist | null>(
        null,
    );

    const taskForm = useForm({
        title: '',
        category: checklistCategories[0] || 'General',
        due_date: '',
        priority: 'medium' as 'low' | 'medium' | 'high',
        assigned_to: '',
        notes: '',
    });

    const openAddDialog = () => {
        reset();
        clearErrors();
        setEditingSchedule(null);
        setData('sort_order', schedules.length + 1);
        setIsAddOpen(true);
    };

    const openEditDialog = (sched: Schedule) => {
        clearErrors();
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
                preserveScroll: true,
                onSuccess: () => {
                    setIsAddOpen(false);
                    setEditingSchedule(null);
                    reset();
                    toast.success('Schedule activity updated');
                },
            });
        } else {
            post('/schedules', {
                preserveScroll: true,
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
            preserveScroll: true,
            onSuccess: () => {
                setDeletingSchedule(null);
                toast.success('Schedule item removed');
            },
        });
    };

    // Checklist Handlers
    const openAddTaskDialog = () => {
        setEditingTask(null);
        taskForm.clearErrors();
        taskForm.setData({
            title: '',
            category: checklistCategories[0] || 'General',
            due_date: '',
            priority: 'medium',
            assigned_to: '',
            notes: '',
        });
        setIsTaskOpen(true);
    };

    const openEditTaskDialog = (task: WeddingChecklist) => {
        setEditingTask(task);
        taskForm.clearErrors();
        taskForm.setData({
            title: task.title,
            category: task.category,
            due_date: task.due_date || '',
            priority: task.priority,
            assigned_to: task.assigned_to || '',
            notes: task.notes || '',
        });
        setIsTaskOpen(true);
    };

    const handleTaskSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingTask) {
            taskForm.put(`/checklists/${editingTask.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setIsTaskOpen(false);
                    setEditingTask(null);
                    taskForm.reset();
                    toast.success('Checklist task updated');
                },
            });
        } else {
            taskForm.post('/checklists', {
                preserveScroll: true,
                onSuccess: () => {
                    setIsTaskOpen(false);
                    taskForm.reset();
                    toast.success('Checklist task added');
                },
            });
        }
    };

    const handleToggleTask = (task: WeddingChecklist) => {
        router.patch(
            `/checklists/${task.id}/toggle`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        task.is_completed
                            ? 'Task reopened'
                            : 'Task marked complete',
                    );
                },
            },
        );
    };

    const handleDeleteTask = () => {
        if (!deletingTask) return;
        router.delete(`/checklists/${deletingTask.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setDeletingTask(null);
                toast.success('Checklist task removed');
            },
        });
    };

    const priorityStyle = (priority: WeddingChecklist['priority']) => {
        if (priority === 'high') {
            return 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300';
        }
        if (priority === 'medium') {
            return 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300';
        }
        return 'border-slate-400/30 bg-slate-500/10 text-slate-700 dark:text-slate-300';
    };

    return (
        <>
            <Head title="Schedules & Preparation Checklist" />

            <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 p-4 md:p-5">
                <PageHeader
                    title="Schedules & Preparation Checklist"
                    subtitle="Conflict-protected ceremony timeline & pre-wedding task checklist · កាលវិភាគ និងបញ្ជីត្រៀមរៀបការ"
                    icon={Calendar}
                    action={
                        activeTab === 'timeline' ? (
                            <Button
                                onClick={openAddDialog}
                                className="rounded-xl bg-rose-600 text-white shadow-xs hover:bg-rose-700"
                            >
                                <Plus className="mr-1.5 size-4" />
                                Add Activity
                            </Button>
                        ) : (
                            <Button
                                onClick={openAddTaskDialog}
                                className="rounded-xl bg-rose-600 text-white shadow-xs hover:bg-rose-700"
                            >
                                <Plus className="mr-1.5 size-4" />
                                Add Checklist Task
                            </Button>
                        )
                    }
                />

                {/* Mode Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card p-2 shadow-2xs">
                    <div className="flex flex-wrap gap-2">
                        <Button
                            type="button"
                            variant={
                                activeTab === 'timeline' ? 'default' : 'ghost'
                            }
                            onClick={() => setActiveTab('timeline')}
                            className="rounded-xl"
                        >
                            <Clock className="mr-2 size-4" />
                            Ceremony Timeline ({schedules.length})
                        </Button>
                        <Button
                            type="button"
                            variant={
                                activeTab === 'checklist' ? 'default' : 'ghost'
                            }
                            onClick={() => setActiveTab('checklist')}
                            className="rounded-xl"
                        >
                            <ListChecks className="mr-2 size-4" />
                            Preparation Checklist ({checklistStats.completed}/
                            {checklistStats.total})
                        </Button>
                    </div>

                    <div className="px-2 text-xs text-muted-foreground">
                        {activeTab === 'timeline'
                            ? 'Overlap guard enabled: overlapping times are automatically rejected.'
                            : `${checklistStats.percent}% preparation completed · ${checklistStats.high_priority_pending} high-priority remaining`}
                    </div>
                </div>

                {activeTab === 'timeline' ? (
                    <div className="space-y-3">
                        {schedules.length === 0 ? (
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
                        ) : (
                            schedules.map((item, idx) => (
                                <Card
                                    key={item.id}
                                    className="relative gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                                >
                                    <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:px-5">
                                        <div className="flex items-start gap-4">
                                            <div className="flex w-22 shrink-0 flex-col items-center justify-center rounded-xl border border-amber-200/80 bg-amber-50/80 px-3 py-2 text-center text-amber-800 dark:border-amber-500/25 dark:bg-amber-950/40 dark:text-amber-300">
                                                <Clock className="mb-1 size-4" />
                                                <span className="font-mono text-xs font-bold tabular-nums sm:text-sm">
                                                    {item.start_time.substring(
                                                        0,
                                                        5,
                                                    )}
                                                </span>
                                                {item.end_time && (
                                                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                                                        -{' '}
                                                        {item.end_time.substring(
                                                            0,
                                                            5,
                                                        )}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-xs font-semibold text-muted-foreground">
                                                        #{idx + 1}
                                                    </span>
                                                    <h3 className="text-base font-bold text-foreground">
                                                        {item.title}
                                                    </h3>
                                                </div>
                                                {item.description && (
                                                    <p className="text-sm leading-relaxed text-muted-foreground">
                                                        {item.description}
                                                    </p>
                                                )}
                                                {item.location && (
                                                    <div className="flex items-center gap-1.5 pt-0.5 text-xs text-muted-foreground sm:text-sm">
                                                        <MapPin className="size-3.5 text-rose-500" />
                                                        <span>
                                                            {item.location}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="rounded-xl"
                                                onClick={() =>
                                                    openEditDialog(item)
                                                }
                                            >
                                                <Pencil className="mr-1.5 size-3.5" />
                                                Edit
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="size-8 rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                onClick={() =>
                                                    setDeletingSchedule(item)
                                                }
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {/* Checklist Progress Card */}
                        <Card className="gap-0 rounded-2xl border-border/80 py-0 shadow-xs">
                            <CardContent className="space-y-2.5 p-4 sm:p-5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <h3 className="text-sm font-bold text-foreground sm:text-base">
                                            Wedding Preparation Progress ·
                                            វឌ្ឍនភាពការរៀបចំ
                                        </h3>
                                        <p className="text-xs text-muted-foreground">
                                            {checklistStats.completed} of{' '}
                                            {checklistStats.total} tasks
                                            completed ({checklistStats.pending}{' '}
                                            pending)
                                        </p>
                                    </div>
                                    <span className="font-mono text-xl font-extrabold text-emerald-600 tabular-nums dark:text-emerald-400">
                                        {checklistStats.percent}%
                                    </span>
                                </div>
                                <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                                    <div
                                        className="h-full rounded-full bg-emerald-600 transition-all"
                                        style={{
                                            width: `${checklistStats.percent}%`,
                                        }}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {checklists.length === 0 ? (
                            <EmptyState
                                icon={ListChecks}
                                title="No checklist tasks added yet"
                                description="Track fittings, menus, Bai Sey offerings, and seating confirmations here."
                                action={
                                    <Button
                                        size="sm"
                                        onClick={openAddTaskDialog}
                                    >
                                        <Plus className="mr-1.5 size-4" />
                                        Add Checklist Task
                                    </Button>
                                }
                            />
                        ) : (
                            <div className="space-y-2.5">
                                {checklists.map((task) => (
                                    <Card
                                        key={task.id}
                                        className={`gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs transition-colors ${
                                            task.is_completed
                                                ? 'bg-muted/30 opacity-80'
                                                : 'hover:bg-muted/20'
                                        }`}
                                    >
                                        <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:px-5">
                                            <div className="flex items-start gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleToggleTask(task)
                                                    }
                                                    className="mt-0.5 shrink-0 text-emerald-600 transition-transform hover:scale-110 dark:text-emerald-400"
                                                    aria-label={
                                                        task.is_completed
                                                            ? 'Mark task incomplete'
                                                            : 'Mark task complete'
                                                    }
                                                >
                                                    {task.is_completed ? (
                                                        <CheckCircle2 className="size-6 fill-emerald-500/15" />
                                                    ) : (
                                                        <Circle className="size-6 text-muted-foreground" />
                                                    )}
                                                </button>

                                                <div className="space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h4
                                                            className={`text-sm font-bold sm:text-base ${
                                                                task.is_completed
                                                                    ? 'text-muted-foreground line-through'
                                                                    : 'text-foreground'
                                                            }`}
                                                        >
                                                            {task.title}
                                                        </h4>
                                                        <Badge
                                                            variant="outline"
                                                            className={`rounded-full text-xs capitalize ${priorityStyle(task.priority)}`}
                                                        >
                                                            {task.priority}
                                                        </Badge>
                                                        <Badge
                                                            variant="secondary"
                                                            className="rounded-full text-xs"
                                                        >
                                                            {task.category}
                                                        </Badge>
                                                    </div>

                                                    {task.notes && (
                                                        <p className="text-xs text-muted-foreground sm:text-sm">
                                                            {task.notes}
                                                        </p>
                                                    )}

                                                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                                        {task.due_date && (
                                                            <span className="font-mono">
                                                                Due:{' '}
                                                                {task.due_date}
                                                            </span>
                                                        )}
                                                        {task.assigned_to && (
                                                            <span className="flex items-center gap-1">
                                                                <UserRound className="size-3.5" />
                                                                {
                                                                    task.assigned_to
                                                                }
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex shrink-0 items-center gap-1 self-end sm:self-center">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 rounded-lg"
                                                    onClick={() =>
                                                        openEditTaskDialog(task)
                                                    }
                                                >
                                                    <Pencil className="size-3.5" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                    onClick={() =>
                                                        setDeletingTask(task)
                                                    }
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Add / Edit Schedule Dialog */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editingSchedule
                                ? 'Edit Schedule Activity'
                                : 'Add Schedule Activity'}
                        </DialogTitle>
                        <DialogDescription>
                            Enter timing, description and ceremony location.
                            Overlapping time slots are automatically prevented.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleFormSubmit} className="space-y-4">
                        {(errors.start_time || errors.end_time) && (
                            <div className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs font-medium text-destructive">
                                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                                <div>
                                    {errors.start_time || errors.end_time}
                                </div>
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="title">
                                Activity Title (ចំណងជើងកម្មវិធី){' '}
                                <span className="text-rose-500">*</span>
                            </Label>
                            <Input
                                id="title"
                                value={data.title}
                                onChange={(e) =>
                                    setData('title', e.target.value)
                                }
                                placeholder="e.g. ពិធីហែកូនកំឡោះ (Groom's Procession)"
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
                                <Label htmlFor="start_time">
                                    Start Time (ម៉ោងចាប់ផ្តើម){' '}
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                    id="start_time"
                                    type="time"
                                    value={data.start_time}
                                    onChange={(e) =>
                                        setData('start_time', e.target.value)
                                    }
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="end_time">
                                    End Time (ម៉ោងបញ្ចប់)
                                </Label>
                                <Input
                                    id="end_time"
                                    type="time"
                                    value={data.end_time}
                                    onChange={(e) =>
                                        setData('end_time', e.target.value)
                                    }
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="location">
                                Ceremony Location / Stage
                            </Label>
                            <Input
                                id="location"
                                value={data.location}
                                onChange={(e) =>
                                    setData('location', e.target.value)
                                }
                                placeholder="e.g. Main Hall A or Stage Front"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">
                                Details / Traditional Meaning
                            </Label>
                            <textarea
                                id="description"
                                rows={3}
                                value={data.description}
                                onChange={(e) =>
                                    setData('description', e.target.value)
                                }
                                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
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
                                {editingSchedule
                                    ? 'Update Activity'
                                    : 'Save Activity'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Schedule Confirmation */}
            <Dialog
                open={!!deletingSchedule}
                onOpenChange={() => setDeletingSchedule(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Schedule Item</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to remove{' '}
                            <strong>{deletingSchedule?.title}</strong>?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeletingSchedule(null)}
                        >
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDelete}>
                            Confirm Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Add / Edit Checklist Task Dialog */}
            <Dialog open={isTaskOpen} onOpenChange={setIsTaskOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editingTask
                                ? 'Edit Checklist Task'
                                : 'Add Preparation Checklist Task'}
                        </DialogTitle>
                        <DialogDescription>
                            Assign priority, category, responsible person, and
                            target due date.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleTaskSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="task_title">
                                Task Title{' '}
                                <span className="text-rose-500">*</span>
                            </Label>
                            <Input
                                id="task_title"
                                value={taskForm.data.title}
                                onChange={(e) =>
                                    taskForm.setData('title', e.target.value)
                                }
                                placeholder="e.g. Confirm bridal makeup schedule"
                                required
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label>Category</Label>
                                <Select
                                    value={taskForm.data.category}
                                    onValueChange={(val) =>
                                        taskForm.setData('category', val)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {checklistCategories.map((c) => (
                                            <SelectItem key={c} value={c}>
                                                {c}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Priority</Label>
                                <Select
                                    value={taskForm.data.priority}
                                    onValueChange={(
                                        val: 'low' | 'medium' | 'high',
                                    ) => taskForm.setData('priority', val)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="high">
                                            High Priority
                                        </SelectItem>
                                        <SelectItem value="medium">
                                            Medium Priority
                                        </SelectItem>
                                        <SelectItem value="low">
                                            Low Priority
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="task_due">Due Date</Label>
                                <Input
                                    id="task_due"
                                    type="date"
                                    value={taskForm.data.due_date}
                                    onChange={(e) =>
                                        taskForm.setData(
                                            'due_date',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="task_assignee">
                                    Assigned To
                                </Label>
                                <Input
                                    id="task_assignee"
                                    value={taskForm.data.assigned_to}
                                    onChange={(e) =>
                                        taskForm.setData(
                                            'assigned_to',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="e.g. Sok Dara"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="task_notes">Notes</Label>
                            <Input
                                id="task_notes"
                                value={taskForm.data.notes}
                                onChange={(e) =>
                                    taskForm.setData('notes', e.target.value)
                                }
                                placeholder="Additional instructions or vendor details"
                            />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsTaskOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={taskForm.processing}
                            >
                                {editingTask ? 'Update Task' : 'Add Task'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Checklist Task Confirmation */}
            <Dialog
                open={!!deletingTask}
                onOpenChange={() => setDeletingTask(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Remove Checklist Task</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete{' '}
                            <strong>{deletingTask?.title}</strong>?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeletingTask(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDeleteTask}
                        >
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
            title: 'Schedules & Checklist',
            href: '/schedules',
        },
    ],
};
