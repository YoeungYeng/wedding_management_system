import { Head, router, useForm } from '@inertiajs/react';
import {
    Check,
    CheckCircle2,
    Lock,
    Pencil,
    Plus,
    Save,
    Shield,
    ShieldCheck,
    Trash2,
    UserCheck,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
import type { Permission, Role, RoleUser } from '@/types';

interface RolesIndexProps {
    roles: Role[];
    permissionsByModule: Record<string, Permission[]>;
    users: RoleUser[];
}

export default function RolesIndex({ roles, permissionsByModule, users }: RolesIndexProps) {
    const [activeTab, setActiveTab] = useState<'matrix' | 'users'>('matrix');
    const [selectedRoleId, setSelectedRoleId] = useState<number>(
        roles.find((r) => r.name !== 'admin')?.id || roles[0]?.id || 1
    );

    const selectedRole = roles.find((r) => r.id === selectedRoleId) || roles[0];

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
    const { data: newRoleData, setData: setNewRoleData, post: postNewRole, processing: isCreating, reset: resetNewRole, errors: newRoleErrors } = useForm({
        name: '',
        label: '',
        description: '',
        permission_ids: [] as number[],
    });

    const handlePermissionToggle = (roleId: number, permissionId: number) => {
        if (selectedRole?.name === 'admin') return; // Admin always has all permissions

        setRolePermissions((prev) => {
            const current = prev[roleId] || [];
            const updated = current.includes(permissionId)
                ? current.filter((id) => id !== permissionId)
                : [...current, permissionId];
            return { ...prev, [roleId]: updated };
        });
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

    return (
        <>
            <Head title="Dynamic Roles & Permissions" />

            <div className="flex flex-col gap-6 p-4 md:p-6 max-w-6xl mx-auto">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="size-6 text-primary" />
                            <h1 className="text-2xl font-bold tracking-tight">
                                Dynamic Roles &amp; Permissions
                            </h1>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Configure system roles, fine-tune dynamic permission matrices, and assign staff access.
                        </p>
                    </div>

                    <Button onClick={() => setIsAddRoleOpen(true)}>
                        <Plus className="mr-1.5 size-4" />
                        Create Custom Role
                    </Button>
                </div>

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
                    <div className="grid gap-6 lg:grid-cols-4">
                        {/* Role selector side list */}
                        <div className="space-y-3 lg:col-span-1">
                            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Select Role to Configure
                            </div>
                            <div className="flex flex-col gap-1.5">
                                {roles.map((r) => {
                                    const isSelected = selectedRoleId === r.id;
                                    return (
                                        <button
                                            key={r.id}
                                            type="button"
                                            onClick={() => setSelectedRoleId(r.id)}
                                            className={`flex items-start justify-between rounded-xl p-3 text-left transition ${
                                                isSelected
                                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                                    : 'bg-card hover:bg-muted/60 border'
                                            }`}
                                        >
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-1.5 font-semibold text-sm">
                                                    {r.is_system && <Lock className="size-3 shrink-0" />}
                                                    <span>{r.label}</span>
                                                </div>
                                                <p
                                                    className={`line-clamp-2 text-xs ${
                                                        isSelected
                                                            ? 'text-primary-foreground/80'
                                                            : 'text-muted-foreground'
                                                    }`}
                                                >
                                                    {r.description || 'Custom role'}
                                                </p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Permission Checklist Matrix */}
                        <Card className="lg:col-span-3">
                            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <CardTitle className="text-lg">
                                            Permissions for: {selectedRole?.label}
                                        </CardTitle>
                                        {selectedRole?.is_system && (
                                            <Badge variant="secondary" className="text-[10px]">
                                                System Role
                                            </Badge>
                                        )}
                                    </div>
                                    <CardDescription>
                                        {selectedRole?.name === 'admin'
                                            ? 'Administrator inherently possesses all permissions.'
                                            : 'Check or uncheck permissions to grant or revoke dynamic access.'}
                                    </CardDescription>
                                </div>

                                {selectedRole?.name !== 'admin' && (
                                    <div className="flex items-center gap-2">
                                        {!selectedRole?.is_system && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="text-destructive hover:text-destructive"
                                                onClick={() => setDeletingRole(selectedRole)}
                                            >
                                                <Trash2 className="mr-1.5 size-3.5" />
                                                Delete Role
                                            </Button>
                                        )}
                                        <Button
                                            size="sm"
                                            disabled={isSavingMatrix}
                                            onClick={() => handleSaveMatrix(selectedRole.id)}
                                            className="gap-1.5"
                                        >
                                            <Save className="size-3.5" />
                                            {isSavingMatrix ? 'Saving...' : 'Save Permissions'}
                                        </Button>
                                    </div>
                                )}
                            </CardHeader>

                            <CardContent className="space-y-6 pt-0">
                                {Object.entries(permissionsByModule).map(([moduleName, perms]) => (
                                    <div key={moduleName} className="rounded-xl border p-4 space-y-3 bg-muted/20">
                                        <div className="text-xs font-bold uppercase tracking-wider text-primary">
                                            {moduleName} Module
                                        </div>
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            {perms.map((p) => {
                                                const isChecked =
                                                    selectedRole?.name === 'admin' ||
                                                    (rolePermissions[selectedRole.id] || []).includes(p.id);

                                                return (
                                                    <label
                                                        key={p.id}
                                                        className={`flex items-start gap-3 rounded-lg border p-3 transition cursor-pointer ${
                                                            isChecked
                                                                ? 'border-primary/40 bg-card shadow-2xs'
                                                                : 'border-border/60 bg-muted/40 opacity-70'
                                                        }`}
                                                    >
                                                        <Checkbox
                                                            checked={isChecked}
                                                            disabled={selectedRole?.name === 'admin'}
                                                            onCheckedChange={() =>
                                                                handlePermissionToggle(selectedRole.id, p.id)
                                                            }
                                                            className="mt-0.5"
                                                        />
                                                        <div className="space-y-0.5">
                                                            <div className="text-sm font-medium leading-none">
                                                                {p.label}
                                                            </div>
                                                            <div className="font-mono text-[11px] text-muted-foreground">
                                                                {p.name}
                                                            </div>
                                                        </div>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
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
                                        <th className="px-4 py-3 font-medium">User Name</th>
                                        <th className="px-4 py-3 font-medium">Email</th>
                                        <th className="px-4 py-3 font-medium">Assigned Role</th>
                                        <th className="px-4 py-3 font-medium text-right">Switch Role</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {users.map((u) => (
                                        <tr key={u.id} className="hover:bg-muted/30">
                                            <td className="px-4 py-3.5 font-medium">{u.name}</td>
                                            <td className="px-4 py-3.5 text-muted-foreground">{u.email}</td>
                                            <td className="px-4 py-3.5">
                                                <Badge variant="outline" className="font-medium">
                                                    {u.role_label}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3.5 text-right">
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

