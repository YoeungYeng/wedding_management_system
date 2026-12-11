<?php

namespace App\Http\Requests;

use App\Models\ServiceBooking;
use App\Models\Wedding;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreServiceBookingRequest extends FormRequest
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
            'service_package_id' => ['required', 'integer', 'exists:service_packages,id'],
            'booking_date' => ['required', 'date'],
            'status' => ['sometimes', Rule::in(['pending', 'confirmed', 'completed', 'cancelled'])],
            'agreed_price_usd' => ['required', 'numeric', 'min:0'],
            'agreed_price_khr' => ['required', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * Prevent double-booking the same service package on the same date.
     */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $wedding = Wedding::current();
            $packageId = $this->integer('service_package_id');
            $bookingDate = (string) $this->input('booking_date');
            $status = (string) ($this->input('status') ?: 'pending');

            if ($status === 'cancelled') {
                return;
            }

            /** @var ServiceBooking|null $existingBooking */
            $existingBooking = $this->route('booking');

            $conflictExists = ServiceBooking::where('wedding_id', $wedding->id)
                ->where('service_package_id', $packageId)
                ->whereDate('booking_date', $bookingDate)
                ->whereIn('status', ['pending', 'confirmed', 'completed'])
                ->when($existingBooking !== null, function ($query) use ($existingBooking): void {
                    $query->where('id', '!=', $existingBooking->id);
                })
                ->exists();

            if ($conflictExists) {
                $validator->errors()->add(
                    'booking_date',
                    'កញ្ចប់សេវាកម្មនេះត្រូវបានកក់រួចហើយនៅថ្ងៃនេះ (This service package is already booked on the selected date).'
                );
            }
        });
    }
}
