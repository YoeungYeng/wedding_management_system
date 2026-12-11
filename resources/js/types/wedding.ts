export interface Wedding {
    id: number;
    user_id: number | null;
    groom_name: string;
    bride_name: string;
    wedding_date: string;
    location: string;
    venue_address: string | null;
    venue_map_url: string | null;
    story: string | null;
    slug: string;
    banner_image: string | null;
    budget_usd: number | string;
    budget_khr: number | string;
    contact_phone: string | null;
    created_at?: string;
    updated_at?: string;
}

export interface Guest {
    id: number;
    wedding_id: number;
    full_name: string;
    phone: string | null;
    relationship: string | null;
    status: 'pending' | 'confirmed' | 'declined' | 'attended';
    invitation_code: string | null;
    table_number: string | null;
    notes: string | null;
    created_at?: string;
    updated_at?: string;
    rsvp?: Rsvp | null;
}

export interface Rsvp {
    id: number;
    guest_id: number;
    attendance_status: 'confirmed' | 'declined';
    guest_count: number;
    wishes: string | null;
    response_date: string;
    ip_address?: string | null;
    guest?: Guest;
}

export interface Gift {
    id: number;
    wedding_id: number;
    guest_id: number | null;
    donor_name: string | null;
    resolved_donor_name?: string;
    amount: number | string;
    currency: 'USD' | 'KHR';
    received_at: string;
    notes: string | null;
    guest?: Guest | null;
}

export interface Expense {
    id: number;
    wedding_id: number;
    category: string;
    title: string;
    amount: number | string;
    paid_amount: number | string;
    payment_status: 'unpaid' | 'partial' | 'paid';
    currency: 'USD' | 'KHR';
    expense_date: string;
    due_date: string | null;
    paid_to: string | null;
    description: string | null;
}

export interface ServicePackage {
    id: number;
    name: string;
    khmer_name: string | null;
    category: string;
    provider_name: string;
    price_usd: number | string;
    price_khr: number | string;
    description: string | null;
    features: string[] | null;
    contact_phone: string | null;
    is_featured: boolean;
    is_active: boolean;
}

export interface ServiceBooking {
    id: number;
    wedding_id: number;
    service_package_id: number;
    booking_date: string;
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
    agreed_price_usd: number | string;
    agreed_price_khr: number | string;
    notes: string | null;
    booked_by: number | null;
    service_package?: ServicePackage | null;
    booker?: { id: number; name: string } | null;
}

export interface WeddingChecklist {
    id: number;
    wedding_id: number;
    title: string;
    category: string;
    due_date: string | null;
    priority: 'low' | 'medium' | 'high';
    assigned_to: string | null;
    is_completed: boolean;
    completed_at: string | null;
    notes: string | null;
}

export interface ActivityLogItem {
    id: number;
    wedding_id: number | null;
    user_id: number | null;
    module: string;
    action: string;
    description: string;
    created_at: string;
    user?: { id: number; name: string } | null;
}

export interface Schedule {
    id: number;
    wedding_id: number;
    title: string;
    description: string | null;
    start_time: string;
    end_time: string | null;
    location: string | null;
    sort_order: number;
}

export interface GalleryItem {
    id: number;
    wedding_id: number;
    image_path: string;
    caption: string | null;
    is_approved: boolean;
    sort_order: number;
    created_at?: string;
}

export interface WeddingTrack {
    id: number;
    wedding_id?: number;
    title: string;
    artist: string | null;
    audio_path: string;
    is_active?: boolean;
    autoplay: boolean;
    volume: number;
    created_at?: string;
}

export interface Permission {
    id: number;
    name: string;
    label: string;
    module: string;
}

export interface Role {
    id: number;
    name: string;
    label: string;
    description: string | null;
    is_system: boolean;
    permissions: Permission[];
    users_count?: number;
}

export interface RoleUser {
    id: number;
    name: string;
    email: string;
    role: string;
    role_id: number | null;
    role_label: string;
}
