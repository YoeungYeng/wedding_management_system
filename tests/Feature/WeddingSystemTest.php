<?php

use App\Models\ActivityLog;
use App\Models\Expense;
use App\Models\Gallery;
use App\Models\Gift;
use App\Models\Guest;
use App\Models\Rsvp;
use App\Models\Schedule;
use App\Models\ServiceBooking;
use App\Models\ServicePackage;
use App\Models\User;
use App\Models\Wedding;
use App\Models\WeddingChecklist;
use App\Models\WeddingTrack;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('public visitors can view the digital wedding invitation without authentication', function () {
    $wedding = Wedding::current();

    $response = $this->get(route('home'));
    $response->assertOk();

    $responseInvitation = $this->get(route('invitation.show', ['slug' => $wedding->slug]));
    $responseInvitation->assertOk();
});

test('unauthenticated visitors cannot access admin protected pages', function () {
    $protectedRoutes = [
        'dashboard',
        'wedding.edit',
        'guests.index',
        'rsvps.index',
        'gifts.index',
        'expenses.index',
        'schedules.index',
        'gallery.index',
        'reports.index',
    ];

    foreach ($protectedRoutes as $routeName) {
        $response = $this->get(route($routeName));
        $response->assertRedirect(route('login'));
    }
});

test('admin can manage guests via CRUD', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $wedding = Wedding::current();

    $this->actingAs($admin);

    // Create Guest
    $response = $this->post(route('guests.store'), [
        'full_name' => 'John Doe',
        'phone' => '012345678',
        'relationship' => 'Friend',
        'status' => 'pending',
        'table_number' => 'Table 1',
    ]);
    $response->assertRedirect();

    $guest = Guest::where('full_name', 'John Doe')->first();
    expect($guest)->not->toBeNull()
        ->and($guest->phone)->toBe('012345678')
        ->and($guest->invitation_code)->not->toBeEmpty();

    // Update Guest
    $this->put(route('guests.update', $guest), [
        'full_name' => 'John Doe Updated',
        'phone' => '098765432',
        'relationship' => 'VIP',
        'status' => 'confirmed',
        'table_number' => 'VIP-1',
    ]);

    $guest->refresh();
    expect($guest->full_name)->toBe('John Doe Updated')
        ->and($guest->status)->toBe('confirmed');

    // Delete Guest
    $this->delete(route('guests.destroy', $guest));
    expect(Guest::find($guest->id))->toBeNull();
});

test('public visitor can submit RSVP and synchronize guest attendance status', function () {
    $wedding = Wedding::current();

    $guest = Guest::create([
        'wedding_id' => $wedding->id,
        'full_name' => 'Alice Smith',
        'phone' => '011223344',
        'relationship' => 'Friend',
        'status' => 'pending',
    ]);

    // Guest submits RSVP confirmation
    $response = $this->post(route('rsvp.public.store', ['wedding' => $wedding->id]), [
        'full_name' => 'Alice Smith',
        'phone' => '011223344',
        'attendance_status' => 'confirmed',
        'guest_count' => 2,
        'wishes' => 'Congratulations!',
    ]);

    $response->assertRedirect();

    $guest->refresh();
    expect($guest->status)->toBe('confirmed');

    $rsvp = Rsvp::where('guest_id', $guest->id)->first();
    expect($rsvp)->not->toBeNull()
        ->and($rsvp->attendance_status)->toBe('confirmed')
        ->and($rsvp->guest_count)->toBe(2)
        ->and($rsvp->wishes)->toBe('Congratulations!');
});

test('gifts and expenses calculate totals correctly by currency', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $wedding = Wedding::current();

    $this->actingAs($admin);

    // Record USD and KHR gifts
    $this->post(route('gifts.store'), [
        'donor_name' => 'Donor USD 1',
        'amount' => 150.00,
        'currency' => 'USD',
        'received_at' => now()->format('Y-m-d H:i:s'),
    ]);

    $this->post(route('gifts.store'), [
        'donor_name' => 'Donor KHR 1',
        'amount' => 200000.00,
        'currency' => 'KHR',
        'received_at' => now()->format('Y-m-d H:i:s'),
    ]);

    // Record USD and KHR expenses
    $this->post(route('expenses.store'), [
        'category' => 'Venue & Catering',
        'title' => 'Hall Rental Deposit',
        'amount' => 100.00,
        'currency' => 'USD',
        'expense_date' => now()->format('Y-m-d'),
    ]);

    $this->post(route('expenses.store'), [
        'category' => 'Decoration & Flowers',
        'title' => 'Flower Bouquet',
        'amount' => 50000.00,
        'currency' => 'KHR',
        'expense_date' => now()->format('Y-m-d'),
    ]);

    expect(Gift::where('wedding_id', $wedding->id)->where('currency', 'USD')->sum('amount'))->toBeGreaterThanOrEqual(150.00)
        ->and(Gift::where('wedding_id', $wedding->id)->where('currency', 'KHR')->sum('amount'))->toBeGreaterThanOrEqual(200000.00)
        ->and(Expense::where('wedding_id', $wedding->id)->where('currency', 'USD')->sum('amount'))->toBeGreaterThanOrEqual(100.00)
        ->and(Expense::where('wedding_id', $wedding->id)->where('currency', 'KHR')->sum('amount'))->toBeGreaterThanOrEqual(50000.00);
});

