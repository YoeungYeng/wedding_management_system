          import { Head, router, useForm } from '@inertiajs/react';
import {
    BarChart3,
    Calendar,
    Check,
    CheckCircle2,
    Gift,
    Heart,
    ImageIcon,
    Lock,
    MailCheck,
    Pencil,
    Plus,
    Receipt,
    RotateCcw,
    Save,
    Shield,
    ShieldAlert,
    ShieldCheck,
    Trash2,
    UserCheck,
    Users,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { PageHeader } from '@/components/wedding';
import type { Permission, Role, RoleUser } from '@/types';

interface RolesIndexProps {
    roles: Role[];
    permissionsByModule: Record<string, Permission[]>;
    users: RoleUser[];
}

interface ModuleConfig {
    categoryLabel: string;
    scopeLabel: string;
    description: string;
    icon: React.ElementType;
}

const MODULE_ORDER = [
    'Wedding',
    'Guests',
    'RSVP',
    'Gifts',
    'Expenses',
    'Schedule',
    'Gallery',
    'Reports',
    'System',
];

const MODULE_CONFIG: Record<string, ModuleConfig> = {
    Wedding: {
        categoryLabel: 'ព័ត៌មានមង្គលការ (Wedding Profile & Event Details)',
        scopeLabel: 'ព័ត៌មាន និងប្រវត្តិរូបអាពាហ៍ពិពាហ៍ Operations',
        description: 'Wedding Profile & Details Operations',
        icon: Heart,
    },
    Guests: {
        categoryLabel: 'ភ្ញៀវកិត្តិយស & ការទទួលបដិសណ្ឋារកិច្ច (Guest Management & Check-in)',
        scopeLabel: 'គ្រប់គ្រងបញ្ជីភ្ញៀវ និងការទទួលបដិសណ្ឋារកិច្ច Operations',
        description: 'Guest List & Table Check-in Operations',
        icon: Users,
    },
    RSVP: {
        categoryLabel: 'ការឆ្លើយតប RSVP & ពាក្យជូនពរ (RSVP Responses & Guest Wishes)',
        scopeLabel: 'ការឆ្លើយតបចូលរួម និងពាក្យជូនពរ Operations',
        description: 'RSVP Responses & Wishes Operations',
        icon: MailCheck,
    },
    Gifts: {
        categoryLabel: 'ចំណងដៃអាពាហ៍ពិពាហ៍ (Monetary Gifts Ledger)',
        scopeLabel: 'កត់ត្រាចំណងដៃ និងស្រោមសំបុត្រ Operations',
        description: 'Monetary Gifts Ledger Operations',
        icon: Gift,
    },
    Expenses: {
        categoryLabel: 'ចំណាយក្នុងពិធី & ថវិកា (Wedding Expenses & Budget)',
        scopeLabel: 'កត់ត្រា និងទូទាត់ការចំណាយ Operations',
        description: 'Budget & Expense Tracking Operations',
        icon: Receipt,
    },
    Schedule: {
        categoryLabel: 'កាលវិភាគ & កម្មវិធីពិធី (Timeline & Schedule)',
        scopeLabel: 'កម្មវិធីពិធី និងរបៀបវារៈ Operations',
        description: 'Program Timeline & Agenda Operations',
        icon: Calendar,
    },
    Gallery: {
        categoryLabel: 'កម្រងរូបភាព & អាល់ប៊ុម (Photo Gallery & Media)',
        scopeLabel: 'រូបថត និងអាល់ប៊ុមអាពាហ៍ពិពាហ៍ Operations',
        description: 'Photo Gallery & Media Operations',
        icon: ImageIcon,
    },
    Reports: {
        categoryLabel: 'របាយការណ៍ & សង្ខេបហិរញ្ញវត្ថុ (Reports & Financial Analytics)',
        scopeLabel: 'តារាងតុល្យការ និងរបាយការណ៍សរុប Operations',
        description: 'Financial Reports & Balance Sheet Operations',
        icon: BarChart3,
    },
    System: {
        categoryLabel: 'ការកំណត់ & សិទ្ធិប្រព័ន្ធ (System & Access Control)',
        scopeLabel: 'គ្រប់គ្រងតួនាទី និងសិទ្ធិបុគ្គលិក Operations',
        description: 'Roles & System Configuration Operations',
        icon: ShieldCheck,
    },
};

interface ToggleCircleProps {
    checked: boolean;
    disabled?: boolean;
    title?: string;
    onClick?: () => void;
}

function PermissionToggleCircle({ checked, disabled, title, onClick }: ToggleCircleProps) {
    if (disabled) {
        return (
            <div
                title={title}
                className="mx-auto size-7 rounded-full bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center shadow-xs cursor-default"
            >
                <Check className="size-4 stroke-[3]" />
            </div>
        );
    }

    return (
        <button
            type="button"
            title={title}
            onClick={onClick}
            aria-checked={checked}
            role="checkbox"
            className={`mx-auto size-7 rounded-full flex items-center justify-center transition-all duration-150 active:scale-90 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer ${
                checked
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                    : 'border-2 border-slate-300 dark:border-slate-600 bg-background hover:border-indigo-500 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/30'
            }`}
        >
            {checked && <Check className="size-4 stroke-[3]" />}
        </button>
    );
}

export default function RolesIndex({ roles, permissionsByModule, users }: RolesIndexProps) {
    const [activeTab, setActiveTab] = useState<'matrix' | 'users'>('matrix');
    const [selectedRoleId, setSelectedRoleId] = useState<number>(
        roles.find((r) => r.name !== 'admin')?.id || roles[0]?.id || 1
    );

    const selectedRole = roles.find((r) => r.id === selectedRoleId) || roles[0];
    const isAdmin = selectedRole?.name === 'admin';

    // Local state for role's checked permission IDs
    const [rolePermissions, setRolePermissions] = useState<Record<number, number[]>>(() => {
        const initial: Record<number, number[]> = {};
        roles.forEach((r) => {
            initial[r.id] = r.permissions.map((p) => p.id);
        });
        return initial;
    });

    const [isSavingMatrix, setIsSavingMatrix] = useState(false);
    const [isAddRoleOpen, setIsAddRoleOpen] = useState(false);
    const [deletingRole, setDeletingRole] = useState<Role | null>(null);

    // Form for creating a new role
    const {
        data: newRoleData,
        setData: setNewRoleData,
        post: postNewRole,
        processing: isCreating,
        reset: resetNewRole,
        errors: newRoleErrors,
    } = useForm({
        name: '',
        label: '',
        description: '',
        permission_ids: [] as number[],
    });

    // Check if the current selected role has unsaved modifications
    const hasChanges = useMemo(() => {
        if (!selectedRole || isAdmin) return false;
        const savedIds = new Set(selectedRole.permissions.map((p) => p.id));
        const currentIds = new Set(rolePermissions[selectedRole.id] || []);
        if (savedIds.size !== currentIds.size) return true;
        for (const id of savedIds) {
            if (!currentIds.has(id)) return true;
        }
        return false;
    }, [selectedRole, rolePermissions, isAdmin]);

    const handlePermissionToggle = (roleId: number, permissionId: number) => {
        if (isAdmin) return; // Admin bypass

        setRolePermissions((prev) => {
            const current = prev[roleId] || [];
            const updated = current.includes(permissionId)
                ? current.filter((id) => id !== permissionId)
                : [...current, permissionId];
            return { ...prev, [roleId]: updated };
        });
    };

    const handleSelectAll = () => {
        if (!selectedRole || isAdmin) return;
        const allIds = Object.values(permissionsByModule).flatMap((perms) => perms.map((p) => p.id));
        setRolePermissions((prev) => ({
            ...prev,
            [selectedRole.id]: allIds,
        }));
    };

    const handleDeselectAll = () => {
        if (!selectedRole || isAdmin) return;
        setRolePermissions((prev) => ({
            ...prev,
            [selectedRole.id]: [],
        }));
    };

    const handleResetChanges = () => {
        if (!selectedRole) return;
        setRolePermissions((prev) => ({
            ...prev,
            [selectedRole.id]: selectedRole.permissions.map((p) => p.id),
        }));
        toast.info('Changes reset to last saved state.');
    };

    const handleSaveMatrix = (roleId: number) => {
        setIsSavingMatrix(true);
        router.put(
            `/roles/${roleId}/permissions`,
            { permission_ids: rolePermissions[roleId] || [] },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsSavingMatrix(false);
                    toast.success('Role permissions updated successfully!');
                },
                onError: () => setIsSavingMatrix(false),
            }
        );
    };

    const handleCreateRole = (e: React.FormEvent) => {
        e.preventDefault();
        postNewRole('/roles', {
            onSuccess: () => {
                setIsAddRoleOpen(false);
                resetNewRole();
                toast.success('Custom role created!');
            },
        });
    };

    const handleUserRoleChange = (userId: number, roleId: string) => {
        router.patch(
            `/users/${userId}/role`,
            { role_id: Number(roleId) },
            {
                preserveScroll: true,
                onSuccess: () => toast.success('Staff role updated!'),
            }
        );
    };

    const handleDeleteRole = () => {
        if (!deletingRole) return;
        router.delete(`/roles/${deletingRole.id}`, {
            onSuccess: () => {
                setDeletingRole(null);
                toast.success('Role deleted.');
            },
        });
    };

    // Sort module entries by predefined order
    const sortedModuleEntries = useMemo(() => {
        return Object.entries(permissionsByModule).sort(([a], [b]) => {
            const indexA = MODULE_ORDER.indexOf(a);
            const indexB = MODULE_ORDER.indexOf(b);
            if (indexA === -1 && indexB === -1) return a.localeCompare(b);
            if (indexA === -1) return 1;
            if (indexB === -1) return -1;
            return indexA - indexB;
        });
    }, [permissionsByModule]);

    const currentRolePermIds = rolePermissions[selectedRole?.id] || [];

    return (
        <>
            <Head title="Dynamic Roles & Permissions" />

            <div className="flex flex-col gap-6 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
                <PageHeader
                    title="Dynamic Roles & Permissions"
                    subtitle="Configure system roles, fine-tune dynamic permission matrices, and assign staff access."
                    icon={ShieldCheck}
                    action={
                        <Button onClick={() => setIsAddRoleOpen(true)}>
                            <Plus className="mr-1.5 size-4" />
                            Create Custom Role
                        </Button>
                    }
                />

                {/* Tabs */}
                <div className="flex border-b border-border">
                    <button
                        type="button"
                        onClick={() => setActiveTab('matrix')}
                        className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                            activeTab === 'matrix'
                                ? 'border-primary text-primary'
                                : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <Shield className="size-4" />
                        <span>Permission Matrix</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('users')}
                        className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                            activeTab === 'users'
                                ? 'border-primary text-primary'
                                : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <Users className="size-4" />
                        <span>Staff Role Assignment ({users.length})</span>
                    </button>
                </div>

                {/* TAB 1: PERMISSION MATRIX */}
                {activeTab === 'matrix' && (
                    <div className="grid gap-6 lg:grid-cols-12 items-start">
                        {/* Role selector side list */}
                        <div className="lg:col-span-4 xl:col-span-3 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    Select Role to Configure
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {roles.length} roles
                                </span>
                            </div>

                            <div className="flex flex-col gap-2">
                                {roles.map((r) => {
                                    const isSelected = selectedRoleId === r.id;
                                    const rPermsCount =
                                        r.name === 'admin'
                                            ? Object.values(permissionsByModule).flatMap((p) => p).length
                                            : (rolePermissions[r.id] || []).length;
                                    const isRoleDirty =
                                        r.name !== 'admin' &&
                                        (r.permissions.length !== (rolePermissions[r.id] || []).length ||
                                            r.permissions.some(
                                                (p) => !(rolePermissions[r.id] || []).includes(p.id)
                                            ));

                                    return (
                                        <button
                                            key={r.id}
                                            type="button"
                                            onClick={() => setSelectedRoleId(r.id)}
                                            className={`flex items-start justify-between rounded-xl p-3.5 text-left transition-all border ${
                                                isSelected
                                                    ? 'bg-slate-900 text-white dark:bg-slate-800 dark:text-white border-slate-900 shadow-sm'
                                                    : 'bg-card hover:bg-muted/60 border-border text-foreground'
                                            }`}
                                        >
                                            <div className="space-y-1 pr-2 min-w-0">
                                                <div className="flex items-center gap-1.5 font-semibold text-sm truncate">
                                                    {r.is_system && (
                                                        <Lock className="size-3 shrink-0 opacity-70" />
                                                    )}
                                                    <span className="truncate">{r.label}</span>
                                                </div>
                                                <p
                                                    className={`line-clamp-2 text-xs leading-relaxed ${
                                                        isSelected
                                                            ? 'text-slate-300'
                                                            : 'text-muted-foreground'
                                                    }`}
                                                >
                                                    {r.description || 'Custom defined role'}
                                                </p>
                                                <div className="pt-1 flex items-center gap-2">
                                                    <span
                                                        className={`text-xs font-mono font-medium ${
                                                            isSelected
                                                                ? 'text-slate-300'
                                                                : 'text-muted-foreground'
                                                        }`}
                                                    >
                                                        {rPermsCount} permissions
                                                    </span>
                                                    {isRoleDirty && (
                                                        <span
                                                            className="inline-block size-2 rounded-full bg-amber-400 animate-pulse"
                                                            title="Unsaved changes"
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Permission Table Matrix (Chatbot Enterprise Style) */}
                        <div className="lg:col-span-8 xl:col-span-9 space-y-4">
                            {/* Top Status Banner */}
                            {isAdmin ? (
                                <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-4 py-3 text-sm text-amber-900 dark:text-amber-200 flex items-center gap-2.5">
                                    <span className="text-base shrink-0">⚡</span>
                                    <span className="font-semibold">
                                        Super Admin មានសិទ្ធិប្រតិបត្តិការពេញលេញ 100% លើគ្រប់មុខងារទាំងអស់ក្នុងប្រព័ន្ធ (Full System Bypass Protected)
                                    </span>
                                </div>
                            ) : (
                                <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/25 px-4 py-3 text-sm text-indigo-950 dark:text-indigo-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                    <div className="flex items-center gap-2.5">
                                        <ShieldCheck className="size-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                                        <span className="font-medium">
                                            កំណត់សិទ្ធិប្រតិបត្តិការសម្រាប់៖{' '}
                                            <strong className="font-bold text-foreground">
                                                {selectedRole?.label}
                                            </strong>{' '}
                                            — ចុចលើរង្វង់ដើម្បីបើក ឬបិទសិទ្ធិ
                                        </span>
                                    </div>
                                    {hasChanges && (
                                        <Badge
                                            variant="secondary"
                                            className="bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 text-xs shrink-0 self-start sm:self-auto animate-pulse"
                                        >
                                            មានការកែប្រែមិនទាន់រក្សាទុក (Unsaved changes)
                                        </Badge>
                                    )}
                                </div>
                            )}

                            {/* Main Card with Enterprise Table */}
                            <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
                                {/* Card Header with Role Actions */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 border-b border-border bg-card">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2.5 flex-wrap">
                                            <h2 className="text-lg font-bold text-foreground">
                                                Permissions for: {selectedRole?.label}
                                            </h2>
                                            {selectedRole?.is_system ? (
                                                <Badge variant="secondary" className="text-xs">
                                                    System Role
                                                </Badge>
                                            ) : (
                                                <Badge
                                                    variant="outline"
                                                    className="text-xs border-indigo-300 text-indigo-600"
                                                >
                                                    Custom Role
                                                </Badge>
                                            )}
                                            {typeof selectedRole?.users_count === 'number' && (
                                                <Badge
                                                    variant="outline"
                                                    className="text-xs text-muted-foreground"
                                                >
                                                    <Users className="mr-1 size-3" />
                                                    {selectedRole.users_count}{' '}
                                                    {selectedRole.users_count === 1 ? 'user' : 'users'}
                                                </Badge>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            {isAdmin
                                                ? 'Administrator inherently possesses 100% full system bypass access.'
                                                : 'Click any circular button below to toggle specific action permissions.'}
                                        </p>
                                    </div>

                                    {!isAdmin && (
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={handleSelectAll}
                                                className="text-xs h-8 text-muted-foreground hover:text-foreground"
                                            >
                                                Select All
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={handleDeselectAll}
                                                className="text-xs h-8 text-muted-foreground hover:text-foreground"
                                            >
                                                Clear All
                                            </Button>
                                            {hasChanges && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={handleResetChanges}
                                                    className="text-xs h-8 gap-1"
                                                >
                                                    <RotateCcw className="size-3" />
                                                    Reset
                                                </Button>
                                            )}
                                            {!selectedRole?.is_system && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="text-xs h-8 text-destructive hover:text-destructive"
                                                    onClick={() => setDeletingRole(selectedRole)}
                                                >
                                                    <Trash2 className="mr-1 size-3" />
                                                    Delete
                                                </Button>
                                            )}
                                            <Button
                                                size="sm"
                                                disabled={isSavingMatrix}
                                                onClick={() => handleSaveMatrix(selectedRole.id)}
                                                className={`text-xs h-8 gap-1.5 ${
                                                    hasChanges
                                                        ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                                                        : ''
                                                }`}
                                            >
                                                <Save className="size-3.5" />
                                                {isSavingMatrix ? 'Saving...' : 'Save Permissions'}
                                            </Button>
                                        </div>
                                    )}
                                </div>

                                {/* Enterprise Table Layout (Chatbot Style) */}
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm border-collapse min-w-[580px]">
                                        <thead className="bg-slate-50/80 dark:bg-muted/40 border-b border-border text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">
                                            <tr>
                                                <th className="py-3 px-5 text-left">
                                                    FEATURE SCOPE
                                                </th>
                                                <th className="py-3 px-4 text-center w-28 sm:w-36">
                                                    មើល (VIEW)
                                                </th>
                                                <th className="py-3 px-4 text-center w-28 sm:w-36">
                                                    បង្កើត (CREATE)
                                                </th>
                                                <th className="py-3 px-4 text-center w-28 sm:w-36">
                                                    កែប្រែ (MODIFY)
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {sortedModuleEntries.map(([moduleName, perms]) => {
                                                const config = MODULE_CONFIG[moduleName] || {
                                                    categoryLabel: `${moduleName} Module`,
                                                    scopeLabel: `${moduleName} Operations`,
                                                    description: `${moduleName} operations and permissions`,
                                                    icon: Shield,
                                                };
                                                const IconComponent = config.icon;

                                                const viewPerm = perms.find(
                                                    (p) =>
                                                        p.name.endsWith('.view') ||
                                                        p.name.includes('.view')
                                                );
                                                const createPerm = perms.find(
                                                    (p) =>
                                                        p.name.endsWith('.create') ||
                                                        p.name.includes('.create')
                                                );
                                                const managePerm = perms.find(
                                                    (p) =>
                                                        p.name.endsWith('.manage') ||
                                                        p.name.includes('.manage')
                                                );

                                                const otherPerms = perms.filter(
                                                    (p) =>
                                                        p.id !== viewPerm?.id &&
                                                        p.id !== createPerm?.id &&
                                                        p.id !== managePerm?.id
                                                );

                                                return (
                                                    <React.Fragment key={moduleName}>
                                                        {/* Category Header Row */}
                                                        <tr className="bg-slate-100/60 dark:bg-slate-900/60 border-y border-border/80">
                                                            <td
                                                                colSpan={4}
                                                                className="py-2.5 px-5"
                                                            >
                                                                <div className="flex items-center gap-2 font-bold text-sm text-foreground">
                                                                    <IconComponent className="size-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                                                                    <span>{config.categoryLabel}</span>
                                                                </div>
                                                            </td>
                                                        </tr>

                                                        {/* Primary Feature Scope Row */}
                                                        <tr className="hover:bg-muted/30 transition-colors border-b border-border/40">
                                                            <td className="py-3.5 px-5">
                                                                <div className="space-y-0.5">
                                                                    <div className="font-medium text-sm text-foreground">
                                                                        {config.scopeLabel}
                                                                    </div>
                                                                    <div className="text-xs text-muted-foreground">
                                                                        {config.description}
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="py-3.5 px-4 text-center">
                                                                {viewPerm ? (
                                                                    <PermissionToggleCircle
                                                                        checked={
                                                                            isAdmin ||
                                                                            currentRolePermIds.includes(
                                                                                viewPerm.id
                                                                            )
                                                                        }
                                                                        disabled={isAdmin}
                                                                        title={
                                                                            isAdmin
                                                                                ? 'Super Admin Bypass Protected'
                                                                                : `${viewPerm.label} (${viewPerm.name})`
                                                                        }
                                                                        onClick={() =>
                                                                            handlePermissionToggle(
                                                                                selectedRole.id,
                                                                                viewPerm.id
                                                                            )
                                                                        }
                                                                    />
                                                                ) : (
                                                                    <span className="text-muted-foreground/40 text-xs">
                                                                        —
                                                                    </span>
                                                                )}
                                                            </td>
                                                            <td className="py-3.5 px-4 text-center">
                                                                {createPerm ? (
                                                                    <PermissionToggleCircle
                                                                        checked={
                                                                            isAdmin ||
                                                                            currentRolePermIds.includes(
                                                                                createPerm.id
                                                                            )
                                                                        }
                                                                        disabled={isAdmin}
                                                                        title={
                                                                            isAdmin
                                                                                ? 'Super Admin Bypass Protected'
                                                                                : `${createPerm.label} (${createPerm.name})`
                                                                        }
                                                                        onClick={() =>
                                                                            handlePermissionToggle(
                                                                                selectedRole.id,
                                                                                createPerm.id
                                                                            )
                                                                        }
                                                                    />
                                                                ) : (
                                                                    <span className="text-muted-foreground/40 text-xs">
                                                                        —
                                                                    </span>
                                                                )}
                                                            </td>
                                                            <td className="py-3.5 px-4 text-center">
                                                                {managePerm ? (
                                                                    <PermissionToggleCircle
                                                                        checked={
                                                                            isAdmin ||
                                                                            currentRolePermIds.includes(
                                                                                managePerm.id
                                                                            )
                                                                        }
                                                                        disabled={isAdmin}
                                                                        title={
                                                                            isAdmin
                                                                                ? 'Super Admin Bypass Protected'
                                                                                : `${managePerm.label} (${managePerm.name})`
                                                                        }
                                                                        onClick={() =>
                                                                            handlePermissionToggle(
                                                                                selectedRole.id,
                                                                                managePerm.id
                                                                            )
                                                                        }
                                                                    />
                                                                ) : (
                                                                    <span className="text-muted-foreground/40 text-xs">
                                                                        —
                                                                    </span>
                                                                )}
                                                            </td>
                                                        </tr>

                                                        {/* Other permissions in module (if any) */}
                                                        {otherPerms.map((other) => (
                                                            <tr
                                                                key={other.id}
                                                                className="hover:bg-muted/30 transition-colors border-b border-border/40"
                                                            >
                                                                <td className="py-2.5 px-5 pl-10">
                                                                    <span className="text-xs font-medium text-foreground">
                                                                        {other.label}
                                                                    </span>
                                                                    <span className="ml-2 font-mono text-[10px] text-muted-foreground">
                                                                        ({other.name})
                                                                    </span>
                                                                </td>
                                                                <td
                                                                    colSpan={3}
                                                                    className="py-2.5 px-4 text-center"
                                                                >
                                                                    <PermissionToggleCircle
                                                                        checked={
                                                                            isAdmin ||
                                                                            currentRolePermIds.includes(
                                                                                other.id
                                                                            )
                                                                        }
                                                                        disabled={isAdmin}
                                                                        title={other.label}
                                                                        onClick={() =>
                                                                            handlePermissionToggle(
                                                                                selectedRole.id,
                                                                                other.id
                                                                            )
                                                                        }
                                                                    />
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </React.Fragment>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 2: STAFF ROLE ASSIGNMENT */}
                {activeTab === 'users' && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Staff Role Assignments</CardTitle>
                            <CardDescription>
                                Reassign user accounts to roles. Permissions take effect dynamically on the next visit.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-0 overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-muted/50 text-xs uppercase text-muted-foreground border-y">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">User Name</th>
                                        <th className="px-5 py-3 font-medium">Email</th>
                                        <th className="px-5 py-3 font-medium">Assigned Role</th>
                                        <th className="px-5 py-3 font-medium text-right">Switch Role</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {users.map((u) => (
                                        <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                                            <td className="px-5 py-3.5 font-medium">{u.name}</td>
                                            <td className="px-5 py-3.5 text-muted-foreground">{u.email}</td>
                                            <td className="px-5 py-3.5">
                                                <Badge variant="outline" className="font-medium">
                                                    {u.role_label}
                                                </Badge>
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                <div className="flex justify-end">
                                                    <Select
                                                        value={String(u.role_id || '')}
                                                        onValueChange={(val) => handleUserRoleChange(u.id, val)}
                                                    >
                                                        <SelectTrigger className="w-48 h-8 text-xs">
                                                            <SelectValue placeholder="Select Role" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {roles.map((r) => (
                                                                <SelectItem key={r.id} value={String(r.id)}>
                                                                    {r.label}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Create Custom Role Dialog */}
            <Dialog open={isAddRoleOpen} onOpenChange={setIsAddRoleOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Create Custom Role</DialogTitle>
                        <DialogDescription>
                            Define a new staff role and assign initial permissions.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleCreateRole} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="role_name">
                                Role Slug Identifier <span className="text-rose-500">*</span>
                            </Label>
                            <Input
                                id="role_name"
                                value={newRoleData.name}
                                onChange={(e) => setNewRoleData('name', e.target.value)}
                                placeholder="e.g. stage_manager"
                                required
                            />
                            {newRoleErrors.name && (
                                <p className="text-xs text-destructive">{newRoleErrors.name}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="role_label">
                                Display Label (ឈ្មោះតួនាទី) <span className="text-rose-500">*</span>
                            </Label>
                            <Input
                                id="role_label"
                                value={newRoleData.label}
                                onChange={(e) => setNewRoleData('label', e.target.value)}
                                placeholder="e.g. Stage Manager (អ្នករៀបចំឆាក)"
                                required
                            />
                            {newRoleErrors.label && (
                                <p className="text-xs text-destructive">{newRoleErrors.label}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="role_desc">Description</Label>
                            <Input
                                id="role_desc"
                                value={newRoleData.description}
                                onChange={(e) => setNewRoleData('description', e.target.value)}
                                placeholder="Responsibilities and scope of this role"
                            />
                        </div>

                        <DialogFooter className="pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsAddRoleOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isCreating}>
                                {isCreating ? 'Creating...' : 'Create Role'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog open={!!deletingRole} onOpenChange={() => setDeletingRole(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Custom Role</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete <strong>{deletingRole?.label}</strong>? Users assigned to this role will need to be reassigned.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeletingRole(null)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDeleteRole}>
                            Confirm Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

RolesIndex.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Roles & Permissions',
            href: '/roles',
        },
    ],
};
