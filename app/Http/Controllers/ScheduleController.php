<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreScheduleRequest;
use App\Models\Schedule;
use App\Models\Wedding;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ScheduleController extends Controller
{
    /**
     * Display a listing of wedding schedules.
     */
    public function index(): Response
    {
        $wedding = Wedding::current();

        $schedules = Schedule::where('wedding_id', $wedding->id)
            ->orderBy('sort_order')
            ->orderBy('start_time')
            ->get();

        return Inertia::render('schedules/index', [
            'wedding' => $wedding,
            'schedules' => $schedules,
        ]);
    }

    /**
     * Store a newly created schedule.
     */
    public function store(StoreScheduleRequest $request): RedirectResponse
    {
        $wedding = Wedding::current();

        $wedding->schedules()->create($request->validated());

        return back()->with('success', 'Schedule item added successfully.');
    }

    /**
     * Update the specified schedule.
     */
    public function update(StoreScheduleRequest $request, Schedule $schedule): RedirectResponse
    {
        $schedule->update($request->validated());

        return back()->with('success', 'Schedule item updated successfully.');
    }

    /**
     * Remove the specified schedule.
     */
    public function destroy(Schedule $schedule): RedirectResponse
    {
        $schedule->delete();

        return back()->with('success', 'Schedule item removed.');
    }
}
