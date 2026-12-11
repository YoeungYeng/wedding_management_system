<?php

use App\Http\Controllers\ChecklistController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ExpenseController;
use App\Http\Controllers\GalleryController;
use App\Http\Controllers\GiftController;
use App\Http\Controllers\GuestController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\RsvpController;
use App\Http\Controllers\ScheduleController;
use App\Http\Controllers\ServiceBookingController;
use App\Http\Controllers\ServicePackageController;
use App\Http\Controllers\WeddingController;
use App\Http\Controllers\WeddingMusicController;
use Illuminate\Support\Facades\Route;

// Public Invitation Routes
Route::get('/', [InvitationController::class, 'show'])->name('home');
Route::get('/invitation/{slug?}', [InvitationController::class, 'show'])->name('invitation.show');
Route::post('/invitation/{wedding?}/rsvp', [RsvpController::class, 'storePublic'])->name('rsvp.public.store');

// Protected Admin Routes
Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', DashboardController::class)->name('dashboard');

    // Wedding Information Settings
    Route::get('/wedding', [WeddingController::class, 'edit'])->name('wedding.edit');
    Route::put('/wedding/{wedding}', [WeddingController::class, 'update'])->name('wedding.update');

    // Guests Management
    Route::resource('guests', GuestController::class)->except(['create', 'show', 'edit']);
    Route::patch('/guests/{guest}/status', [GuestController::class, 'updateStatus'])->name('guests.update-status');

    // RSVPs Admin View
    Route::get('/rsvps', [RsvpController::class, 'index'])->name('rsvps.index');

    // Monetary Gifts
    Route::resource('gifts', GiftController::class)->except(['create', 'show', 'edit']);

    // Expenses & Budget
    Route::patch('/expenses/budget', [ExpenseController::class, 'updateBudget'])->name('expenses.budget.update');
    Route::resource('expenses', ExpenseController::class)->except(['create', 'show', 'edit']);

    // Schedules & Preparation Checklist
    Route::resource('schedules', ScheduleController::class)->except(['create', 'show', 'edit']);
    Route::post('/checklists', [ChecklistController::class, 'store'])->name('checklists.store');
    Route::put('/checklists/{checklist}', [ChecklistController::class, 'update'])->name('checklists.update');
    Route::patch('/checklists/{checklist}/toggle', [ChecklistController::class, 'toggle'])->name('checklists.toggle');
    Route::delete('/checklists/{checklist}', [ChecklistController::class, 'destroy'])->name('checklists.destroy');

    // Service Packages & Bookings
    Route::get('/services', [ServicePackageController::class, 'index'])->name('services.index');
    Route::post('/services/packages', [ServicePackageController::class, 'store'])->name('services.packages.store');
    Route::put('/services/packages/{servicePackage}', [ServicePackageController::class, 'update'])->name('services.packages.update');
    Route::delete('/services/packages/{servicePackage}', [ServicePackageController::class, 'destroy'])->name('services.packages.destroy');
    Route::post('/services/bookings', [ServiceBookingController::class, 'store'])->name('services.bookings.store');
    Route::patch('/services/bookings/{booking}/status', [ServiceBookingController::class, 'updateStatus'])->name('services.bookings.status');
    Route::delete('/services/bookings/{booking}', [ServiceBookingController::class, 'destroy'])->name('services.bookings.destroy');

    // Photo Gallery
    Route::resource('gallery', GalleryController::class)->except(['create', 'show', 'edit']);
    Route::patch('/gallery/{gallery}/toggle-approval', [GalleryController::class, 'toggleApproval'])->name('gallery.toggle-approval');

    // Wedding Music
    Route::get('/music', [WeddingMusicController::class, 'index'])->name('music.index');
    Route::post('/music', [WeddingMusicController::class, 'store'])->name('music.store');
    Route::put('/music/{track}', [WeddingMusicController::class, 'update'])->name('music.update');
    Route::patch('/music/{track}/activate', [WeddingMusicController::class, 'activate'])->name('music.activate');
    Route::delete('/music/{track}', [WeddingMusicController::class, 'destroy'])->name('music.destroy');

    // Reports
    Route::get('/reports', [ReportController::class, 'index'])->name('reports.index');

    // Dynamic Roles & Permissions Management
    Route::get('/roles', [RoleController::class, 'index'])->name('roles.index');
    Route::post('/roles', [RoleController::class, 'store'])->name('roles.store');
    Route::put('/roles/{role}/permissions', [RoleController::class, 'updatePermissions'])->name('roles.update-permissions');
    Route::patch('/users/{user}/role', [RoleController::class, 'updateUserRole'])->name('users.update-role');
    Route::delete('/roles/{role}', [RoleController::class, 'destroy'])->name('roles.destroy');
});

require __DIR__.'/settings.php';
