<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Collection;

class RoleAndPermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Define Standard 3-Tier Permissions (VIEW, CREATE, MODIFY) across all modules
        $permissions = [
            // Wedding Details
            ['name' => 'wedding.view', 'label' => 'View Wedding Details', 'module' => 'Wedding'],
            ['name' => 'wedding.create', 'label' => 'Create Wedding Profile', 'module' => 'Wedding'],
            ['name' => 'wedding.manage', 'label' => 'Modify Wedding Details', 'module' => 'Wedding'],

            // Guests
            ['name' => 'guests.view', 'label' => 'View Guest List', 'module' => 'Guests'],
            ['name' => 'guests.create', 'label' => 'Add New Guests', 'module' => 'Guests'],
            ['name' => 'guests.manage', 'label' => 'Modify & Delete Guests', 'module' => 'Guests'],

            // RSVPs
            ['name' => 'rsvps.view', 'label' => 'View RSVP Responses & Wishes', 'module' => 'RSVP'],
            ['name' => 'rsvps.create', 'label' => 'Submit RSVP on Behalf', 'module' => 'RSVP'],
            ['name' => 'rsvps.manage', 'label' => 'Modify & Confirm RSVPs', 'module' => 'RSVP'],

            // Monetary Gifts
            ['name' => 'gifts.view', 'label' => 'View Monetary Gifts Ledger', 'module' => 'Gifts'],
            ['name' => 'gifts.create', 'label' => 'Record Gift Envelopes', 'module' => 'Gifts'],
            ['name' => 'gifts.manage', 'label' => 'Modify & Delete Gifts', 'module' => 'Gifts'],

            // Expenses
            ['name' => 'expenses.view', 'label' => 'View Expenses Ledger', 'module' => 'Expenses'],
            ['name' => 'expenses.create', 'label' => 'Record New Expense', 'module' => 'Expenses'],
            ['name' => 'expenses.manage', 'label' => 'Modify & Delete Expenses', 'module' => 'Expenses'],

            // Schedules / Timeline
            ['name' => 'schedules.view', 'label' => 'View Wedding Timeline', 'module' => 'Schedule'],
            ['name' => 'schedules.create', 'label' => 'Add Timeline Activities', 'module' => 'Schedule'],
            ['name' => 'schedules.manage', 'label' => 'Modify & Delete Timeline', 'module' => 'Schedule'],

            // Photo Gallery
            ['name' => 'gallery.view', 'label' => 'View Gallery Photos', 'module' => 'Gallery'],
            ['name' => 'gallery.create', 'label' => 'Upload Gallery Photos', 'module' => 'Gallery'],
            ['name' => 'gallery.manage', 'label' => 'Moderate & Delete Photos', 'module' => 'Gallery'],

            // Reports
            ['name' => 'reports.view', 'label' => 'View Master Reports', 'module' => 'Reports'],
            ['name' => 'reports.create', 'label' => 'Generate Balance Sheets', 'module' => 'Reports'],
            ['name' => 'reports.manage', 'label' => 'Export Financial Reports', 'module' => 'Reports'],

            // Roles & System
            ['name' => 'roles.view', 'label' => 'View System Roles', 'module' => 'System'],
            ['name' => 'roles.create', 'label' => 'Create Custom Roles', 'module' => 'System'],
            ['name' => 'roles.manage', 'label' => 'Assign Roles & Permissions', 'module' => 'System'],
        ];

        foreach ($permissions as $p) {
            Permission::firstOrCreate(
                ['name' => $p['name']],
                $p
            );
        }

        /** @var Collection<string, int> $permMap */
        $permMap = Permission::pluck('id', 'name');
        $getPermId = fn (string $name): int => $permMap->get($name, 0);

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
        $adminRole->permissions()->sync($permMap->values()->all());

        $organizerRole = Role::firstOrCreate(
            ['name' => 'organizer'],
            [
                'label' => 'Wedding Coordinator (អ្នករៀបចំពិធី)',
                'description' => 'Manages couple details, program timeline, guest check-in, RSVPs, and photo galleries.',
                'is_system' => false,
            ]
        );
        $organizerRole->permissions()->sync(array_filter([
            $getPermId('wedding.view'),
            $getPermId('wedding.create'),
            $getPermId('wedding.manage'),
            $getPermId('guests.view'),
            $getPermId('guests.create'),
            $getPermId('guests.manage'),
            $getPermId('rsvps.view'),
            $getPermId('rsvps.create'),
            $getPermId('rsvps.manage'),
            $getPermId('schedules.view'),
            $getPermId('schedules.create'),
            $getPermId('schedules.manage'),
            $getPermId('gallery.view'),
            $getPermId('gallery.create'),
            $getPermId('gallery.manage'),
            $getPermId('reports.view'),
        ]));

        $financeRole = Role::firstOrCreate(
            ['name' => 'finance_manager'],
            [
                'label' => 'Treasurer / Finance Desk (អ្នកកាន់បញ្ជីប្រាក់)',
                'description' => 'Dedicated accounting role for recording gifts, tracking expenses, and viewing balance reports.',
                'is_system' => false,
            ]
        );
        $financeRole->permissions()->sync(array_filter([
            $getPermId('gifts.view'),
            $getPermId('gifts.create'),
            $getPermId('gifts.manage'),
            $getPermId('expenses.view'),
            $getPermId('expenses.create'),
            $getPermId('expenses.manage'),
            $getPermId('reports.view'),
            $getPermId('reports.create'),
            $getPermId('reports.manage'),
        ]));

        $receptionRole = Role::firstOrCreate(
            ['name' => 'receptionist'],
            [
                'label' => 'Welcome Desk (គណៈកម្មការទទួលភ្ញៀវ)',
                'description' => 'Front desk team for greeting guests, seating confirmation, and collecting monetary gift envelopes.',
                'is_system' => false,
            ]
        );
        $receptionRole->permissions()->sync(array_filter([
            $getPermId('guests.view'),
            $getPermId('guests.create'),
            $getPermId('rsvps.view'),
            $getPermId('rsvps.create'),
            $getPermId('gifts.view'),
            $getPermId('gifts.create'),
        ]));

        // 3. Link Existing Users to Roles
        User::where('role', 'admin')->update(['role_id' => $adminRole->id]);
        User::where('role', 'organizer')->update(['role_id' => $organizerRole->id]);
    }
}
