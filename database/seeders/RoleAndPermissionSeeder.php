<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class RoleAndPermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Define Standard Permissions
        $permissions = [
            // Wedding Details
            ['name' => 'wedding.manage', 'label' => 'Manage Wedding Details', 'module' => 'Wedding'],

            // Guests
            ['name' => 'guests.view', 'label' => 'View Guest List', 'module' => 'Guests'],
            ['name' => 'guests.manage', 'label' => 'Add, Edit, & Delete Guests', 'module' => 'Guests'],

            // RSVPs
            ['name' => 'rsvps.view', 'label' => 'View RSVP Responses & Wishes', 'module' => 'RSVP'],

            // Monetary Gifts
            ['name' => 'gifts.view', 'label' => 'View Monetary Gifts Ledger', 'module' => 'Gifts'],
            ['name' => 'gifts.manage', 'label' => 'Record & Manage Gifts', 'module' => 'Gifts'],

            // Expenses
            ['name' => 'expenses.view', 'label' => 'View Expenses Ledger', 'module' => 'Expenses'],
            ['name' => 'expenses.manage', 'label' => 'Record & Manage Expenses', 'module' => 'Expenses'],

            // Schedules / Timeline
            ['name' => 'schedules.manage', 'label' => 'Manage Wedding Timeline', 'module' => 'Schedule'],

            // Photo Gallery
            ['name' => 'gallery.manage', 'label' => 'Manage Gallery & Moderate Photos', 'module' => 'Gallery'],

            // Reports
            ['name' => 'reports.view', 'label' => 'View Master Reports & Balance Sheets', 'module' => 'Reports'],

            // Roles & System
            ['name' => 'roles.manage', 'label' => 'Manage Roles & Assign Permissions', 'module' => 'System'],
        ];

        $permissionModels = [];
        foreach ($permissions as $p) {
            $permissionModels[$p['name']] = Permission::firstOrCreate(
                ['name' => $p['name']],
                $p
            );
        }

        // 2. Define Roles
        $adminRole = Role::firstOrCreate(
            ['name' => 'admin'],
            [
                'label' => 'Administrator (អ្នកគ្រប់គ្រង)',
                'description' => 'Full administrative access to all modules, financial ledgers, and role management.',
                'is_system' => true,
            ]
        );
        // Admin gets all permissions
        $adminRole->permissions()->sync(array_values(array_map(fn ($p) => $p->id, $permissionModels)));

        $organizerRole = Role::firstOrCreate(
            ['name' => 'organizer'],
            [
                'label' => 'Wedding Coordinator (អ្នករៀបចំពិធី)',
                'description' => 'Manages couple details, program timeline, guest check-in, RSVPs, and photo galleries.',
                'is_system' => false,
            ]
        );
        $organizerRole->permissions()->sync([
            $permissionModels['wedding.manage']->id,
            $permissionModels['guests.view']->id,
            $permissionModels['guests.manage']->id,
            $permissionModels['rsvps.view']->id,
            $permissionModels['schedules.manage']->id,
            $permissionModels['gallery.manage']->id,
            $permissionModels['reports.view']->id,
        ]);

        $financeRole = Role::firstOrCreate(
            ['name' => 'finance_manager'],
            [
                'label' => 'Treasurer / Finance Desk (អ្នកកាន់បញ្ជីប្រាក់)',
                'description' => 'Dedicated accounting role for recording gifts, tracking expenses, and viewing balance reports.',
                'is_system' => false,
            ]
        );
        $financeRole->permissions()->sync([
            $permissionModels['gifts.view']->id,
            $permissionModels['gifts.manage']->id,
            $permissionModels['expenses.view']->id,
            $permissionModels['expenses.manage']->id,
            $permissionModels['reports.view']->id,
        ]);

        $receptionRole = Role::firstOrCreate(
            ['name' => 'receptionist'],
            [
                'label' => 'Welcome Desk (គណៈកម្មការទទួលភ្ញៀវ)',
                'description' => 'Front desk team for greeting guests, seating confirmation, and collecting monetary gift envelopes.',
                'is_system' => false,
            ]
        );
        $receptionRole->permissions()->sync([
            $permissionModels['guests.view']->id,
            $permissionModels['guests.manage']->id,
            $permissionModels['rsvps.view']->id,
            $permissionModels['gifts.manage']->id,
        ]);

        // 3. Link Existing Users to Roles
        User::where('role', 'admin')->update(['role_id' => $adminRole->id]);
        User::where('role', 'organizer')->update(['role_id' => $organizerRole->id]);
    }
}

