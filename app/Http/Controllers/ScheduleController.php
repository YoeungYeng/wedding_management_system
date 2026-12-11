<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreScheduleRequest;
use App\Models\ActivityLog;
use App\Models\Schedule;
use App\Models\Wedding;
use App\Models\WeddingChecklist;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ScheduleController extends Controller
{
    /**
     * Display ceremony schedules and preparation checklist.
     */
    public function index(): Response
    {
        $wedding = Wedding::current();

        $schedules = Schedule::where('wedding_id', $wedding->id)
            ->orderBy('sort_order')
            ->orderBy('start_time')
            ->get();

        $checklists = WeddingChecklist::where('wedding_id', $wedding->id)
            ->orderBy('is_completed')
            ->orderByRaw("CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END")
            ->orderBy('due_date')
            ->get();

        $checklistTotal = $checklists->count();
        $checklistCompleted = $checklists->where('is_completed', true)->count();

        $checklistStats = [
            'total' => $checklistTotal,
            'completed' => $checklistCompleted,
            'pending' => $checklistTotal - $checklistCompleted,
            'high_priority_pending' => $checklists->where('is_completed', false)->where('priority', 'high')->count(),
            'percent' => $checklistTotal > 0 ? (int) round(($checklistCompleted / $checklistTotal) * 100) : 0,
        ];

        $checklistCategories = [
            'Venue & Catering',
            'Decoration & Flowers',
            'Attire & Makeup',
            'Photography & Video',
            'Invitations & Guests',
            'Ceremony Rituals',
            'General',
        ];

        return Inertia::render('schedules/index', [
            'wedding' => $wedding,
            'schedules' => $schedules,
            'checklists' => $checklists,
            'checklistStats' => $checklistStats,
            'checklistCategories' => $checklistCategories,
        ]);
    }

    /**
     * Store a newly created schedule.
     */
    public function store(StoreScheduleRequest $request): RedirectResponse
    {
        $wedding = Wedding::current();

        $schedule = $wedding->schedules()->create($request->validated());

        ActivityLog::record(
            'Schedules',
            'created',
            "Added ceremony schedule: {$schedule->title} ({$schedule->start_time})",
            $wedding->id,
        );

        return back()->with('success', 'Schedule item added successfully.');
    }

    /**
     * Update the specified schedule.
     */
    public function update(StoreScheduleRequest $request, Schedule $schedule): RedirectResponse
    {
        $schedule->update($request->validated());

        ActivityLog::record(
            'Schedules',
            'updated',
            "Updated ceremony schedule: {$schedule->title} ({$schedule->start_time})",
            $schedule->wedding_id,
        );

        return back()->with('success', 'Schedule item updated successfully.');
    }

    /**
     * Remove the specified schedule.
     */
    public function destroy(Schedule $schedule): RedirectResponse
    {
        $title = $schedule->title;
        $weddingId = $schedule->wedding_id;
        $schedule->delete();

        ActivityLog::record(
            'Schedules',
            'deleted',
            "Removed ceremony schedule: {$title}",
            $weddingId,
        );

        return back()->with('success', 'Schedule item removed.');
    }
}
