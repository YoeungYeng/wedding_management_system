import { Head, useForm } from '@inertiajs/react';
import {
    Calendar,
    CalendarPlus,
    Camera,
    Check,
    CheckCircle2,
    ChevronsUp,
    Clock,
    Copy,
    Home,
    MapPin,
    MessageCircle,
    Phone,
    QrCode,
    Send,
    Volume2,
    VolumeX,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { GalleryItem, Schedule, Wedding, WeddingTrack } from '@/types';

interface InvitationProps {
    wedding: Wedding;
    schedules: Schedule[];
    gallery: GalleryItem[];
    activeTrack?: WeddingTrack | null;
}

const KHMER_DIGITS = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];

function toKhmerDigits(input: string | number): string {
    return String(input).replace(/\d/g, (d) => KHMER_DIGITS[Number(d)] ?? d);
}

/** Traditional Khmer Kbach Lotus & Scrollwork Divider */
function KhmerKbachDivider() {
    return (
        <svg
            viewBox="0 0 360 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="mx-auto h-6 w-64 text-[#B88620] sm:w-72"
            aria-hidden="true"
        >
            {/* Outer delicate lines */}
            <line
                x1="12"
                y1="16"
                x2="122"
                y2="16"
                stroke="#9EA889"
                strokeWidth="1"
                strokeOpacity="0.7"
            />
            <line
                x1="238"
                y1="16"
                x2="348"
                y2="16"
                stroke="#9EA889"
                strokeWidth="1"
                strokeOpacity="0.7"
            />
            {/* Left & Right Khmer Scroll Curls */}
            <path
                d="M124 16C132 16 135 9 142 9C147 9 150 12 148 15C146 18 141 17 142 13"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
            />
            <path
                d="M132 16C138 19 144 23 152 20"
                stroke="#8D9B74"
                strokeWidth="1.1"
                strokeLinecap="round"
            />
            <path
                d="M236 16C228 16 225 9 218 9C213 9 210 12 212 15C214 18 219 17 218 13"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
            />
            <path
                d="M228 16C222 19 216 23 208 20"
                stroke="#8D9B74"
                strokeWidth="1.1"
                strokeLinecap="round"
            />
            {/* Center Khmer Kbach Lotus Crown */}
            <path
                d="M180 4C183 10 187 13 196 16C187 19 183 22 180 28C177 22 173 19 164 16C173 13 177 10 180 4Z"
                fill="currentColor"
                fillOpacity="0.88"
            />
            <path
                d="M168 12C173 12 176 9 180 6C184 9 187 12 192 12"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
            />
            <circle cx="158" cy="16" r="2" fill="#8D9B74" />
            <circle cx="202" cy="16" r="2" fill="#8D9B74" />
            <circle cx="180" cy="16" r="2.2" fill="#FFFDF7" />
        </svg>
    );
}

/** Traditional Khmer Kbach Corner Filigree (ក្បាច់ជ្រុងខ្មែរ) */
function KhmerKbachCorner({ className = '' }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 84 84"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`pointer-events-none size-14 text-[#BA861E] sm:size-16 ${className}`}
            aria-hidden="true"
        >
            {/* Outer L-frame */}
            <path
                d="M6 76V18C6 11.3726 11.3726 6 18 6H76"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeOpacity="0.7"
                strokeLinecap="round"
            />
            {/* Inner delicate L-frame */}
            <path
                d="M13 68V21C13 16.5817 16.5817 13 21 13H68"
                stroke="#8E9B71"
                strokeWidth="1"
                strokeOpacity="0.6"
                strokeLinecap="round"
            />
            {/* Khmer Kbach Flame-Petal Scroll */}
            <path
                d="M18 44C18 32 24 22 36 18C28 24 26 30 28 36C30 30 34 26 44 18C34 29 30 34 26 38C22 42 20 44 18 44Z"
                fill="currentColor"
                fillOpacity="0.82"
            />
            <path
                d="M16 56C16 49 20 45 24 44C21 48 21 52 16 56Z"
                fill="#8E9B71"
                fillOpacity="0.85"
            />
            <path
                d="M56 16C49 16 45 20 44 24C48 21 52 21 56 16Z"
                fill="#8E9B71"
                fillOpacity="0.85"
            />
            <circle cx="24" cy="24" r="2.2" fill="#FFFDF7" />
        </svg>
    );
}

/** Royal Khmer Lotus Crest */
function KhmerLotusCrest() {
    return (
        <svg
            viewBox="0 0 120 56"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="mx-auto h-11 w-28 text-[#BA861E]"
            aria-hidden="true"
        >
            {/* Center spire petal */}
            <path
                d="M60 4C64.5 14 66 21 60 30C54 21 55.5 14 60 4Z"
                fill="currentColor"
                fillOpacity="0.92"
            />
            {/* Inner side petals */}
            <path
                d="M44 14C51 17 55 22 54 31C47 28 43 21 44 14Z"
                fill="currentColor"
                fillOpacity="0.72"
            />
            <path
                d="M76 14C69 17 65 22 66 31C73 28 77 21 76 14Z"
                fill="currentColor"
                fillOpacity="0.72"
            />
            {/* Outer Kbach scroll leaves */}
            <path
                d="M27 25C36 24 44 27 48 34C39 36 31 32 27 25Z"
                fill="#8E9B71"
                fillOpacity="0.85"
            />
            <path
                d="M93 25C84 24 76 27 72 34C81 36 89 32 93 25Z"
                fill="#8E9B71"
                fillOpacity="0.85"
            />
            {/* Base lotus pedestal */}
            <path
                d="M36 40C45 36 53 35 60 35C67 35 75 36 84 40C76 44 68 45 60 45C52 45 44 44 36 40Z"
                stroke="currentColor"
                strokeWidth="1.4"
                fill="#F7F8F2"
            />
            <circle cx="60" cy="40" r="2.2" fill="currentColor" />
            <circle
                cx="20"
                cy="36"
                r="1.8"
                fill="currentColor"
                fillOpacity="0.7"
            />
            <circle
                cx="100"
                cy="36"
                r="1.8"
                fill="currentColor"
                fillOpacity="0.7"
            />
        </svg>
    );
}