test('admin can upload and delete a local gallery image', function () {
    Storage::fake('public');

    $admin = User::factory()->create(['role' => 'admin']);
    $this->actingAs($admin);

    $file = UploadedFile::fake()->image('pre-wedding.jpg', 800, 600);

    $response = $this->post(route('gallery.store'), [
        'image' => $file,
        'caption' => 'Angkor Wat Pre-Wedding',
        'is_approved' => true,
    ]);

    $response->assertRedirect();

    $gallery = Gallery::where('caption', 'Angkor Wat Pre-Wedding')->first();
    expect($gallery)->not->toBeNull()
        ->and($gallery->image_path)->toStartWith('/storage/gallery/');

    $relativePath = str_replace('/storage/', '', $gallery->image_path);
    Storage::disk('public')->assertExists($relativePath);

    $this->delete(route('gallery.destroy', $gallery))->assertRedirect();

    expect(Gallery::find($gallery->id))->toBeNull();
    Storage::disk('public')->assertMissing($relativePath);
});

test('admin can view wedding date in Y-m-d format and upload local banner image', function () {
    Storage::fake('public');

    $admin = User::factory()->create(['role' => 'admin']);
    $wedding = Wedding::current();
    $this->actingAs($admin);

    $this->get(route('wedding.edit'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('wedding/edit')
            ->where('wedding.wedding_date', $wedding->wedding_date->format('Y-m-d'))
        );

    $banner = UploadedFile::fake()->image('banner.jpg', 1200, 675);

    $this->put(route('wedding.update', $wedding), [
        'groom_name' => $wedding->groom_name,
        'bride_name' => $wedding->bride_name,
        'wedding_date' => '2026-12-20',
        'location' => $wedding->location,
        'banner_file' => $banner,
    ])->assertRedirect();

    $wedding->refresh();
    expect($wedding->wedding_date->format('Y-m-d'))->toBe('2026-12-20')
        ->and($wedding->banner_image)->toStartWith('/storage/banners/');

    Storage::disk('public')->assertExists(str_replace('/storage/', '', $wedding->banner_image));
});

test('admin can upload, customize, activate, and delete wedding music tracks', function () {
    Storage::fake('public');

    $admin = User::factory()->create(['role' => 'admin']);
    $wedding = Wedding::current();
    $this->actingAs($admin);

    $this->get(route('music.index'))->assertOk();
    expect(WeddingTrack::where('wedding_id', $wedding->id)->count())->toBeGreaterThanOrEqual(1);

    $audio = UploadedFile::fake()->create('custom-plengka.mp3', 1024, 'audio/mpeg');

    $this->post(route('music.store'), [
        'title' => 'ភ្លេងការពិសេស (Custom Track)',
        'artist' => 'Khmer Band',
        'audio_file' => $audio,
        'volume' => 75,
        'autoplay' => true,
        'is_active' => true,
    ])->assertRedirect();

    $track = WeddingTrack::where('title', 'ភ្លេងការពិសេស (Custom Track)')->first();
    expect($track)->not->toBeNull()
        ->and($track->is_active)->toBeTrue()
        ->and($track->volume)->toBe(75)
        ->and($track->audio_path)->toStartWith('/storage/music/');

    $relativePath = str_replace('/storage/', '', $track->audio_path);
    Storage::disk('public')->assertExists($relativePath);

    // Public invitation should receive the newly activated custom track
    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('invitation')
            ->where('activeTrack.title', 'ភ្លេងការពិសេស (Custom Track)')
            ->where('activeTrack.volume', 75)
        );

    // Update volume & deactivate
    $this->put(route('music.update', $track), [
        'title' => 'Updated Track Title',
        'artist' => 'Khmer Band',
        'volume' => 40,
        'autoplay' => false,
        'is_active' => true,
    ])->assertRedirect();

    $track->refresh();
    expect($track->title)->toBe('Updated Track Title')
        ->and($track->volume)->toBe(40)
        ->and($track->autoplay)->toBeFalse();

    // Delete track and verify file cleanup
    $this->delete(route('music.destroy', $track))->assertRedirect();
    expect(WeddingTrack::find($track->id))->toBeNull();
    Storage::disk('public')->assertMissing($relativePath);
});

