import { Head, useForm } from '@inertiajs/react';
import {
    Calendar,
    ExternalLink,
    Heart,
    MapPin,
    Phone,
    Save,
    Upload,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/wedding';
import type { Wedding } from '@/types';

interface WeddingEditProps {
    wedding: Wedding;
}

function normalizeDateInput(dateValue?: string | null): string {
    if (!dateValue) {
        return '';
    }
    return dateValue.slice(0, 10);
}

export default function WeddingEdit({ wedding }: WeddingEditProps) {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const { data, setData, post, processing, errors } = useForm<{
        _method: 'put';
        groom_name: string;
        bride_name: string;
        wedding_date: string;
        location: string;
        venue_address: string;
        venue_map_url: string;
        story: string;
        contact_phone: string;
        banner_file: File | null;
        remove_banner: boolean;
    }>({
        _method: 'put',
        groom_name: wedding.groom_name || '',
        bride_name: wedding.bride_name || '',
        wedding_date: normalizeDateInput(wedding.wedding_date),
        location: wedding.location || '',
        venue_address: wedding.venue_address || '',
        venue_map_url: wedding.venue_map_url || '',
        story: wedding.story || '',
        contact_phone: wedding.contact_phone || '',
        banner_file: null,
        remove_banner: false,
    });

    useEffect(() => {
        return () => {
            if (localPreviewUrl) {
                URL.revokeObjectURL(localPreviewUrl);
            }
        };
    }, [localPreviewUrl]);

    const currentBannerPreview = data.remove_banner
        ? null
        : localPreviewUrl || wedding.banner_image || null;

    const handleFileSelect = (file: File | null) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            toast.error(
                'Please select a valid image file (JPG, PNG, WEBP, GIF).',
            );
            return;
        }
        if (localPreviewUrl) {
            URL.revokeObjectURL(localPreviewUrl);
        }
        setLocalPreviewUrl(URL.createObjectURL(file));
        setData('banner_file', file);
        setData('remove_banner', false);
    };

    const handleRemoveBanner = () => {
        if (localPreviewUrl) {
            URL.revokeObjectURL(localPreviewUrl);
            setLocalPreviewUrl(null);
        }
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        setData('banner_file', null);
        setData('remove_banner', true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/wedding/${wedding.id}`, {
            forceFormData: true,
            onSuccess: () => {
                setData('banner_file', null);
                setData('remove_banner', false);
                if (localPreviewUrl) {
                    URL.revokeObjectURL(localPreviewUrl);
                    setLocalPreviewUrl(null);
                }
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            },
        });
    };

    return (
        <>
            <Head title="Wedding Information Settings" />

            <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 p-4 md:p-5">
                <PageHeader
                    title="Wedding Information"
                    subtitle="Configure couple names, event date, venue details, and digital invitation · ព័ត៌មានអាពាហ៍ពិពាហ៍"
                    icon={Heart}
                    action={
                        <Button
                            asChild
                            variant="outline"
                            className="rounded-xl"
                        >
                            <a
                                href={`/invitation/${wedding.slug}`}
                                target="_blank"
                                rel="noreferrer"
                            >
                                <ExternalLink className="mr-1.5 size-4" />
                                View Invitation
                            </a>
                        </Button>
                    }
                />

                <form
                    onSubmit={handleSubmit}
                    className="grid items-start gap-4 lg:grid-cols-12"
                >
                    {/* Left Form Card */}
                    <Card className="gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs lg:col-span-8">
                        <CardHeader className="border-b border-border/60 bg-muted/20 px-5 py-3.5">
                            <CardTitle className="flex items-center gap-2 text-base font-bold">
                                <Heart className="size-4.5 fill-rose-500 text-rose-500" />
                                <span>Couple &amp; Event Details</span>
                            </CardTitle>
                            <CardDescription className="text-xs sm:text-sm">
                                This information is shown on the public
                                invitation and administration reports.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 p-5">
                            {/* Couple Names */}
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="groom_name">
                                        Groom's Name (ឈ្មោះកូនកំឡោះ){' '}
                                        <span className="text-rose-500">*</span>
                                    </Label>
                                    <Input
                                        id="groom_name"
                                        value={data.groom_name}
                                        onChange={(e) =>
                                            setData(
                                                'groom_name',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="e.g. សុខ ដារ៉ា (Sok Dara)"
                                        className="h-10 rounded-xl"
                                        required
                                    />
                                    {errors.groom_name && (
                                        <p className="text-xs text-destructive">
                                            {errors.groom_name}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="bride_name">
                                        Bride's Name (ឈ្មោះកូនក្រមុំ){' '}
                                        <span className="text-rose-500">*</span>
                                    </Label>
                                    <Input
                                        id="bride_name"
                                        value={data.bride_name}
                                        onChange={(e) =>
                                            setData(
                                                'bride_name',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="e.g. ជា សុភា (Chea Sophea)"
                                        className="h-10 rounded-xl"
                                        required
                                    />
                                    {errors.bride_name && (
                                        <p className="text-xs text-destructive">
                                            {errors.bride_name}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Wedding Date & Contact */}
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="wedding_date">
                                        Wedding Date (កាលបរិច្ឆេទពិធី){' '}
                                        <span className="text-rose-500">*</span>
                                    </Label>
                                    <Input
                                        id="wedding_date"
                                        type="date"
                                        value={data.wedding_date}
                                        onChange={(e) =>
                                            setData(
                                                'wedding_date',
                                                e.target.value,
                                            )
                                        }
                                        className="h-10 rounded-xl"
                                        required
                                    />
                                    {errors.wedding_date && (
                                        <p className="text-xs text-destructive">
                                            {errors.wedding_date}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="contact_phone">
                                        Contact Phone Numbers (លេខទូរស័ព្ទទំនាក់ទំនង)
                                    </Label>
                                    <Input
                                        id="contact_phone"
                                        value={data.contact_phone}
                                        onChange={(e) =>
                                            setData(
                                                'contact_phone',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="e.g. 012 345 678 / 098 765 432"
                                        className="h-10 rounded-xl"
                                    />
                                    {errors.contact_phone && (
                                        <p className="text-xs text-destructive">
                                            {errors.contact_phone}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Venue & Location */}
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="location">
                                        Venue / Reception Hall (ទីតាំងប្រារព្ធពិធី){' '}
                                        <span className="text-rose-500">*</span>
                                    </Label>
                                    <Input
                                        id="location"
                                        value={data.location}
                                        onChange={(e) =>
                                            setData('location', e.target.value)
                                        }
                                        placeholder="e.g. The Premier Centre Sen Sok"
                                        className="h-10 rounded-xl"
                                        required
                                    />
                                    {errors.location && (
                                        <p className="text-xs text-destructive">
                                            {errors.location}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="venue_map_url">
                                        Google Maps Link (តំណភ្ជាប់ផែនទី)
                                    </Label>
                                    <Input
                                        id="venue_map_url"
                                        value={data.venue_map_url}
                                        onChange={(e) =>
                                            setData(
                                                'venue_map_url',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="https://maps.google.com/?q=..."
                                        className="h-10 rounded-xl"
                                    />
                                    {errors.venue_map_url && (
                                        <p className="text-xs text-destructive">
                                            {errors.venue_map_url}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="venue_address">
                                    Full Address (អាសយដ្ឋានពេញលេញ)
                                </Label>
                                <Input
                                    id="venue_address"
                                    value={data.venue_address}
                                    onChange={(e) =>
                                        setData('venue_address', e.target.value)
                                    }
                                    placeholder="e.g. Street 1003, Sangkat Phnom Penh Thmey, Khan Sen Sok, Phnom Penh"
                                    className="h-10 rounded-xl"
                                />
                                {errors.venue_address && (
                                    <p className="text-xs text-destructive">
                                        {errors.venue_address}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="story">
                                    Love Story / Greeting Note (រឿងរ៉ាវស្នេហា
                                    ឬសារស្វាគមន៍)
                                </Label>
                                <textarea
                                    id="story"
                                    rows={3}
                                    value={data.story}
                                    onChange={(e) =>
                                        setData('story', e.target.value)
                                    }
                                    className="w-full rounded-xl border border-input bg-transparent px-3.5 py-2.5 text-sm shadow-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                    placeholder="Write your greeting or story for guests..."
                                />
                                {errors.story && (
                                    <p className="text-xs text-destructive">
                                        {errors.story}
                                    </p>
                                )}
                            </div>

                            {/* Local Banner Image Upload (replaces URL input) */}
                            <div className="space-y-1.5">
                                <Label htmlFor="banner_file">
                                    Cover / Hero Banner Image (បង្ហោះរូបភាព Banner
                                    ពីម៉ាស៊ីន)
                                </Label>

                                <input
                                    ref={fileInputRef}
                                    id="banner_file"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    className="sr-only"
                                    onChange={(e) =>
                                        handleFileSelect(
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                />

                                {currentBannerPreview ? (
                                    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/25 p-3 sm:flex-row sm:items-center">
                                        <div className="aspect-16/9 w-full shrink-0 overflow-hidden rounded-xl border border-border/70 bg-muted sm:w-44">
                                            <img
                                                src={currentBannerPreview}
                                                alt="Selected banner"
                                                className="size-full object-cover"
                                            />
                                        </div>
                                        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                            <div className="min-w-0">
                                                <div className="truncate text-sm font-semibold text-foreground">
                                                    {data.banner_file
                                                        ? data.banner_file.name
                                                        : 'Current Banner Image'}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {data.banner_file
                                                        ? `${(data.banner_file.size / 1024 / 1024).toFixed(2)} MB • Ready to save`
                                                        : 'Upload a new image from your computer to replace'}
                                                </div>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-1.5">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="rounded-xl"
                                                    onClick={() =>
                                                        fileInputRef.current?.click()
                                                    }
                                                >
                                                    <Upload className="mr-1.5 size-3.5" />
                                                    Change
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                    onClick={handleRemoveBanner}
                                                    aria-label="Remove banner image"
                                                >
                                                    <X className="size-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            setIsDragging(true);
                                        }}
                                        onDragLeave={() => setIsDragging(false)}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            setIsDragging(false);
                                            handleFileSelect(
                                                e.dataTransfer.files?.[0] ??
                                                    null,
                                            );
                                        }}
                                        className={`flex w-full flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed px-4 py-6 text-center transition ${
                                            isDragging
                                                ? 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/20'
                                                : 'border-border/80 bg-muted/20 hover:border-rose-300 hover:bg-muted/40'
                                        }`}
                                    >
                                        <div className="flex size-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                                            <Upload className="size-5" />
                                        </div>
                                        <div className="text-sm font-semibold text-foreground">
                                            Click to upload banner image from
                                            computer
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            JPG, PNG, WEBP, GIF (Max 5MB)
                                        </div>
                                    </button>
                                )}

                                {errors.banner_file && (
                                    <p className="text-xs text-destructive">
                                        {errors.banner_file}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end border-t border-border/60 pt-4">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="min-w-36 rounded-xl bg-rose-600 text-white shadow-xs hover:bg-rose-700"
                                >
                                    <Save className="mr-2 size-4" />
                                    {processing ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Right Live Invitation Preview Card */}
                    <Card className="gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs lg:col-span-4">
                        <CardHeader className="border-b border-border/60 bg-muted/20 px-5 py-3.5">
                            <CardTitle className="text-base font-bold">
                                Invitation Live Preview
                            </CardTitle>
                            <CardDescription className="text-xs sm:text-sm">
                                មើលគំរូព័ត៌មានធៀបការឌីជីថល
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 p-5">
                            {currentBannerPreview ? (
                                <div className="aspect-16/9 w-full overflow-hidden rounded-xl border border-border/70 bg-muted">
                                    <img
                                        src={currentBannerPreview}
                                        alt="Wedding banner preview"
                                        className="size-full object-cover"
                                    />
                                </div>
                            ) : (
                                <div className="flex aspect-16/9 w-full items-center justify-center rounded-xl border border-dashed border-border bg-gradient-to-br from-rose-50 to-amber-50 text-xs font-medium text-muted-foreground dark:from-rose-950/30 dark:to-zinc-900">
                                    No custom banner image set
                                </div>
                            )}

                            <div className="rounded-xl border border-rose-200/70 bg-gradient-to-br from-rose-50/70 via-white to-amber-50/60 p-4 text-center dark:border-rose-500/20 dark:from-zinc-900 dark:to-rose-950/20">
                                <div className="text-xs font-semibold tracking-wider text-rose-600 uppercase dark:text-rose-400">
                                    សិរីសួស្តីអាពាហ៍ពិពាហ៍
                                </div>
                                <div className="mt-1.5 font-serif text-xl font-extrabold text-[#4A1220] dark:text-amber-50">
                                    {data.groom_name || 'Groom'} &amp;{' '}
                                    {data.bride_name || 'Bride'}
                                </div>
                                <div className="mt-3 space-y-1.5 text-left text-xs text-muted-foreground sm:text-sm">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="size-4 shrink-0 text-rose-500" />
                                        <span>
                                            {data.wedding_date || 'Not set'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin className="size-4 shrink-0 text-amber-500" />
                                        <span>
                                            {data.location || 'Not set'}
                                        </span>
                                    </div>
                                    {data.contact_phone && (
                                        <div className="flex items-center gap-2">
                                            <Phone className="size-4 shrink-0 text-emerald-600" />
                                            <span>{data.contact_phone}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </>
    );
}

WeddingEdit.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Wedding Details',
            href: '/wedding',
        },
    ],
};
