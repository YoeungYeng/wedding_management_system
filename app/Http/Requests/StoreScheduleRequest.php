<?php

namespace App\Http\Requests;

use App\Models\Schedule;
use App\Models\Wedding;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'start_time' => ['required', 'string', 'max:20'],
            'end_time' => ['nullable', 'string', 'max:20'],
            'location' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ];
    }

    /**
     * Prevent overlapping ceremony schedule time slots.
     */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $startMinutes = $this->parseTimeToMinutes((string) $this->input('start_time'));
            $endTimeInput = $this->input('end_time');
            $endMinutes = $endTimeInput !== null && $endTimeInput !== ''
                ? $this->parseTimeToMinutes((string) $endTimeInput)
                : null;

            if ($startMinutes === null) {
                return;
            }

            if ($endMinutes !== null && $endMinutes <= $startMinutes) {
                $validator->errors()->add(
                    'end_time',
                    'ម៉ោងបញ្ចប់ត្រូវតែក្រោយម៉ោងចាប់ផ្តើម (End time must be after start time).'
                );

                return;
            }

            $effectiveEnd = $endMinutes ?? ($startMinutes + 30);

            /** @var Schedule|null $currentSchedule */
            $currentSchedule = $this->route('schedule');
            $wedding = Wedding::current();

            $existingSchedules = Schedule::where('wedding_id', $wedding->id)
                ->when($currentSchedule !== null, function ($query) use ($currentSchedule): void {
                    $query->where('id', '!=', $currentSchedule->id);
                })
                ->get();

            foreach ($existingSchedules as $existing) {
                $otherStart = $this->parseTimeToMinutes((string) $existing->start_time);

                if ($otherStart === null) {
                    continue;
                }

                $otherEnd = $existing->end_time !== null && $existing->end_time !== ''
                    ? ($this->parseTimeToMinutes((string) $existing->end_time) ?? ($otherStart + 30))
                    : ($otherStart + 30);

                if ($startMinutes < $otherEnd && $otherStart < $effectiveEnd) {
                    $validator->errors()->add(
                        'start_time',
                        "ម៉ោងនេះជាន់គ្នាជាមួយកម្មវិធី «{$existing->title}» ({$existing->start_time}"
                        .($existing->end_time ? " - {$existing->end_time}" : '').') / Schedule time overlaps with an existing item.'
                    );

                    return;
                }
            }
        });
    }

    /**
     * Parse 24-hour ("07:30") or 12-hour ("07:30 AM") time string to minutes from midnight.
     */
    protected function parseTimeToMinutes(string $time): ?int
    {
        $normalized = trim($time);

        if (preg_match('/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i', $normalized, $matches) !== 1) {
            return null;
        }

        $hours = (int) $matches[1];
        $minutes = (int) $matches[2];
        $meridiem = isset($matches[3]) ? strtoupper($matches[3]) : null;

        if ($meridiem === 'PM' && $hours < 12) {
            $hours += 12;
        } elseif ($meridiem === 'AM' && $hours === 12) {
            $hours = 0;
        }

        if ($hours < 0 || $hours > 23 || $minutes < 0 || $minutes > 59) {
            return null;
        }

        return ($hours * 60) + $minutes;
    }
}
