<?php

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;

beforeEach(function () {
    $this->seed(RoleAndPermissionSeeder::class);
});

test('admin can view roles and permission matrix', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    $response = $this->actingAs($admin)->get(route('roles.index'));
    $response->assertOk();
});

test('admin can create custom role with dynamic permissions', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $permission = Permission::where('name', 'schedules.manage')->firstOrFail();

    $response = $this->actingAs($admin)->post(route('roles.store'), [
        'name' => 'mc_coordinator',
        'label' => 'Master of Ceremony (MC)',
        'description' => 'Can manage ceremony schedule',
        'permission_ids' => [$permission->id],
    ]);

    $response->assertRedirect();

    $role = Role::where('name', 'mc_coordinator')->first();
    expect($role)->not->toBeNull()
        ->and($role->permissions->pluck('name')->toArray())->toContain('schedules.manage');
});

test('admin can update permissions matrix for a role dynamically', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $role = Role::where('name', 'receptionist')->firstOrFail();

    $reportPerm = Permission::where('name', 'reports.view')->firstOrFail();
    $existingPermIds = $role->permissions->pluck('id')->toArray();
    $newPermIds = array_merge($existingPermIds, [$reportPerm->id]);

    $response = $this->actingAs($admin)->put(route('roles.update-permissions', $role), [
        'permission_ids' => $newPermIds,
    ]);

    $response->assertRedirect();
    $role->refresh();

    expect($role->hasPermission('reports.view'))->toBeTrue();
});

test('admin can assign a role to a user and dynamic permissions take effect', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $staff = User::factory()->create(['role' => 'organizer']);
    $financeRole = Role::where('name', 'finance_manager')->firstOrFail();

    $response = $this->actingAs($admin)->patch(route('users.update-role', $staff), [
        'role_id' => $financeRole->id,
    ]);

    $response->assertRedirect();
    $staff->refresh();

    expect($staff->role_id)->toBe($financeRole->id)
        ->and($staff->hasPermission('gifts.manage'))->toBeTrue();
});

test('admin has superadmin bypass on all permissions', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    expect($admin->hasPermission('any.arbitrary.permission'))->toBeTrue()
        ->and($admin->hasPermission('gifts.manage'))->toBeTrue()
        ->and($admin->isAdmin())->toBeTrue();
});

