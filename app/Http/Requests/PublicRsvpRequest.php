<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PublicRsvpRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'full_name' => ['required', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'invitation_code' => ['nullable', 'string', 'max:20'],
            'attendance_status' => ['required', Rule::in(['confirmed', 'declined'])],
            'guest_count' => ['required', 'integer', 'min:0', 'max:10'],
            'wishes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