test('admin can create service packages, book them, and prevent double booking on the same date', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $wedding = Wedding::current();
    $this->actingAs($admin);

    $this->post(route('services.packages.store'), [
        'name' => 'Golden Heritage Decor',
        'khmer_name' => 'កញ្ចប់តុបតែងមាស',
        'category' => 'Decoration & Flowers',
        'provider_name' => 'Apsara Decor Studio',
        'price_usd' => 1500,
        'price_khr' => 0,
        'features' => ['Floral Arch', 'Stage Backdrop'],
    ])->assertRedirect();

    $package = ServicePackage::where('name', 'Golden Heritage Decor')->first();
    expect($package)->not->toBeNull();

    // First booking succeeds
    $this->post(route('services.bookings.store'), [
        'service_package_id' => $package->id,
        'booking_date' => '2026-12-10',
        'agreed_price_usd' => 1450,
        'agreed_price_khr' => 0,
        'notes' => 'Morning & evening setup',
    ])->assertRedirect();

    $booking = ServiceBooking::where('wedding_id', $wedding->id)
        ->where('service_package_id', $package->id)
        ->first();
    expect($booking)->not->toBeNull()
        ->and($booking->status)->toBe('pending');

    // Duplicate booking for same package and date must fail validation
    $this->post(route('services.bookings.store'), [
        'service_package_id' => $package->id,
        'booking_date' => '2026-12-10',
        'agreed_price_usd' => 1450,
        'agreed_price_khr' => 0,
    ])->assertSessionHasErrors('booking_date');

    // Confirm status updates cleanly
    $this->patch(route('services.bookings.status', $booking), [
        'status' => 'confirmed',
    ])->assertRedirect();

    expect($booking->fresh()->status)->toBe('confirmed');

    // Services index filters & props render cleanly
    $this->get(route('services.index', ['search' => 'Heritage']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('services/index')
            ->has('packages', 1)
            ->has('bookings')
        );
});

test('admin can set wedding budget, track partial payments, and receive over-budget and due alerts', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $wedding = Wedding::current();
    $this->actingAs($admin);

    $this->patch(route('expenses.budget.update'), [
        'budget_usd' => 1000,
        'budget_khr' => 4000000,
    ])->assertRedirect();

    expect((float) $wedding->fresh()->budget_usd)->toBe(1000.0);

    $this->post(route('expenses.store'), [
        'category' => 'Venue & Catering',
        'title' => 'Hall Advance Deposit',
        'amount' => 1200,
        'payment_status' => 'partial',
        'paid_amount' => 500,
        'currency' => 'USD',
        'expense_date' => now()->format('Y-m-d'),
        'due_date' => now()->addDays(2)->format('Y-m-d'),
        'paid_to' => 'Premier Centre',
    ])->assertRedirect();

    $expense = Expense::where('title', 'Hall Advance Deposit')->first();
    expect($expense)->not->toBeNull()
        ->and($expense->payment_status)->toBe('partial')
        ->and((float) $expense->paid_amount)->toBe(500.0);

    $this->get(route('expenses.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('expenses/index')
            ->where('budgetSummary.over_budget_usd', true)
            ->has('upcomingAlerts', 1)
        );
});

test('schedule creation prevents overlapping time slots and preparation checklist supports toggling', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $wedding = Wedding::current();
    $this->actingAs($admin);

    $this->post(route('schedules.store'), [
        'title' => 'Morning Procession',
        'start_time' => '07:00',
        'end_time' => '08:30',
        'location' => 'Main Gate',
    ])->assertRedirect();

    // Overlapping 08:00 - 09:00 must be rejected
    $this->post(route('schedules.store'), [
        'title' => 'Conflicting Ritual',
        'start_time' => '08:00',
        'end_time' => '09:00',
    ])->assertSessionHasErrors('start_time');

    // Non-overlapping 09:00 - 10:00 succeeds
    $this->post(route('schedules.store'), [
        'title' => 'Hair Cutting Ceremony',
        'start_time' => '09:00',
        'end_time' => '10:00',
    ])->assertRedirect();

    expect(Schedule::where('wedding_id', $wedding->id)->count())->toBe(2);

    // Checklist create & toggle
    $this->post(route('checklists.store'), [
        'title' => 'Confirm VIP seating cards',
        'category' => 'Invitations & Guests',
        'priority' => 'high',
        'assigned_to' => 'Sok Dara',
    ])->assertRedirect();

    $task = WeddingChecklist::where('title', 'Confirm VIP seating cards')->first();
    expect($task)->not->toBeNull()
        ->and($task->is_completed)->toBeFalse();

    $this->patch(route('checklists.toggle', $task))->assertRedirect();
    expect($task->fresh()->is_completed)->toBeTrue();
});

test('summary reports expose service bookings, budget metrics, checklist stats, and activity logs', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $this->actingAs($admin);

    ActivityLog::record('Wedding', 'updated', 'Updated ceremony details for summary test');

    $this->get(route('reports.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('reports/index')
            ->has('bookingSummary')
            ->has('checklistSummary')
            ->has('financialSummary.budget_usd')
            ->has('financialSummary.unpaid_usd')
            ->has('activityLogs')
        );
});