function BotanicalCornerTopRight() {
    return (
        <svg
            viewBox="0 0 260 220"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="pointer-events-none fixed top-0 right-0 z-0 h-44 w-52 opacity-50 sm:h-56 sm:w-64"
            aria-hidden="true"
        >
            <path
                d="M250 -10C215 28 190 58 145 78"
                stroke="#8D9B74"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
            <ellipse
                cx="206"
                cy="26"
                rx="18"
                ry="7"
                transform="rotate(-24 206 26)"
                fill="#B7C2A3"
            />
            <ellipse
                cx="176"
                cy="42"
                rx="16"
                ry="6.5"
                transform="rotate(-48 176 42)"
                fill="#CAD4B8"
            />
            <ellipse
                cx="152"
                cy="74"
                rx="15"
                ry="6"
                transform="rotate(-12 152 74)"
                fill="#A7B590"
            />
            <ellipse
                cx="228"
                cy="58"
                rx="17"
                ry="6.5"
                transform="rotate(18 228 58)"
                fill="#C4CEB2"
            />
            <circle cx="236" cy="94" r="14" fill="#E8EEF2" fillOpacity="0.85" />
            <circle cx="236" cy="94" r="5" fill="#D5A64A" fillOpacity="0.7" />
        </svg>
    );
}

function BotanicalCornerBottomLeft() {
    return (
        <svg
            viewBox="0 0 240 240"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="pointer-events-none fixed bottom-0 left-0 z-0 h-48 w-48 opacity-55 sm:h-60 sm:w-60"
            aria-hidden="true"
        >
            <path
                d="M12 245C36 188 54 148 92 108"
                stroke="#7E8E63"
                strokeWidth="1.6"
                strokeLinecap="round"
            />
            <ellipse
                cx="48"
                cy="184"
                rx="18"
                ry="7"
                transform="rotate(32 48 184)"
                fill="#AEB998"
            />
            <ellipse
                cx="66"
                cy="150"
                rx="16"
                ry="6.5"
                transform="rotate(12 66 150)"
                fill="#C3CEB0"
            />
            <ellipse
                cx="88"
                cy="118"
                rx="15"
                ry="6"
                transform="rotate(42 88 118)"
                fill="#9AA982"
            />
            <circle cx="38" cy="212" r="18" fill="#DCE7EE" fillOpacity="0.9" />
            <circle cx="38" cy="212" r="6" fill="#C9983A" fillOpacity="0.85" />
            <circle cx="72" cy="222" r="13" fill="#E7D8BE" fillOpacity="0.8" />
        </svg>
    );
}

