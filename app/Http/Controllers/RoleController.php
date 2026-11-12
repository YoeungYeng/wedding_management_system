<?php

namespace App\Http\Controllers;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RoleController extends Controller
{
    /**
     * Display a listing of roles, permissions matrix, and user assignments.
     */
    public function index(): Response
    {
        $roles = Role::with('permissions')
            ->withCount('users')
            ->get();

        $permissions = Permission::all()
            ->groupBy('module');

        $users = User::with('roleRelation')
            ->orderBy('name')
            ->get()
            ->map(fn ($u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->role,
                'role_id' => $u->role_id,
                'role_label' => $u->roleRelation->label ?? $u->role,
            ]);

        return Inertia::render('roles/index', [
            'roles' => $roles,
            'permissionsByModule' => $permissions,
            'users' => $users,
        ]);
    }

    /**
     * Store a newly created role.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:50', 'unique:roles,name'],
            'label' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:500'],
            'permission_ids' => ['nullable', 'array'],
            'permission_ids.*' => ['exists:permissions,id'],
        ]);

        $role = Role::create([
            'name' => strtolower(str_replace(' ', '_', $validated['name'])),
            'label' => $validated['label'],
            'description' => $validated['description'] ?? null,
            'is_system' => false,
        ]);

        if (! empty($validated['permission_ids'])) {
            $role->permissions()->sync($validated['permission_ids']);
        }

        return back()->with('success', 'Custom role created successfully.');
    }

    /**
     * Update the permissions assigned to a role dynamically.
     */
    public function updatePermissions(Request $request, Role $role): RedirectResponse
    {
        $validated = $request->validate([
            'permission_ids' => ['present', 'array'],
            'permission_ids.*' => ['exists:permissions,id'],
        ]);

        $role->permissions()->sync($validated['permission_ids']);

        return back()->with('success', "Permissions for '{$role->label}' updated successfully.");
    }

    /**
     * Reassign a user's role.
     */
    public function updateUserRole(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'role_id' => ['required', 'exists:roles,id'],
        ]);

        $role = Role::where('id', $validated['role_id'])->firstOrFail();

        $user->update([
            'role_id' => $role->id,
            'role' => $role->name,
        ]);

        return back()->with('success', "Assigned role '{$role->label}' to {$user->name}.");
    }

    /**
     * Remove the specified role.
     */
    public function destroy(Role $role): RedirectResponse
    {
        if ($role->is_system || $role->name === 'admin') {
            return back()->with('error', 'System protected roles cannot be deleted.');
        }

        $role->permissions()->detach();
        $role->delete();

        return back()->with('success', 'Role deleted successfully.');
    }
}
