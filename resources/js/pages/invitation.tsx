import { Head, useForm } from '@inertiajs/react';
import {
    Calendar,
    CheckCircle2,
    Clock,
    Heart,
    MapPin,
    Send,
    Sparkles,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { GalleryItem, Schedule, Wedding } from '@/types';

interface InvitationProps {
    wedding: Wedding;
    schedules: Schedule[];
    gallery: GalleryItem[];
}

export default function Invitation({
    wedding,
    schedules,
    gallery,
}: InvitationProps) {
    const [lang, setLang] = useState<'km' | 'en'>('km');
    const [lightboxImage, setLightboxImage] = useState<string | null>(null);

    // Live Countdown Timer
    const [timeLeft, setTimeLeft] = useState<{
        days: number;
        hours: number;
        minutes: number;
        seconds: number;
    }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

    useEffect(() => {
        const target = new Date(wedding.wedding_date).getTime();

        const updateTimer = () => {
            const now = new Date().getTime();
            const difference = target - now;

            if (difference > 0) {
                setTimeLeft({
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor(
                        (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
                    ),
                    minutes: Math.floor(
                        (difference % (1000 * 60 * 60)) / (1000 * 60),
                    ),
                    seconds: Math.floor((difference % (1000 * 60)) / 1000),
                });
            } else {
                setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
            }
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000);
        return () => clearInterval(interval);
    }, [wedding.wedding_date]);

    // Public RSVP Form
    const {
        data,
        setData,
        post,
        processing,
        errors,
        reset,
        recentlySuccessful,
    } = useForm({
        full_name: '',
        phone: '',
        invitation_code: '',
        attendance_status: 'confirmed' as 'confirmed' | 'declined',
        guest_count: 1,
        wishes: '',
    });

    const handleRsvpSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/invitation/${wedding.id}/rsvp`, {
            preserveScroll: true,
            onSuccess: () => {
                reset('wishes');
                toast.success(
                    lang === 'km'
                        ? 'ការឆ្លើយតប RSVP របស់អ្នកត្រូវបានបញ្ជូនដោយជោគជ័យ! សូមអរគុណ។'
                        : 'Your RSVP response has been submitted successfully! Thank you.',
                );
            },
        });
    };

    const t = {
        km: {
            title: 'សិរីសួស្តីអាពាហ៍ពិពាហ៍',
            inviteIntro:
                'យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ ឯកឧត្តម លោកជំទាវ លោក លោកស្រី អ្នកនាងកញ្ញា និងប្រិយមិត្តជិតឆ្ងាយទាំងអស់ ចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយសក្នុងពិធីរៀបអាពាហ៍ពិពាហ៍របស់យើងខ្ញុំ',
            countdownTitle: 'រាប់ថយក្រោយដល់ថ្ងៃសិរីមង្គល',
            days: 'ថ្ងៃ',
            hours: 'ម៉ោង',
            minutes: 'នាទី',
            seconds: 'វិនាទី',
            scheduleTitle: 'កាលវិភាគកម្មវិធីមង្គលការ',
            scheduleSubtitle: 'លំដាប់លំដោយនៃពិធីតាមបែបប្រពៃណីខ្មែរ និងពិធីពិសាភោជនាហារ',
            venueTitle: 'ទីតាំងប្រារព្ធពិធី',
            venueButton: 'បើកផែនទី Google Maps',
            galleryTitle: 'កម្រងរូបភាពអនុស្សាវរីយ៍',
            rsvpTitle: 'បញ្ជាក់ការចូលរួម (RSVP)',
            rsvpSubtitle: 'សូមមេត្តាឆ្លើយតបការចូលរួមដើម្បីឱ្យយើងខ្ញុំរៀបចំទទួលបដិសណ្ឋារកិច្ចបានសមរម្យ',
            fullName: 'ឈ្មោះរបស់លោកអ្នក',
            phone: 'លេខទូរស័ព្ទ',
            inviteCode: 'លេខកូដធៀបការ (ប្រសិនបើមាន)',
            attendancePrompt: 'តើលោកអ្នកអាចអញ្ជើញចូលរួមបានទេ?',
            attendingYes: 'រីករាយចូលរួម (Joyfully Accept)',
            attendingNo: 'សុំអភ័យទោស មិនអាចចូលរួម (Regretfully Decline)',
            guestCount: 'ចំនួនភ្ញៀវចូលរួម (Pax)',
            wishes: 'ពាក្យជូនពរដល់គូស្វាមីភរិយាថ្មី',
            submitRsvp: 'ផ្ញើការឆ្លើយតប RSVP',
            submitting: 'កំពុងផ្ញើ...',
            rsvpSuccess: 'ការឆ្លើយតបរបស់អ្នកត្រូវបានកត់ត្រារួចរាល់! សូមអរគុណយ៉ាងជ្រាលជ្រៅ។',
            footerText: 'ដោយក្តីគោរព និងស្រលាញ់រាប់អានដ៏ស្មោះស្ម័គ្រពីយើងខ្ញុំទាំងពីរ',
        },
        en: {
            title: 'Wedding Celebration',
            inviteIntro:
                'Together with our families, we joyfully invite you to celebrate our wedding and the beginning of our new chapter together.',
            countdownTitle: 'Countdown to the Big Day',
            days: 'Days',
            hours: 'Hours',
            minutes: 'Mins',
            seconds: 'Secs',
            scheduleTitle: 'Wedding Schedule & Program',
            scheduleSubtitle:
                'Chronological timeline of traditional ceremonies and evening reception',
            venueTitle: 'Wedding Venue & Location',
            venueButton: 'View on Google Maps',
            galleryTitle: 'Pre-Wedding Photo Gallery',
            rsvpTitle: 'RSVP Confirmation',
            rsvpSubtitle:
                'Please kindly respond to help us prepare our guest accommodations and banquet seating',
            fullName: 'Your Full Name',
            phone: 'Phone Number',
            inviteCode: 'Invitation Code (Optional)',
            attendancePrompt: 'Will you be attending?',
            attendingYes: 'Joyfully Accept',
            attendingNo: 'Regretfully Decline',
            guestCount: 'Number of Guests Attending',
            wishes: 'Blessings & Warm Wishes for the Couple',
            submitRsvp: 'Submit RSVP Confirmation',
            submitting: 'Submitting...',
            rsvpSuccess:
                'Your RSVP response has been successfully recorded! Thank you warmly.',
            footerText: 'With all our love and deepest appreciation',
        },
    }[lang];

    return (
        <div className="min-h-screen bg-stone-50 text-stone-900 selection:bg-rose-200">
            <Head
                title={`${wedding.groom_name} & ${wedding.bride_name} — Wedding Invitation`}
            />

            {/* Language Switcher Bar */}
            <header className="sticky top-0 z-50 flex items-center justify-between border-b border-stone-200/80 bg-stone-50/90 px-4 py-2.5 backdrop-blur-md">
                <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-rose-600 uppercase">
                    <Heart className="size-3.5 fill-rose-600" />
                    <span>Wedding Invitation</span>
                </div>
                <div className="flex items-center gap-1">
                    <Button
                        variant={lang === 'km' ? 'default' : 'ghost'}
                        size="sm"
                        className="h-7 px-2.5 text-xs font-medium"
                        onClick={() => setLang('km')}
                    >
                        ខ្មែរ
                    </Button>
                    <Button
                        variant={lang === 'en' ? 'default' : 'ghost'}
                        size="sm"
                        className="h-7 px-2.5 text-xs font-medium"
                        onClick={() => setLang('en')}
                    >
                        English
                    </Button>
                </div>
            </header>

            {/* Hero Section */}
            <section className="relative overflow-hidden px-4 py-16 text-center sm:py-24">
                <div className="absolute inset-0 -z-10 opacity-30">
                    <div className="absolute inset-0 bg-radial from-rose-200/60 via-amber-100/40 to-transparent" />
                </div>

                <div className="mx-auto max-w-3xl space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/70 px-4 py-1.5 text-xs font-medium text-rose-700 shadow-xs backdrop-blur-sm">
                        <Sparkles className="size-3.5 text-amber-500" />
                        <span>{t.title}</span>
                    </div>

                    <div className="space-y-3">
                        <h1 className="font-serif text-3xl font-extrabold tracking-tight text-stone-900 sm:text-5xl md:text-6xl">
                            {wedding.groom_name}
                        </h1>
                        <div className="font-serif text-2xl text-rose-600 italic sm:text-4xl">
                            &amp;
                        </div>
                        <h1 className="font-serif text-3xl font-extrabold tracking-tight text-stone-900 sm:text-5xl md:text-6xl">
                            {wedding.bride_name}
                        </h1>
                    </div>

                    <p className="mx-auto max-w-xl text-sm leading-relaxed text-stone-600 sm:text-base">
                        {t.inviteIntro}
                    </p>

                    {wedding.story && (
                        <div className="mx-auto max-w-2xl rounded-2xl border border-stone-100 bg-white/80 p-6 text-sm text-stone-600 italic shadow-xs">
                            "{wedding.story}"
                        </div>
                    )}

                    {/* Wedding Date & Venue Callout */}
                    <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-sm font-medium text-stone-700">
                        <div className="flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-4 py-2 shadow-xs">
                            <Calendar className="size-4 text-rose-500" />
                            <span>
                                {new Date(
                                    wedding.wedding_date,
                                ).toLocaleDateString(
                                    lang === 'km' ? 'km-KH' : 'en-US',
                                    {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                    },
                                )}
                            </span>
                        </div>
                        <div className="flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-4 py-2 shadow-xs">
                            <MapPin className="size-4 text-rose-500" />
                            <span>{wedding.location}</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Countdown Clock Section */}
            <section className="border-y border-rose-100 bg-rose-50/60 px-4 py-10">
                <div className="mx-auto max-w-xl space-y-4 text-center">
                    <h2 className="text-sm font-semibold tracking-wider text-rose-700 uppercase">
                        {t.countdownTitle}
                    </h2>
                    <div className="grid grid-cols-4 gap-2 sm:gap-4">
                        {[
                            { label: t.days, val: timeLeft.days },
                            { label: t.hours, val: timeLeft.hours },
                            { label: t.minutes, val: timeLeft.minutes },
                            { label: t.seconds, val: timeLeft.seconds },
                        ].map((time, idx) => (
                            <div
                                key={idx}
                                className="rounded-2xl border border-rose-200 bg-white p-3 text-center shadow-xs sm:p-4"
                            >
                                <div className="font-mono text-2xl font-extrabold text-stone-900 sm:text-4xl">
                                    {String(time.val).padStart(2, '0')}
                                </div>
                                <div className="text-[11px] font-medium tracking-wider text-stone-500 uppercase">
                                    {time.label}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Wedding Schedule Timeline */}
            <section className="px-4 py-16">
                <div className="mx-auto max-w-2xl space-y-8">
                    <div className="space-y-2 text-center">
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-widest text-rose-600 uppercase">
                            <Clock className="size-3.5" />
                            <span>Timeline</span>
                        </div>
                        <h2 className="font-serif text-2xl font-bold sm:text-3xl">
                            {t.scheduleTitle}
                        </h2>
                        <p className="text-xs text-stone-500 sm:text-sm">
                            {t.scheduleSubtitle}
                        </p>
                    </div>

                    <div className="relative ml-4 space-y-8 border-l-2 border-rose-200 pl-6 sm:ml-6">
                        {schedules.map((item) => (
                            <div key={item.id} className="group relative">
                                <div className="absolute top-1 -left-[31px] size-3.5 rounded-full border-2 border-white bg-rose-500 shadow-xs" />
                                <div className="space-y-1 rounded-xl border border-stone-200/80 bg-white p-4 shadow-xs transition hover:shadow-md sm:p-5">
                                    <div className="inline-flex items-center gap-1 font-mono text-xs font-bold text-rose-600">
                                        <Clock className="size-3" />
                                        <span>
                                            {item.start_time.substring(0, 5)}
                                            {item.end_time
                                                ? ` - ${item.end_time.substring(0, 5)}`
                                                : ''}
                                        </span>
                                    </div>
                                    <h3 className="text-base font-bold text-stone-900 sm:text-lg">
                                        {item.title}
                                    </h3>
                                    {item.description && (
                                        <p className="text-xs leading-relaxed text-stone-600 sm:text-sm">
                                            {item.description}
                                        </p>
                                    )}
                                    {item.location && (
                                        <div className="flex items-center gap-1 pt-1 text-xs text-stone-500">
                                            <MapPin className="size-3 text-rose-500" />
                                            <span>{item.location}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Venue & Google Maps Section */}
            <section className="border-y border-stone-200 bg-stone-100/80 px-4 py-16">
                <div className="mx-auto max-w-2xl space-y-6 text-center">
                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-1 text-xs font-semibold tracking-widest text-rose-600 uppercase">
                            <MapPin className="size-3.5" />
                            <span>Venue</span>
                        </div>
                        <h2 className="font-serif text-2xl font-bold sm:text-3xl">
                            {t.venueTitle}
                        </h2>
                    </div>

                    <Card className="overflow-hidden border-stone-200 shadow-sm">
                        <CardContent className="space-y-4 p-6 sm:p-8">
                            <h3 className="text-xl font-bold text-stone-900">
                                {wedding.location}
                            </h3>
                            {wedding.venue_address && (
                                <p className="mx-auto max-w-md text-sm text-stone-600">
                                    {wedding.venue_address}
                                </p>
                            )}
                            {wedding.contact_phone && (
                                <p className="text-xs text-stone-500">
                                    Tel: {wedding.contact_phone}
                                </p>
                            )}

                            {wedding.venue_map_url && (
                                <div className="pt-2">
                                    <Button
                                        asChild
                                        className="gap-2 bg-rose-600 text-white shadow-sm hover:bg-rose-700"
                                    >
                                        <a
                                            href={wedding.venue_map_url}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            <MapPin className="size-4" />
                                            {t.venueButton}
                                        </a>
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </section>

            {/* Photo Gallery Section */}
            {gallery.length > 0 && (
                <section className="px-4 py-16">
                    <div className="mx-auto max-w-4xl space-y-8">
                        <div className="space-y-2 text-center">
                            <h2 className="font-serif text-2xl font-bold sm:text-3xl">
                                {t.galleryTitle}
                            </h2>
                            <p className="text-xs text-stone-500 sm:text-sm">
                                Moments of our journey
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
                            {gallery.map((photo) => (
                                <div
                                    key={photo.id}
                                    onClick={() =>
                                        setLightboxImage(photo.image_path)
                                    }
                                    className="group relative aspect-4/3 cursor-pointer overflow-hidden rounded-xl bg-stone-200 shadow-xs"
                                >
                                    <img
                                        src={photo.image_path}
                                        alt={photo.caption || 'Wedding moment'}
                                        className="size-full object-cover transition duration-300 group-hover:scale-105"
                                    />
                                    {photo.caption && (
                                        <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/60 via-transparent to-transparent p-3 opacity-0 transition group-hover:opacity-100">
                                            <p className="line-clamp-1 text-xs font-medium text-white">
                                                {photo.caption}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Lightbox Dialog */}
            <Dialog
                open={!!lightboxImage}
                onOpenChange={() => setLightboxImage(null)}
            >
                <DialogContent className="max-w-3xl border-none bg-black/95 p-1">
                    {lightboxImage && (
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setLightboxImage(null)}
                                className="absolute top-2 right-2 z-10 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80"
                            >
                                <X className="size-5" />
                            </button>
                            <img
                                src={lightboxImage}
                                alt="Expanded view"
                                className="max-h-[80vh] w-full rounded-md object-contain"
                            />
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* RSVP Form Section */}
            <section
                id="rsvp"
                className="border-t border-rose-100 bg-gradient-to-b from-rose-50/50 to-white px-4 py-16"
            >
                <div className="mx-auto max-w-xl space-y-8">
                    <div className="space-y-2 text-center">
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">
                            <Send className="size-3" />
                            <span>RSVP</span>
                        </div>
                        <h2 className="font-serif text-2xl font-bold sm:text-3xl">
                            {t.rsvpTitle}
                        </h2>
                        <p className="mx-auto max-w-md text-xs text-stone-600 sm:text-sm">
                            {t.rsvpSubtitle}
                        </p>
                    </div>

                    {recentlySuccessful ? (
                        <Card className="border-emerald-200 bg-emerald-50/40 p-8 text-center">
                            <CheckCircle2 className="mx-auto mb-3 size-12 text-emerald-600" />
                            <h3 className="text-lg font-bold text-emerald-900">
                                {lang === 'km' ? 'សូមអរគុណ!' : 'Thank you!'}
                            </h3>
                            <p className="mt-1 text-sm text-emerald-800">
                                {t.rsvpSuccess}
                            </p>
                        </Card>
                    ) : (
                        <Card className="border-stone-200 shadow-md">
                            <CardContent className="p-6 sm:p-8">
                                <form
                                    onSubmit={handleRsvpSubmit}
                                    className="space-y-5"
                                >
                                    <div className="space-y-1.5">
                                        <Label htmlFor="rsvp_full_name">
                                            {t.fullName}{' '}
                                            <span className="text-rose-500">
                                                *
                                            </span>
                                        </Label>
                                        <Input
                                            id="rsvp_full_name"
                                            value={data.full_name}
                                            onChange={(e) =>
                                                setData(
                                                    'full_name',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Your name"
                                            required
                                        />
                                        {errors.full_name && (
                                            <p className="text-xs text-destructive">
                                                {errors.full_name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="rsvp_phone">
                                                {t.phone}
                                            </Label>
                                            <Input
                                                id="rsvp_phone"
                                                value={data.phone}
                                                onChange={(e) =>
                                                    setData(
                                                        'phone',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="012 345 678"
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="rsvp_invite_code">
                                                {t.inviteCode}
                                            </Label>
                                            <Input
                                                id="rsvp_invite_code"
                                                value={data.invitation_code}
                                                onChange={(e) =>
                                                    setData(
                                                        'invitation_code',
                                                        e.target.value.toUpperCase(),
                                                    )
                                                }
                                                placeholder="e.g. AB12CD"
                                            />
                                        </div>
                                    </div>

                                    {/* Attendance status choice */}
                                    <div className="space-y-2">
                                        <Label>{t.attendancePrompt} *</Label>
                                        <div className="grid grid-cols-2 gap-3">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setData(
                                                        'attendance_status',
                                                        'confirmed',
                                                    )
                                                }
                                                className={`rounded-xl border p-3 text-center text-xs font-semibold transition sm:text-sm ${
                                                    data.attendance_status ===
                                                    'confirmed'
                                                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 shadow-xs'
                                                        : 'border-stone-200 bg-white hover:bg-stone-50'
                                                }`}
                                            >
                                                {t.attendingYes}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setData(
                                                        'attendance_status',
                                                        'declined',
                                                    )
                                                }
                                                className={`rounded-xl border p-3 text-center text-xs font-semibold transition sm:text-sm ${
                                                    data.attendance_status ===
                                                    'declined'
                                                        ? 'border-rose-600 bg-rose-50 text-rose-800 shadow-xs'
                                                        : 'border-stone-200 bg-white hover:bg-stone-50'
                                                }`}
                                            >
                                                {t.attendingNo}
                                            </button>
                                        </div>
                                    </div>

                                    {data.attendance_status === 'confirmed' && (
                                        <div className="space-y-1.5">
                                            <Label htmlFor="rsvp_guest_count">
                                                {t.guestCount}
                                            </Label>
                                            <Input
                                                id="rsvp_guest_count"
                                                type="number"
                                                min={1}
                                                max={10}
                                                value={data.guest_count}
                                                onChange={(e) =>
                                                    setData(
                                                        'guest_count',
                                                        Number(e.target.value),
                                                    )
                                                }
                                                required
                                            />
                                        </div>
                                    )}

                                    <div className="space-y-1.5">
                                        <Label htmlFor="rsvp_wishes">
                                            {t.wishes}
                                        </Label>
                                        <textarea
                                            id="rsvp_wishes"
                                            rows={3}
                                            value={data.wishes}
                                            onChange={(e) =>
                                                setData(
                                                    'wishes',
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                            placeholder="Write your wishes for the new couple..."
                                        />
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full bg-rose-600 py-2.5 font-semibold text-white shadow-sm hover:bg-rose-700"
                                    >
                                        {processing
                                            ? t.submitting
                                            : t.submitRsvp}
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-stone-200 px-4 py-12 text-center text-xs text-stone-500">
                <div className="mb-2 flex items-center justify-center gap-1.5 text-rose-500">
                    <Heart className="size-4 fill-rose-500" />
                </div>
                <p className="mb-1 font-serif text-sm text-stone-700 italic">
                    {t.footerText}
                </p>
                <p className="font-semibold">
                    {wedding.groom_name} &amp; {wedding.bride_name}
                </p>
                <div className="mt-4 text-xs text-stone-400">
                    Wedding Management System • Academic Capstone Project
                </div>
            </footer>
        </div>
    );
}
