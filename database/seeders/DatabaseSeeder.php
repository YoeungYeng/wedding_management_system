<?php

namespace Database\Seeders;

use App\Models\Expense;
use App\Models\Gallery;
use App\Models\Gift;
use App\Models\Guest;
use App\Models\Rsvp;
use App\Models\Schedule;
use App\Models\User;
use App\Models\Wedding;
use App\Models\WeddingTrack;
use Carbon\Carbon;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(RoleAndPermissionSeeder::class);

        // 1. Create Default Admin & Organizer
        $admin = User::firstOrCreate(
            ['email' => 'admin@wedding.com'],
            [
                'name' => 'Wedding Admin',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'email_verified_at' => now(),
            ]
        );

        $defaultAdmin = config('auth.default_admin', [
            'name' => 'Yeng Yoeung',
            'email' => 'yeng.yoeung@invareiv.com.kh',
            'password' => 'password',
            'role' => 'admin',
        ]);

        User::firstOrCreate(
            ['email' => $defaultAdmin['email']],
            [
                'name' => $defaultAdmin['name'],
                'password' => Hash::make($defaultAdmin['password']),
                'role' => $defaultAdmin['role'] ?? 'admin',
                'email_verified_at' => now(),
            ]
        );

        $organizer = User::firstOrCreate(
            ['email' => 'organizer@wedding.com'],
            [
                'name' => 'Event Planner (Organizer)',
                'password' => Hash::make('password'),
                'role' => 'organizer',
                'email_verified_at' => now(),
            ]
        );

        // 2. Create Wedding Record
        $weddingDate = Carbon::now()->addDays(28)->format('Y-m-d');

        $wedding = Wedding::firstOrCreate(
            ['slug' => 'dara-and-sophea'],
            [
                'user_id' => $admin->id,
                'groom_name' => 'សុខ ដារ៉ា (Sok Dara)',
                'bride_name' => 'ជា សុភា (Chea Sophea)',
                'wedding_date' => $weddingDate,
                'location' => 'The Premier Centre Sen Sok (Building A)',
                'venue_address' => 'Street 1003, Sangkat Phnom Penh Thmey, Khan Sen Sok, Phnom Penh, Cambodia',
                'venue_map_url' => 'https://maps.google.com/?q=The+Premier+Centre+Sen+Sok',
                'story' => 'យើងទាំងពីរបានស្គាល់គ្នាតាំងពីឆ្នាំ ២០២០ ក្នុងពិធីជួបជុំការងារមួយ។ បន្ទាប់ពីឆ្លងកាត់ដំណើរជីវិត និងការស្វែងយល់ចិត្តគ្នាអស់រយៈពេល ៦ ឆ្នាំមកនេះ ឥឡូវនេះយើងសម្រេចចិត្តកសាងគ្រួសារថ្មីជាមួយគ្នា។ We are profoundly honored to share our love journey and invite our dearest friends and family to witness our sacred union.',
                'banner_image' => 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80',
                'contact_phone' => '+855 12 345 678 / +855 98 765 432',
            ]
        );

        // 3. Create Sample Schedules
        $schedules = [
            [
                'title' => 'ពិធីហែកូនកំឡោះ (Groom\'s Procession)',
                'description' => 'ការដង្ហែកូនកំឡោះ និងផ្លែឈើជំនូន ៧ គូ ទៅកាន់លំនៅដ្ឋានកូនក្រមុំ។ Traditional fruit basket parade and procession to the bride\'s residence.',
                'start_time' => '07:00:00',
                'end_time' => '08:30:00',
                'location' => 'Home Residence / Hall A',
                'sort_order' => 1,
            ],
            [
                'title' => 'ពិធីកាត់សក់បង្កក់សិរី (Hair Cutting Ceremony)',
                'description' => 'ពិធីកាត់សក់ជានិមិត្តរូបដើម្បីជម្រះឧបទ្រពចង្រៃ និងនាំមកនូវភាពត្រជាក់ត្រជុំ និងសិរីសួស្តី។ Symbolic haircutting and perfume blessing by parents and honored guests.',
                'start_time' => '08:45:00',
                'end_time' => '10:00:00',
                'location' => 'Main Ceremony Hall',
                'sort_order' => 2,
            ],
            [
                'title' => 'ពិធីចងដៃ & សំពះផ្ទឹម (Monk Blessing & Wrist Tying)',
                'description' => 'ពិធីចងដៃសូត្រមន្តប្រោះព្រំសិរីមង្គល និងសំពះផ្ទឹមក្រាបសំពះមាតាបិតា។ Sacred wrist tying with red blessing threads and bow to the parents.',
                'start_time' => '10:15:00',
                'end_time' => '11:45:00',
                'location' => 'Main Ceremony Hall',
                'sort_order' => 3,
            ],
            [
                'title' => 'ពិធីពិសាភោជនាហារថ្ងៃត្រង់ (Family Noon Lunch)',
                'description' => 'ពិសាអាហារថ្ងៃត្រង់ជាលក្ខណៈសាច់ញាតិ និងមិត្តជិតស្និទ្ធ។ Intimate noon lunch for family and close relatives.',
                'start_time' => '12:00:00',
                'end_time' => '13:30:00',
                'location' => 'VIP Dining Hall',
                'sort_order' => 4,
            ],
            [
                'title' => 'ពិធីទទួលភ្ញៀវពេលល្ងាច (Evening Reception & Dinner)',
                'description' => 'ពិធីពិសាភោជនាហារពេលល្ងាច ពិធីកាត់នំខេក ច្រៀងរាំ និងអបអរសាទរគូស្វាមីភរិយាថ្មី។ Grand evening banquet, photo booth, champagne toast, and dance celebration.',
                'start_time' => '17:30:00',
                'end_time' => '22:00:00',
                'location' => 'The Premier Centre Sen Sok (Building A)',
                'sort_order' => 5,
            ],
        ];

        foreach ($schedules as $sched) {
            Schedule::firstOrCreate(
                ['wedding_id' => $wedding->id, 'title' => $sched['title']],
                array_merge($sched, ['wedding_id' => $wedding->id])
            );
        }

        // 4. Create Sample Guests & RSVPs
        $sampleGuests = [
            [
                'full_name' => 'លោក ហេង ចាន់រិទ្ធ (Heng Chanrith)',
                'phone' => '012998877',
                'relationship' => 'Friend',
                'status' => 'confirmed',
                'table_number' => 'VIP-1',
                'rsvp' => [
                    'attendance_status' => 'confirmed',
                    'guest_count' => 2,
                    'wishes' => 'សូមជូនពរប្អូនទាំងពីរទទួលបានសុភមង្គល និងជោគជ័យគ្រប់ភារកិច្ច!',
                ],
                'gift' => ['amount' => 100.00, 'currency' => 'USD'],
            ],
            [
                'full_name' => 'អ្នកស្រី កែវ រចនា (Keo Rachana)',
                'phone' => '015334455',
                'relationship' => 'Colleague',
                'status' => 'confirmed',
                'table_number' => 'Table 5',
                'rsvp' => [
                    'attendance_status' => 'confirmed',
                    'guest_count' => 1,
                    'wishes' => 'Congratulations to both of you! Wishing you endless joy!',
                ],
                'gift' => ['amount' => 200000.00, 'currency' => 'KHR'],
            ],
            [
                'full_name' => 'លោកពូ វ៉ាន់ សុខុម (Vann Sokhom)',
                'phone' => '077112233',
                'relationship' => 'Family',
                'status' => 'confirmed',
                'table_number' => 'VIP-2',
                'rsvp' => [
                    'attendance_status' => 'confirmed',
                    'guest_count' => 4,
                    'wishes' => 'សូមឱ្យកូនក្មួយទាំងពីររកស៊ីមានបាន កូនចៅពេញផ្ទះ ត្រជាក់ត្រជុំដូចទឹកអង្គរ។',
                ],
                'gift' => ['amount' => 500.00, 'currency' => 'USD'],
            ],
            [
                'full_name' => 'កញ្ញា ម៉េង ស្រីពៅ (Meng Sreypov)',
                'phone' => '089445566',
                'relationship' => 'Bride side',
                'status' => 'pending',
                'table_number' => 'Table 8',
                'rsvp' => null,
                'gift' => null,
            ],
            [
                'full_name' => 'លោក តាំង វីរៈ (Tang Virak)',
                'phone' => '092887766',
                'relationship' => 'Groom side',
                'status' => 'declined',
                'table_number' => null,
                'rsvp' => [
                    'attendance_status' => 'declined',
                    'guest_count' => 0,
                    'wishes' => 'សុំទោសផងមិត្តភក្តិ ជាប់បេសកកម្មនៅក្រៅប្រទេស តែផ្ញើក្តីស្រលាញ់ និងអបអរសាទរពីចម្ងាយ!',
                ],
                'gift' => ['amount' => 50.00, 'currency' => 'USD'],
            ],
            [
                'full_name' => 'ឯកឧត្តម លឹម គឹមសេង (H.E. Lim Kimseng)',
                'phone' => '012000001',
                'relationship' => 'VIP',
                'status' => 'attended',
                'table_number' => 'Honor-1',
                'rsvp' => [
                    'attendance_status' => 'confirmed',
                    'guest_count' => 2,
                    'wishes' => 'សូមអបអរសាទរពិធីមង្គលការ និងជូនពរពរជ័យទាំងបួនប្រការ។',
                ],
                'gift' => ['amount' => 1000.00, 'currency' => 'USD'],
            ],
            [
                'full_name' => 'លោក ស៊ុន វាសនា (Sun Veasna)',
                'phone' => '016778899',
                'relationship' => 'Colleague',
                'status' => 'confirmed',
                'table_number' => 'Table 6',
                'rsvp' => [
                    'attendance_status' => 'confirmed',
                    'guest_count' => 2,
                    'wishes' => 'May your marriage be blessed with love and prosperity!',
                ],
                'gift' => ['amount' => 400000.00, 'currency' => 'KHR'],
            ],
        ];

        foreach ($sampleGuests as $gData) {
            $guest = Guest::updateOrCreate(
                ['wedding_id' => $wedding->id, 'full_name' => $gData['full_name']],
                [
                    'wedding_id' => $wedding->id,
                    'phone' => $gData['phone'],
                    'relationship' => $gData['relationship'],
                    'status' => $gData['status'],
                    'table_number' => $gData['table_number'],
                ]
            );

            if ($gData['rsvp']) {
                Rsvp::updateOrCreate(
                    ['guest_id' => $guest->id],
                    [
                        'attendance_status' => $gData['rsvp']['attendance_status'],
                        'guest_count' => $gData['rsvp']['guest_count'],
                        'wishes' => $gData['rsvp']['wishes'],
                        'response_date' => now()->subDays(rand(1, 5)),
                    ]
                );
            }

            if ($gData['gift']) {
                Gift::updateOrCreate(
                    ['wedding_id' => $wedding->id, 'guest_id' => $guest->id],
                    [
                        'amount' => $gData['gift']['amount'],
                        'currency' => $gData['gift']['currency'],
                        'received_at' => now()->subHours(rand(2, 48)),
                        'notes' => 'Received via ABA / Reception table',
                    ]
                );
            }
        }

        // Additional Walk-in gift (no guest link)
        Gift::firstOrCreate(
            ['wedding_id' => $wedding->id, 'donor_name' => 'ភ្ញៀវកិត្តិយសអនាមិក (Anonymous Guest)'],
            [
                'amount' => 500000.00,
                'currency' => 'KHR',
                'received_at' => now(),
                'notes' => 'Envelope received at reception box',
            ]
        );

        // 5. Create Sample Expenses (USD & KHR)
        $expenses = [
            [
                'category' => 'Venue & Catering',
                'title' => 'រៀបចំសាល និងភោជនីយដ្ឋាន ២០ តុ (Venue & 20 Banquet Tables Deposit)',
                'amount' => 3800.00,
                'currency' => 'USD',
                'expense_date' => Carbon::now()->subDays(15)->format('Y-m-d'),
                'paid_to' => 'The Premier Centre Sen Sok',
                'description' => '50% advance deposit for Building A hall rental and menu package',
            ],
            [
                'category' => 'Decoration & Flowers',
                'title' => 'ការតុបតែងផ្កាស្រស់ និងក្លោងទ្វារពិធី (Fresh Flower Backdrop & Arch)',
                'amount' => 1200.00,
                'currency' => 'USD',
                'expense_date' => Carbon::now()->subDays(10)->format('Y-m-d'),
                'paid_to' => 'Romdoul Wedding Flora',
                'description' => 'Stage floral backdrop, entrance arch, and bride bouquet',
            ],
            [
                'category' => 'Photography & Video',
                'title' => 'ថតរូប និងវីដេអូពេញមួយថ្ងៃ (Full-Day Photography & Cinematography)',
                'amount' => 950.00,
                'currency' => 'USD',
                'expense_date' => Carbon::now()->subDays(8)->format('Y-m-d'),
                'paid_to' => 'Angkor Visual Studio',
                'description' => '2 Photographers, 2 Videographers, drone footage and live streaming',
            ],
            [
                'category' => 'Attire & Makeup',
                'title' => 'ជួលឈុតប្រពៃណី និងរ៉ូបរាត្រីសមោសរ (Traditional Attire & Evening Gowns)',
                'amount' => 2400000.00,
                'currency' => 'KHR',
                'expense_date' => Carbon::now()->subDays(7)->format('Y-m-d'),
                'paid_to' => 'Tep Apsara Bridal House',
                'description' => 'Morning Khmer attire sets and evening wedding dress',
            ],
            [
                'category' => 'Invitations & Gifts',
                'title' => 'បោះពុម្ពធៀបការ និងកាដូអនុស្សាវរីយ៍ (Invitation Cards & Guest Favors)',
                'amount' => 1600000.00,
                'currency' => 'KHR',
                'expense_date' => Carbon::now()->subDays(5)->format('Y-m-d'),
                'paid_to' => 'Phnom Penh Printing House',
                'description' => '300 gold-embossed cards and aromatic candle favors',
            ],
            [
                'category' => 'Music & Entertainment',
                'title' => 'ភ្លេងបុរាណពេលព្រឹក និងតន្ត្រីសម័យពេលល្ងាច (Khmer Traditional & Live Band)',
                'amount' => 600.00,
                'currency' => 'USD',
                'expense_date' => Carbon::now()->subDays(3)->format('Y-m-d'),
                'paid_to' => 'Kinnari Music Ensemble',
                'description' => 'Morning Mahori orchestra and evening 5-piece acoustic band',
            ],
        ];

        foreach ($expenses as $exp) {
            Expense::firstOrCreate(
                ['wedding_id' => $wedding->id, 'title' => $exp['title']],
                array_merge($exp, ['wedding_id' => $wedding->id])
            );
        }

        // 6. Create Sample Gallery Photos
        $galleryPhotos = [
            [
                'image_path' => 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=80',
                'caption' => 'Pre-wedding photoshoot in Siem Reap',
                'is_approved' => true,
                'sort_order' => 1,
            ],
            [
                'image_path' => 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80',
                'caption' => 'Joyful smiles and holding hands',
                'is_approved' => true,
                'sort_order' => 2,
            ],
            [
                'image_path' => 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1000&q=80',
                'caption' => 'The engagement rings and vows',
                'is_approved' => true,
                'sort_order' => 3,
            ],
            [
                'image_path' => 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1000&q=80',
                'caption' => 'Romantic sunset walk together',
                'is_approved' => true,
                'sort_order' => 4,
            ],
            [
                'image_path' => 'https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=1000&q=80',
                'caption' => 'Celebrating with our closest circle',
                'is_approved' => true,
                'sort_order' => 5,
            ],
            [
                'image_path' => 'https://images.unsplash.com/photo-1544077960-604201fe74bc?auto=format&fit=crop&w=1000&q=80',
                'caption' => 'The beginning of our forever',
                'is_approved' => true,
                'sort_order' => 6,
            ],
        ];

        foreach ($galleryPhotos as $gPhoto) {
            Gallery::firstOrCreate(
                ['wedding_id' => $wedding->id, 'image_path' => $gPhoto['image_path']],
                array_merge($gPhoto, ['wedding_id' => $wedding->id])
            );
        }

        // 7. Create Default Wedding Music Tracks
        if (file_exists(public_path('audio/plengka.mp3'))) {
            WeddingTrack::firstOrCreate(
                ['wedding_id' => $wedding->id, 'audio_path' => '/audio/plengka.mp3'],
                [
                    'title' => 'ភ្លេងការប្រពៃណីខ្មែរ (Pleng Ka)',
                    'artist' => 'Traditional Khmer Orchestra',
                    'is_active' => true,
                    'autoplay' => true,
                    'volume' => 55,
                ]
            );
        }

        WeddingTrack::firstOrCreate(
            ['wedding_id' => $wedding->id, 'audio_path' => '/audio/khmer-wedding-melody.m4a'],
            [
                'title' => 'ភ្លេងមեղមប្រពៃណីខ្មែរ (Instrumental Melody)',
                'artist' => 'Default Ceremony Orchestra',
                'is_active' => ! file_exists(public_path('audio/plengka.mp3')),
                'autoplay' => true,
                'volume' => 55,
            ]
        );
    }
}