export default function Invitation({
    wedding,
    schedules,
    gallery,
    activeTrack,
}: InvitationProps) {
    const [lang, setLang] = useState<'km' | 'en'>('km');
    const [activeDock, setActiveDock] = useState<string>('home');
    const [lightboxImage, setLightboxImage] = useState<string | null>(null);
    const [isInfoOpen, setIsInfoOpen] = useState(false);
    const [copiedLink, setCopiedLink] = useState(false);
    const [isMusicPlaying, setIsMusicPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const userPausedRef = useRef(false);

    // Wedding background music with browser-safe first-interaction unlock
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio || !activeTrack) {
            setIsMusicPlaying(false);
            return;
        }

        audio.volume = Math.max(
            0,
            Math.min(1, (activeTrack.volume ?? 55) / 100),
        );

        if (!activeTrack.autoplay) {
            return;
        }

        const tryPlay = () => {
            if (userPausedRef.current) return;
            void audio
                .play()
                .then(() => {
                    setIsMusicPlaying(true);
                })
                .catch(() => {
                    setIsMusicPlaying(false);
                });
        };

        tryPlay();

        const handleFirstInteraction = () => {
            if (!userPausedRef.current && audio.paused) {
                tryPlay();
            }
        };

        window.addEventListener('pointerdown', handleFirstInteraction, {
            once: true,
            passive: true,
        });
        window.addEventListener('keydown', handleFirstInteraction, {
            once: true,
            passive: true,
        });

        return () => {
            window.removeEventListener('pointerdown', handleFirstInteraction);
            window.removeEventListener('keydown', handleFirstInteraction);
            audio.pause();
        };
    }, [activeTrack]);

    const toggleMusic = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (audio.paused) {
            userPausedRef.current = false;
            void audio
                .play()
                .then(() => setIsMusicPlaying(true))
                .catch(() => setIsMusicPlaying(false));
        } else {
            userPausedRef.current = true;
            audio.pause();
            setIsMusicPlaying(false);
        }
    };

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

    const handleAddToCalendar = () => {
        const dt = wedding.wedding_date.replaceAll('-', '');
        const title = `${wedding.groom_name} & ${wedding.bride_name} Wedding`;
        const location = wedding.venue_address
            ? `${wedding.location}, ${wedding.venue_address}`
            : wedding.location;
        const ics = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Wedding Management System//KM//EN',
            'BEGIN:VEVENT',
            `DTSTART;VALUE=DATE:${dt}`,
            `SUMMARY:${title}`,
            `LOCATION:${location}`,
            `DESCRIPTION:Wedding Celebration of ${wedding.groom_name} & ${wedding.bride_name}`,
            'END:VEVENT',
            'END:VCALENDAR',
        ].join('\r\n');

        const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${wedding.slug || 'wedding'}-invitation.ics`;
        link.click();
        URL.revokeObjectURL(url);
        toast.success(
            lang === 'km'
                ? 'បានទាញយកឯកសារប្រតិទិនរួចរាល់!'
                : 'Calendar event downloaded!',
        );
    };

    const scrollToSection = (id: string) => {
        setActiveDock(id);
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const scrollToTop = () => {
        setActiveDock('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCopyInvitationUrl = () => {
        const shareUrl = window.location.href;
        void navigator.clipboard.writeText(shareUrl);
        setCopiedLink(true);
        toast.success(
            lang === 'km'
                ? 'បានចម្លងតំណភ្ជាប់ធៀបការរួចរាល់!'
                : 'Invitation link copied!',
        );
        setTimeout(() => setCopiedLink(false), 2000);
    };

    // Date parts for signature centerpiece
    const eventDate = new Date(wedding.wedding_date);
    const dayPadded = String(eventDate.getDate()).padStart(2, '0');
    const yearStr = String(eventDate.getFullYear());
    const monthKm = eventDate.toLocaleDateString('km-KH', { month: 'long' });
    const monthEn = eventDate.toLocaleDateString('en-US', { month: 'long' });
    const weekdayKm = eventDate.toLocaleDateString('km-KH', {
        weekday: 'long',
    });
    const weekdayEn = eventDate.toLocaleDateString('en-US', {
        weekday: 'long',
    });

    const t = {
        km: {
            formalHeader: 'មានកិត្តិយសសូមគោរពអញ្ជើញ',
            inviteIntro:
                'ឯកឧត្តម អ្នកឧកញ៉ា លោកជំទាវ លោក លោកស្រី អ្នកនាង កញ្ញា និង ប្រិយមិត្តអញ្ជើញចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស ដើម្បីប្រសិទ្ធិពរជ័យសិរីសួស្តី ជ័យមង្គល ក្នុងពិធីអាពាហ៍ពិពាហ៍ របស់យើងខ្ញុំទាំងពីរ។',
            monthLabel: monthKm.startsWith('ខែ') ? monthKm : `ខែ${monthKm}`,
            weekdayLabel: weekdayKm,
            dayLabel: toKhmerDigits(dayPadded),
            timeLabel: 'ម៉ោង ៥ ល្ងាច',
            yearLabel: toKhmerDigits(yearStr),
            venueSentencePrefix: 'ពិធីមង្គលការនេះប្រព្រឹត្តទៅនៅ',
            venueSentenceSuffix: 'ដោយមេត្រីភាព។ សូមអរគុណចំពោះការអញ្ជើញចូលរួមជាកិត្តិយស!',
            addCalendar: 'កត់ចូលក្នុងប្រតិទិនអ្នក',
            countdownTitle: 'រាប់ថយក្រោយដល់ថ្ងៃសិរីមង្គល',
            days: 'ថ្ងៃ',
            hours: 'ម៉ោង',
            minutes: 'នាទី',
            seconds: 'វិនាទី',
            scheduleTitle: 'កម្មវិធីសិរីមង្គលអាពាហ៍ពិពាហ៍',
            scheduleSubtitle: 'លំដាប់លំដោយនៃពិធីតាមប្រពៃណីខ្មែរ និងពិសាភោជនាហារ',
            venueTitle: 'ទីតាំងប្រារព្ធពិធី',
            venueButton: 'បើកផែនទី Google Maps',
            galleryTitle: 'កម្រងរូបភាពអនុស្សាវរីយ៍',
            rsvpTitle: 'បញ្ជាក់ការចូលរួម (RSVP)',
            rsvpSubtitle: 'សូមមេត្តាឆ្លើយតបការចូលរួមដើម្បីឱ្យយើងខ្ញុំរៀបចំទទួលបដិសណ្ឋារកិច្ចបានសមរម្យ',
            fullName: 'ឈ្មោះរបស់លោកអ្នក',
            phone: 'លេខទូរស័ព្ទ',
            inviteCode: 'លេខកូដធៀបការ (ប្រសិនបើមាន)',
            attendancePrompt: 'តើលោកអ្នកអាចអញ្ជើញចូលរួមបានទេ?',
            attendingYes: 'រីករាយចូលរួម',
            attendingNo: 'មិនអាចចូលរួម',
            guestCount: 'ចំនួនភ្ញៀវចូលរួម (នាក់)',
            wishes: 'ពាក្យជូនពរដល់គូស្វាមីភរិយាថ្មី',
            submitRsvp: 'ផ្ញើការឆ្លើយតប RSVP',
            submitting: 'កំពុងផ្ញើ...',
            rsvpSuccess: 'ការឆ្លើយតបរបស់អ្នកត្រូវបានកត់ត្រារួចរាល់! សូមអរគុណយ៉ាងជ្រាលជ្រៅ។',
            footerText: 'ដោយក្តីគោរព និងស្រលាញ់រាប់អានដ៏ស្មោះស្ម័គ្រពីយើងខ្ញុំទាំងពីរ',
            shareTitle: 'ព័ត៌មានធៀបការ & ទំនាក់ទំនង',
            shareDesc: 'ចម្លងតំណភ្ជាប់ធៀបការ ឬទាក់ទងមកកាន់គ្រួសារទាំងពីរ',
            copyLink: 'ចម្លងតំណភ្ជាប់ធៀបការ',
            copied: 'បានចម្លងរួចរាល់',
            musicPlaying: 'កំពុងចាក់ភ្លេងការ',
            musicPaused: 'ចាក់ភ្លេងការ',
        },
        en: {
            formalHeader: 'Cordially Invite You',
            inviteIntro:
                'Together with our families, we joyfully invite Your Excellencies, Ladies, Gentlemen, and dear friends to honor us with your presence and blessings at our wedding celebration.',
            monthLabel: monthEn,
            weekdayLabel: weekdayEn,
            dayLabel: dayPadded,
            timeLabel: '5:00 PM',
            yearLabel: yearStr,
            venueSentencePrefix: 'The wedding reception will be held at',
            venueSentenceSuffix:
                'With warmest regards and deepest appreciation, thank you!',
            addCalendar: 'Add to Your Calendar',
            countdownTitle: 'Countdown to Our Special Day',
            days: 'Days',
            hours: 'Hours',
            minutes: 'Mins',
            seconds: 'Secs',
            scheduleTitle: 'Wedding Day Program',
            scheduleSubtitle:
                'Chronological timeline of traditional Khmer ceremonies and evening banquet',
            venueTitle: 'Venue & Directions',
            venueButton: 'Open in Google Maps',
            galleryTitle: 'Pre-Wedding Memories',
            rsvpTitle: 'RSVP Confirmation',
            rsvpSubtitle:
                'Please kindly confirm your attendance so we can prepare seating and hospitality.',
            fullName: 'Your Full Name',
            phone: 'Phone Number',
            inviteCode: 'Invitation Code (Optional)',
            attendancePrompt: 'Will you be attending?',
            attendingYes: 'Joyfully Accept',
            attendingNo: 'Regretfully Decline',
            guestCount: 'Number of Guests',
            wishes: 'Warm Wishes for the Couple',
            submitRsvp: 'Submit RSVP Confirmation',
            submitting: 'Submitting...',
            rsvpSuccess:
                'Your RSVP has been recorded! Thank you warmly for responding.',
            footerText: 'With all our love and deepest gratitude',
            shareTitle: 'Invitation Link & Contact',
            shareDesc: 'Share this digital invitation or contact the families',
            copyLink: 'Copy Invitation Link',
            copied: 'Copied to Clipboard',
            musicPlaying: 'Wedding Music On',
            musicPaused: 'Play Wedding Music',
        },
    }[lang];

    const dockItems = [
        { id: 'home', icon: Home, label: 'Invitation' },
        { id: 'schedule', icon: Calendar, label: 'Schedule' },
        { id: 'venue', icon: MapPin, label: 'Venue' },
        { id: 'gallery', icon: Camera, label: 'Gallery' },
        { id: 'qr', icon: QrCode, label: 'Share' },
        { id: 'rsvp', icon: MessageCircle, label: 'RSVP' },
    ];

    const heroCoverImage =
        wedding.banner_image ||
        gallery[0]?.image_path ||
        '/images/khmer-wedding-login-bg.jpg';

    const desktopNavItems = dockItems.filter(
        (item) =>
            item.id !== 'qr' &&
            !(item.id === 'gallery' && gallery.length === 0),
    );

    return (
        <div
            className="relative min-h-screen overflow-x-hidden bg-[#F5F7F0] pb-20 text-[#3A4A28] selection:bg-[#D5DFB8] md:pb-8"
            style={{
                backgroundImage:
                    'radial-gradient(circle at 15% 15%, rgba(217, 229, 200, 0.55) 0%, transparent 45%), radial-gradient(circle at 85% 30%, rgba(226, 236, 238, 0.65) 0%, transparent 48%), radial-gradient(circle at 50% 80%, rgba(235, 228, 206, 0.5) 0%, transparent 50%)',
            }}
        >
            <Head
                title={`${wedding.groom_name} & ${wedding.bride_name} — Wedding Invitation`}
            />

            {/* Subtle Khmer Pka Chan (ផ្កាច័ន្ទន៍) Silk Watermark Overlay */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 z-0 opacity-[0.04]"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='56' height='56' viewBox='0 0 56 56' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M28 8L34 22L48 28L34 34L28 48L22 34L8 28L22 22L28 8Z' fill='none' stroke='%238A6818' stroke-width='1.2'/%3E%3Ccircle cx='28' cy='28' r='3.5' fill='%238A6818'/%3E%3C/svg%3E")`,
                }}
            />

            {activeTrack && (
                <audio
                    ref={audioRef}
                    src={activeTrack.audio_path}
                    loop
                    preload="auto"
                />
            )}

            {/* Soft Botanical Corners */}
            <BotanicalCornerTopRight />
            <BotanicalCornerBottomLeft />

            {/* Responsive Top Bar: Minimal on Mobile, Full Navigation on Desktop */}
            <header className="sticky top-0 z-40 mx-auto flex max-w-6xl items-center justify-between gap-3 px-3 pt-2.5 pb-2 sm:px-5">
                {/* Pill Language Switcher */}
                <div className="inline-flex items-center gap-2 rounded-full border border-[#D4DFBE] bg-white/90 px-3 py-1.5 shadow-sm backdrop-blur-md">
                    <button
                        type="button"
                        onClick={() => setLang('km')}
                        className={`text-xs font-bold transition-colors sm:text-sm ${
                            lang === 'km'
                                ? 'text-[#4E6132]'
                                : 'text-stone-400 hover:text-stone-600'
                        }`}
                    >
                        ខ្មែរ
                    </button>
                    <button
                        type="button"
                        onClick={() => setLang(lang === 'km' ? 'en' : 'km')}
                        aria-label="Toggle language between Khmer and English"
                        className="relative h-5 w-9 rounded-full bg-[#DCE4CA] p-0.5 transition-colors"
                    >
                        <span
                            className={`block size-4 rounded-full bg-[#6E7E49] shadow-xs transition-transform duration-200 ${
                                lang === 'en'
                                    ? 'translate-x-4'
                                    : 'translate-x-0'
                            }`}
                        />
                    </button>
                    <button
                        type="button"
                        onClick={() => setLang('en')}
                        className={`text-xs font-bold transition-colors sm:text-sm ${
                            lang === 'en'
                                ? 'text-[#4E6132]'
                                : 'text-stone-400 hover:text-stone-600'
                        }`}
                    >
                        EN
                    </button>
                </div>

                {/* Desktop Center Navigation Pills */}
                <nav
                    aria-label="Desktop invitation navigation"
                    className="hidden items-center gap-1 rounded-full border border-[#D4DFBE] bg-white/90 px-2 py-1 shadow-sm backdrop-blur-md md:flex"
                >
                    {desktopNavItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeDock === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => scrollToSection(item.id)}
                                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all lg:text-sm ${
                                    isActive
                                        ? 'bg-[#6E7E49] text-white shadow-xs'
                                        : 'text-[#4E6132] hover:bg-[#EEF3E4]'
                                }`}
                            >
                                <Icon className="size-3.5" />
                                <span>{item.label}</span>
                            </button>
                        );
                    })}
                </nav>

                {/* Right Controls: Desktop Share + Audio Toggle */}
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setIsInfoOpen(true)}
                        aria-label="Share invitation"
                        className="hidden items-center gap-1.5 rounded-full border border-[#D4DFBE] bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#4E6132] shadow-sm backdrop-blur-md transition hover:bg-[#EEF3E4] md:inline-flex"
                    >
                        <QrCode className="size-3.5" />
                        <span>Share</span>
                    </button>

                    {activeTrack && (
                        <button
                            type="button"
                            onClick={toggleMusic}
                            aria-label={
                                isMusicPlaying ? t.musicPlaying : t.musicPaused
                            }
                            title={`${activeTrack.title} — ${
                                isMusicPlaying ? t.musicPlaying : t.musicPaused
                            }`}
                            className={`flex h-10 items-center justify-center gap-2 rounded-full border px-2.5 shadow-sm backdrop-blur-md transition-all hover:scale-105 active:scale-95 md:px-3.5 ${
                                isMusicPlaying
                                    ? 'border-rose-300 bg-rose-100/95 text-rose-600 ring-4 ring-rose-200/40'
                                    : 'border-rose-200/80 bg-rose-50/90 text-rose-500'
                            }`}
                        >
                            {isMusicPlaying ? (
                                <Volume2 className="size-4.5 animate-pulse" />
                            ) : (
                                <VolumeX className="size-4.5" />
                            )}
                            <span className="hidden text-xs font-semibold md:inline">
                                {isMusicPlaying
                                    ? t.musicPlaying
                                    : t.musicPaused}
                            </span>
                        </button>
                    )}
                </div>
            </header>

            <main className="relative z-10 mx-auto max-w-6xl space-y-6 px-3 pt-1 sm:px-5">
                {/* SECTION 1: Mobile Single-Card Hero / Desktop Two-Column Spread */}
                <section
                    id="home"
                    className="grid scroll-mt-16 items-stretch gap-5 lg:grid-cols-12"
                >
                    {/* Left: Traditional Khmer Kbach Invitation Card */}
                    <div className="relative flex flex-col justify-center rounded-3xl border border-[#D4DFBE] bg-white/70 px-4 py-6 text-center shadow-[0_18px_45px_-18px_rgba(74,93,49,0.16)] backdrop-blur-xs sm:px-8 sm:py-7 lg:col-span-7">
                        {/* 4 Traditional Khmer Kbach Corner Ornaments */}
                        <KhmerKbachCorner className="absolute top-1.5 left-1.5 size-11 sm:size-13" />
                        <KhmerKbachCorner className="absolute top-1.5 right-1.5 size-11 scale-x-[-1] sm:size-13" />
                        <KhmerKbachCorner className="absolute bottom-1.5 left-1.5 size-11 scale-y-[-1] sm:size-13" />
                        <KhmerKbachCorner className="absolute right-1.5 bottom-1.5 size-11 scale-[-1] sm:size-13" />

                        <div className="relative z-10 mx-auto max-w-xl space-y-3.5">
                            {/* Top Royal Khmer Lotus Crest */}
                            <KhmerLotusCrest />

                            {/* Gold Calligraphy Formal Header */}
                            <div className="space-y-1">
                                <h2 className="font-moul text-lg leading-relaxed tracking-wide text-[#BA861E] sm:text-2xl">
                                    {t.formalHeader}
                                </h2>
                                <KhmerKbachDivider />
                            </div>

                            {/* Couple Names */}
                            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5">
                                <span className="font-serif text-xl font-extrabold tracking-tight text-[#43552B] sm:text-3xl">
                                    {wedding.groom_name}
                                </span>
                                <span className="font-moul text-base text-[#BA861E] sm:text-lg">
                                    &amp;
                                </span>
                                <span className="font-serif text-xl font-extrabold tracking-tight text-[#43552B] sm:text-3xl">
                                    {wedding.bride_name}
                                </span>
                            </div>

                            {/* Formal Invitation Prose */}
                            <p className="mx-auto max-w-xl text-sm leading-relaxed font-medium text-[#3A4A28] sm:text-base">
                                {t.inviteIntro}
                            </p>

                            {/* Signature Antique-Gold Date Centerpiece */}
                            <div className="mx-auto max-w-sm space-y-1.5 py-1">
                                <div className="font-moul text-sm text-[#BA861E] sm:text-base">
                                    {t.monthLabel}
                                </div>

                                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-4">
                                    <div className="border-y border-[#C79833]/80 py-1 text-sm font-bold text-[#BA861E] sm:text-base">
                                        {t.weekdayLabel}
                                    </div>
                                    <div className="font-moul px-2 text-3xl leading-none font-bold text-[#BA861E] sm:text-4xl">
                                        {t.dayLabel}
                                    </div>
                                    <div className="border-y border-[#C79833]/80 py-1 text-sm font-bold text-[#BA861E] sm:text-base">
                                        {t.timeLabel}
                                    </div>
                                </div>

                                <div className="font-moul text-sm text-[#BA861E] sm:text-base">
                                    {t.yearLabel}
                                </div>
                            </div>

                            {/* Venue Paragraph with Gold Highlight */}
                            <div className="mx-auto max-w-xl space-y-2 text-sm leading-relaxed text-[#3A4A28] sm:text-base">
                                <p>
                                    {t.venueSentencePrefix}{' '}
                                    <span className="font-bold text-[#B58118]">
                                        {wedding.location}
                                    </span>
                                    {wedding.venue_address && (
                                        <>
                                            {' '}
                                            <span className="font-semibold text-[#B58118]">
                                                ({wedding.venue_address})
                                            </span>
                                        </>
                                    )}{' '}
                                    {t.venueSentenceSuffix}
                                </p>

                                {wedding.story && (
                                    <p className="rounded-xl border border-[#DCE4CA] bg-white/75 px-3.5 py-2 text-sm leading-relaxed text-[#4F6138] italic">
                                        "{wedding.story}"
                                    </p>
                                )}
                            </div>

                            {/* Ornamental Khmer Kbach Plaque Button ("Add to Calendar") */}
                            <div className="pt-1">
                                <button
                                    type="button"
                                    onClick={handleAddToCalendar}
                                    className="group relative inline-flex items-center justify-center px-8 py-2.5 text-sm font-bold text-white transition-transform hover:scale-[1.03] active:scale-[0.98] sm:text-base"
                                >
                                    <svg
                                        viewBox="0 0 320 56"
                                        preserveAspectRatio="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="pointer-events-none absolute inset-0 size-full drop-shadow-md"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M20 4H300C305 14 312 22 318 28C312 34 305 42 300 52H20C15 42 8 34 2 28C8 22 15 14 20 4Z"
                                            fill="#8E9B71"
                                            stroke="#D6DFC2"
                                            strokeWidth="2"
                                        />
                                        <path
                                            d="M25 9H295C299 17 305 23 310 28C305 33 299 39 295 47H25C21 39 15 33 10 28C15 23 21 17 25 9Z"
                                            fill="none"
                                            stroke="#F5F7F0"
                                            strokeOpacity="0.65"
                                            strokeWidth="1"
                                            strokeDasharray="3 2"
                                        />
                                    </svg>
                                    <span className="relative z-10 inline-flex items-center gap-2">
                                        <CalendarPlus className="size-4" />
                                        <span>{t.addCalendar}</span>
                                    </span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Right (Desktop Only): Featured Khmer Wedding Portrait + Docked Countdown */}
                    <div className="hidden flex-col justify-between gap-4 lg:col-span-5 lg:flex">
                        <div className="relative flex-1 overflow-hidden rounded-3xl border border-[#D4DFBE] bg-white/75 p-3 shadow-sm backdrop-blur-xs">
                            <div className="relative h-full min-h-[290px] overflow-hidden rounded-2xl">
                                <img
                                    src={heroCoverImage}
                                    alt={`${wedding.groom_name} & ${wedding.bride_name}`}
                                    className="size-full object-cover"
                                />
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-5 text-white">
                                    <div className="font-moul text-sm text-amber-200">
                                        {t.formalHeader}
                                    </div>
                                    <div className="mt-1 font-serif text-xl font-bold">
                                        {wedding.groom_name} &amp;{' '}
                                        {wedding.bride_name}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-3xl border border-[#D4DFBE] bg-white/80 p-4 text-center shadow-xs backdrop-blur-xs">
                            <h3 className="font-moul mb-3 text-sm text-[#BA861E]">
                                {t.countdownTitle}
                            </h3>
                            <div className="grid grid-cols-4 gap-2">
                                {[
                                    { label: t.days, val: timeLeft.days },
                                    { label: t.hours, val: timeLeft.hours },
                                    { label: t.minutes, val: timeLeft.minutes },
                                    { label: t.seconds, val: timeLeft.seconds },
                                ].map((item, idx) => (
                                    <div
                                        key={idx}
                                        className="rounded-2xl border border-[#DCE4CA] bg-[#FAFBF7] p-2.5"
                                    >
                                        <div className="font-mono text-2xl font-extrabold text-[#43552B] tabular-nums">
                                            {lang === 'km'
                                                ? toKhmerDigits(
                                                      String(item.val).padStart(
                                                          2,
                                                          '0',
                                                      ),
                                                  )
                                                : String(item.val).padStart(
                                                      2,
                                                      '0',
                                                  )}
                                        </div>
                                        <div className="mt-0.5 text-xs font-semibold text-[#7A895F]">
                                            {item.label}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* SECTION 2: Mobile/Tablet Countdown Timer (hidden on desktop where it lives in Hero right column) */}
                <section
                    id="countdown"
                    className="scroll-mt-16 text-center lg:hidden"
                >
                    <div className="space-y-3">
                        <div className="space-y-1">
                            <h2 className="font-moul text-base text-[#BA861E] sm:text-lg">
                                {t.countdownTitle}
                            </h2>
                            <KhmerKbachDivider />
                        </div>
                        <div className="grid grid-cols-4 gap-2 sm:gap-3">
                            {[
                                { label: t.days, val: timeLeft.days },
                                { label: t.hours, val: timeLeft.hours },
                                { label: t.minutes, val: timeLeft.minutes },
                                { label: t.seconds, val: timeLeft.seconds },
                            ].map((item, idx) => (
                                <div
                                    key={idx}
                                    className="rounded-2xl border border-[#D4DFBE] bg-white/85 p-2.5 shadow-xs backdrop-blur-xs sm:p-3.5"
                                >
                                    <div className="font-mono text-xl font-extrabold text-[#43552B] tabular-nums sm:text-3xl">
                                        {lang === 'km'
                                            ? toKhmerDigits(
                                                  String(item.val).padStart(
                                                      2,
                                                      '0',
                                                  ),
                                              )
                                            : String(item.val).padStart(2, '0')}
                                    </div>
                                    <div className="mt-0.5 text-xs font-semibold text-[#7A895F] sm:text-sm">
                                        {item.label}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Row 1 on Desktop: Schedule Timeline (left) & RSVP Form (right) */}
                <div className="grid items-start gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-6">
                        {/* SECTION 3: Wedding Schedule Timeline */}
                        <section
                            id="schedule"
                            className="scroll-mt-16 space-y-4"
                        >
                            <div className="space-y-1 text-center">
                                <h2 className="font-moul text-base text-[#BA861E] sm:text-lg">
                                    {t.scheduleTitle}
                                </h2>
                                <p className="text-xs leading-relaxed text-[#57693E] sm:text-sm">
                                    {t.scheduleSubtitle}
                                </p>
                                <KhmerKbachDivider />
                            </div>

                            <div className="relative ml-2.5 space-y-3 border-l-2 border-[#C7D2AF] pl-5 sm:ml-4">
                                {schedules.map((item) => (
                                    <div key={item.id} className="relative">
                                        <div className="absolute top-3.5 -left-[27px] size-3 rounded-full border-2 border-white bg-[#B88620] shadow-xs" />
                                        <div className="space-y-1 rounded-2xl border border-[#DCE4CA] bg-white/85 p-3.5 shadow-xs backdrop-blur-xs transition hover:shadow-md">
                                            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF3E4] px-2.5 py-0.5 font-mono text-xs font-bold text-[#5A6C39]">
                                                <Clock className="size-3" />
                                                <span>
                                                    {item.start_time.substring(
                                                        0,
                                                        5,
                                                    )}
                                                    {item.end_time
                                                        ? ` - ${item.end_time.substring(0, 5)}`
                                                        : ''}
                                                </span>
                                            </div>
                                            <h3 className="pt-0.5 text-sm font-bold text-[#3A4A28] sm:text-base">
                                                {item.title}
                                            </h3>
                                            {item.description && (
                                                <p className="text-xs leading-relaxed text-[#5D6E45] sm:text-sm">
                                                    {item.description}
                                                </p>
                                            )}
                                            {item.location && (
                                                <div className="flex items-center gap-1 text-xs font-medium text-[#B58118]">
                                                    <MapPin className="size-3.5 shrink-0" />
                                                    <span>{item.location}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    <div className="lg:col-span-6">
                        {/* SECTION 6: RSVP Form */}
                        <section id="rsvp" className="scroll-mt-16 space-y-4">
                            <div className="space-y-1 text-center">
                                <h2 className="font-moul text-base text-[#BA861E] sm:text-lg">
                                    {t.rsvpTitle}
                                </h2>
                                <p className="mx-auto max-w-md text-xs leading-relaxed text-[#57693E] sm:text-sm">
                                    {t.rsvpSubtitle}
                                </p>
                                <KhmerKbachDivider />
                            </div>

                            {recentlySuccessful ? (
                                <Card className="gap-0 rounded-3xl border-[#B5C693] bg-[#EEF3E4]/80 py-0 text-center shadow-xs">
                                    <CardContent className="p-6">
                                        <CheckCircle2 className="mx-auto mb-2 size-11 text-[#6E7E49]" />
                                        <h3 className="text-base font-bold text-[#3A4A28]">
                                            {t.rsvpSuccess}
                                        </h3>
                                    </CardContent>
                                </Card>
                            ) : (
                                <Card className="gap-0 rounded-3xl border-[#D4DFBE] bg-white/90 py-0 shadow-sm backdrop-blur-xs">
                                    <CardContent className="p-4 sm:p-5">
                                        <form
                                            onSubmit={handleRsvpSubmit}
                                            className="space-y-3.5"
                                        >
                                            <div className="space-y-1">
                                                <Label
                                                    htmlFor="rsvp_full_name"
                                                    className="text-sm font-semibold text-[#3A4A28]"
                                                >
                                                    {t.fullName} *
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
                                                    placeholder="e.g. សុខ សំណាង (Sok Samnang)"
                                                    className="h-10 rounded-xl border-[#DCE4CA] bg-[#FAFBF7]"
                                                    required
                                                />
                                                {errors.full_name && (
                                                    <p className="text-xs text-destructive">
                                                        {errors.full_name}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="grid gap-3 sm:grid-cols-2">
                                                <div className="space-y-1">
                                                    <Label
                                                        htmlFor="rsvp_phone"
                                                        className="text-sm font-semibold text-[#3A4A28]"
                                                    >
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
                                                        className="h-10 rounded-xl border-[#DCE4CA] bg-[#FAFBF7]"
                                                    />
                                                </div>

                                                <div className="space-y-1">
                                                    <Label
                                                        htmlFor="rsvp_invite_code"
                                                        className="text-sm font-semibold text-[#3A4A28]"
                                                    >
                                                        {t.inviteCode}
                                                    </Label>
                                                    <Input
                                                        id="rsvp_invite_code"
                                                        value={
                                                            data.invitation_code
                                                        }
                                                        onChange={(e) =>
                                                            setData(
                                                                'invitation_code',
                                                                e.target.value.toUpperCase(),
                                                            )
                                                        }
                                                        placeholder="e.g. AB12CD"
                                                        className="h-10 rounded-xl border-[#DCE4CA] bg-[#FAFBF7]"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label className="text-sm font-semibold text-[#3A4A28]">
                                                    {t.attendancePrompt} *
                                                </Label>
                                                <div className="grid grid-cols-2 gap-2.5">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setData(
                                                                'attendance_status',
                                                                'confirmed',
                                                            )
                                                        }
                                                        className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                                                            data.attendance_status ===
                                                            'confirmed'
                                                                ? 'border-[#6E7E49] bg-[#EEF3E4] text-[#43552B] ring-2 ring-[#6E7E49]/20'
                                                                : 'border-[#DCE4CA] bg-[#FAFBF7] text-[#5D6E45] hover:bg-white'
                                                        }`}
                                                    >
                                                        ✓ {t.attendingYes}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setData(
                                                                'attendance_status',
                                                                'declined',
                                                            )
                                                        }
                                                        className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                                                            data.attendance_status ===
                                                            'declined'
                                                                ? 'border-rose-400 bg-rose-50 text-rose-700 ring-2 ring-rose-500/20'
                                                                : 'border-[#DCE4CA] bg-[#FAFBF7] text-[#5D6E45] hover:bg-white'
                                                        }`}
                                                    >
                                                        ✕ {t.attendingNo}
                                                    </button>
                                                </div>
                                            </div>

                                            {data.attendance_status ===
                                                'confirmed' && (
                                                <div className="space-y-1">
                                                    <Label
                                                        htmlFor="rsvp_guest_count"
                                                        className="text-sm font-semibold text-[#3A4A28]"
                                                    >
                                                        {t.guestCount}
                                                    </Label>
                                                    <Input
                                                        id="rsvp_guest_count"
                                                        type="number"
                                                        min={1}
                                                        max={20}
                                                        value={data.guest_count}
                                                        onChange={(e) =>
                                                            setData(
                                                                'guest_count',
                                                                Number(
                                                                    e.target
                                                                        .value,
                                                                ),
                                                            )
                                                        }
                                                        className="h-10 rounded-xl border-[#DCE4CA] bg-[#FAFBF7]"
                                                    />
                                                </div>
                                            )}

                                            <div className="space-y-1">
                                                <Label
                                                    htmlFor="rsvp_wishes"
                                                    className="text-sm font-semibold text-[#3A4A28]"
                                                >
                                                    {t.wishes}
                                                </Label>
                                                <textarea
                                                    id="rsvp_wishes"
                                                    rows={2}
                                                    value={data.wishes}
                                                    onChange={(e) =>
                                                        setData(
                                                            'wishes',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="..."
                                                    className="w-full rounded-xl border border-[#DCE4CA] bg-[#FAFBF7] px-3 py-2 text-sm shadow-xs focus-visible:ring-2 focus-visible:ring-[#6E7E49] focus-visible:outline-none"
                                                />
                                            </div>

                                            <Button
                                                type="submit"
                                                disabled={processing}
                                                className="h-10 w-full rounded-full bg-[#6E7E49] text-sm font-bold text-white shadow-sm hover:bg-[#5E6D3D] sm:text-base"
                                            >
                                                <Send className="mr-1.5 size-4" />
                                                {processing
                                                    ? t.submitting
                                                    : t.submitRsvp}
                                            </Button>
                                        </form>
                                    </CardContent>
                                </Card>
                            )}
                        </section>
                    </div>
                </div>

                {/* Row 2 on Desktop: Venue & Map + Photo Gallery side-by-side */}
                <div className="grid items-start gap-6 lg:grid-cols-12">
                    <section
                        id="venue"
                        className={`scroll-mt-16 ${gallery.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'}`}
                    >
                        <div className="relative space-y-3 rounded-3xl border border-[#D4DFBE] bg-white/85 p-5 text-center shadow-xs backdrop-blur-xs sm:p-6">
                            <KhmerKbachCorner className="absolute top-1.5 left-1.5 size-9 sm:size-10" />
                            <KhmerKbachCorner className="absolute top-1.5 right-1.5 size-9 scale-x-[-1] sm:size-10" />

                            <h2 className="font-moul text-base text-[#BA861E] sm:text-lg">
                                {t.venueTitle}
                            </h2>
                            <KhmerKbachDivider />
                            <div className="space-y-1">
                                <p className="text-base font-bold text-[#3A4A28] sm:text-lg">
                                    {wedding.location}
                                </p>
                                {wedding.venue_address && (
                                    <p className="mx-auto max-w-md text-xs leading-relaxed text-[#5D6E45] sm:text-sm">
                                        {wedding.venue_address}
                                    </p>
                                )}
                            </div>
                            {wedding.venue_map_url && (
                                <div className="pt-1">
                                    <Button
                                        asChild
                                        size="sm"
                                        className="rounded-full bg-[#6E7E49] px-5 text-white shadow-sm hover:bg-[#5E6D3D]"
                                    >
                                        <a
                                            href={wedding.venue_map_url}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            <MapPin className="mr-1.5 size-4" />
                                            {t.venueButton}
                                        </a>
                                    </Button>
                                </div>
                            )}
                        </div>
                    </section>

                    {gallery.length > 0 && (
                        <section
                            id="gallery"
                            className="scroll-mt-16 space-y-4 lg:col-span-7"
                        >
                            <div className="space-y-1 text-center">
                                <h2 className="font-moul text-base text-[#BA861E] sm:text-lg">
                                    {t.galleryTitle}
                                </h2>
                                <KhmerKbachDivider />
                            </div>

                            <div className="flex flex-wrap justify-center gap-3">
                                {gallery.map((photo) => (
                                    <button
                                        key={photo.id}
                                        type="button"
                                        onClick={() =>
                                            setLightboxImage(photo.image_path)
                                        }
                                        className="group relative aspect-square w-[calc(50%-0.375rem)] overflow-hidden rounded-2xl border border-[#D4DFBE] bg-white shadow-xs transition hover:shadow-md sm:w-44"
                                    >
                                        <img
                                            src={photo.image_path}
                                            alt={
                                                photo.caption ||
                                                'Wedding memory'
                                            }
                                            className="size-full object-cover transition duration-500 group-hover:scale-105"
                                        />
                                    </button>
                                ))}
                            </div>

                            <Dialog
                                open={!!lightboxImage}
                                onOpenChange={() => setLightboxImage(null)}
                            >
                                <DialogContent className="max-w-3xl border-none bg-black/90 p-2 text-white">
                                    {lightboxImage && (
                                        <div className="relative">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setLightboxImage(null)
                                                }
                                                className="absolute top-2 right-2 rounded-full bg-black/50 p-1.5 text-white hover:bg-black/80"
                                            >
                                                <X className="size-5" />
                                            </button>
                                            <img
                                                src={lightboxImage}
                                                alt="Pre-wedding preview"
                                                className="max-h-[85vh] w-full rounded-lg object-contain"
                                            />
                                        </div>
                                    )}
                                </DialogContent>
                            </Dialog>
                        </section>
                    )}
                </div>

                {/* Footer */}
                <footer className="space-y-1.5 pt-1 pb-2 text-center text-xs text-[#6B7A52]">
                    <KhmerKbachDivider />
                    <p className="text-sm font-medium text-[#4E6132]">
                        {t.footerText}
                    </p>
                    <p className="font-serif text-base font-bold text-[#B58118]">
                        {wedding.groom_name} &amp; {wedding.bride_name}
                    </p>
                </footer>
            </main>

            {/* Bottom Floating Navigation Dock + Scroll-to-Top Button (Responsive Mobile Only) */}
            <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 mx-auto flex max-w-2xl items-center justify-center gap-3 px-4 md:hidden">
                <nav
                    aria-label="Invitation sections"
                    className="pointer-events-auto flex items-center gap-1 rounded-full border border-[#DCE4CA] bg-white/95 px-2.5 py-1.5 shadow-xl shadow-[#3A4A28]/10 backdrop-blur-md sm:gap-2"
                >
                    {dockItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeDock === item.id;
                        const isGalleryHidden =
                            item.id === 'gallery' && gallery.length === 0;
                        if (isGalleryHidden) {
                            return null;
                        }

                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                    if (item.id === 'qr') {
                                        setIsInfoOpen(true);
                                    } else {
                                        scrollToSection(item.id);
                                    }
                                }}
                                aria-label={item.label}
                                title={item.label}
                                className={`relative flex size-10 items-center justify-center rounded-full transition-all ${
                                    isActive
                                        ? 'bg-[#6E7E49] text-white shadow-sm'
                                        : 'text-[#57693E] hover:bg-[#EEF3E4]'
                                }`}
                            >
                                <Icon className="size-4.5" />
                                {isActive && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full border-2 border-white bg-[#6E7E49]"
                                    />
                                )}
                            </button>
                        );
                    })}
                </nav>

                <button
                    type="button"
                    onClick={scrollToTop}
                    aria-label="Scroll to top"
                    className="pointer-events-auto flex size-11 shrink-0 items-center justify-center rounded-full bg-[#6E7E49] text-white shadow-lg shadow-[#3A4A28]/20 transition hover:scale-105 hover:bg-[#5E6D3D] active:scale-95"
                >
                    <ChevronsUp className="size-5" />
                </button>
            </div>

            {/* Share / Contact Modal */}
            <Dialog open={isInfoOpen} onOpenChange={setIsInfoOpen}>
                <DialogContent className="rounded-3xl border-[#DCE4CA] bg-[#FAFBF7] sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="font-moul text-lg text-[#BA861E]">
                            {t.shareTitle}
                        </DialogTitle>
                        <DialogDescription className="text-sm text-[#57693E]">
                            {t.shareDesc}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 pt-2">
                        {wedding.contact_phone && (
                            <div className="flex items-center gap-3 rounded-2xl border border-[#DCE4CA] bg-white p-3.5 text-sm text-[#3A4A28]">
                                <Phone className="size-4 shrink-0 text-[#6E7E49]" />
                                <span className="font-semibold">
                                    {wedding.contact_phone}
                                </span>
                            </div>
                        )}

                        <Button
                            type="button"
                            onClick={handleCopyInvitationUrl}
                            className="h-11 w-full rounded-full bg-[#6E7E49] text-white hover:bg-[#5E6D3D]"
                        >
                            {copiedLink ? (
                                <Check className="mr-2 size-4" />
                            ) : (
                                <Copy className="mr-2 size-4" />
                            )}
                            {copiedLink ? t.copied : t.copyLink}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
