<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreWeddingChecklistRequest;
use App\Models\ActivityLog;
use App\Models\Wedding;
use App\Models\WeddingChecklist;
use Illuminate\Http\RedirectResponse;

class ChecklistController extends Controller
{
    /**
     * Store a newly created preparation checklist item.
     */
    public function store(StoreWeddingChecklistRequest $request): RedirectResponse
    {
        $wedding = Wedding::current();
        $validated = $request->validated();
        $isCompleted = (bool) ($validated['is_completed'] ?? false);

        $item = $wedding->checklists()->create([
            'title' => $validated['title'],
            'category' => $validated['category'],
            'due_date' => $validated['due_date'] ?? null,
            'priority' => $validated['priority'],
            'assigned_to' => $validated['assigned_to'] ?? null,
            'is_completed' => $isCompleted,
            'completed_at' => $isCompleted ? now() : null,
            'notes' => $validated['notes'] ?? null,
        ]);

        ActivityLog::record(
            'Checklist',
            'created',
            "Added checklist task: {$item->title}",
            $wedding->id,
        );

        return back()->with('success', 'Checklist item added successfully.');
    }

    /**
     * Update an existing checklist item.
     */
    public function update(StoreWeddingChecklistRequest $request, WeddingChecklist $checklist): RedirectResponse
    {
        $validated = $request->validated();

        $checklist->update([
            'title' => $validated['title'],
            'category' => $validated['category'],
            'due_date' => $validated['due_date'] ?? null,
            'priority' => $validated['priority'],
            'assigned_to' => $validated['assigned_to'] ?? null,
            'notes' => $validated['notes'] ?? null,
        ]);

        ActivityLog::record(
            'Checklist',
            'updated',
            "Updated checklist task: {$checklist->title}",
            $checklist->wedding_id,
        );

        return back()->with('success', 'Checklist item updated successfully.');
    }

    /**
     * Toggle completion state of a checklist item.
     */
    public function toggle(WeddingChecklist $checklist): RedirectResponse
    {
        $nextCompleted = ! $checklist->is_completed;

        $checklist->update([
            'is_completed' => $nextCompleted,
            'completed_at' => $nextCompleted ? now() : null,
        ]);

        ActivityLog::record(
            'Checklist',
            $nextCompleted ? 'completed' : 'updated',
            ($nextCompleted ? 'Completed' : 'Reopened')." checklist task: {$checklist->title}",
            $checklist->wedding_id,
        );

        return back()->with('success', $nextCompleted ? 'Task marked complete.' : 'Task reopened.');
    }

    /**
     * Remove a checklist item.
     */
    public function destroy(WeddingChecklist $checklist): RedirectResponse
    {
        $title = $checklist->title;
        $weddingId = $checklist->wedding_id;
        $checklist->delete();

        ActivityLog::record(
            'Checklist',
            'deleted',
            "Removed checklist task: {$title}",
            $weddingId,
        );

        return back()->with('success', 'Checklist item removed.');
    }
}
