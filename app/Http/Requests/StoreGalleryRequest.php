<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreGalleryRequest extends FormRequest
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
            'image' => ['nullable', 'required_without:image_path', 'image', 'mimes:jpeg,png,jpg,webp,gif', 'max:5120'],
            'image_path' => ['nullable', 'required_without:image', 'string', 'max:1000'],
            'caption' => ['nullable', 'string', 'max:255'],
            'is_approved' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ];
    }
}
