import { Head, useForm } from '@inertiajs/react';
import { ExternalLink, Heart, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Wedding } from '@/types';

interface WeddingEditProps {
    wedding: Wedding;
}

export default function WeddingEdit({ wedding }: WeddingEditProps) {
    const { data, setData, put, processing, errors } = useForm({
        groom_name: wedding.groom_name || '',
        bride_name: wedding.bride_name || '',
        wedding_date: wedding.wedding_date || '',
        location: wedding.location || '',
        venue_address: wedding.venue_address || '',
        venue_map_url: wedding.venue_map_url || '',
        story: wedding.story || '',
        contact_phone: wedding.contact_phone || '',
        banner_image: wedding.banner_image || '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/wedding/${wedding.id}`);
    };

    return (
        <>
            <Head title="Wedding Information Settings" />

            <div className="flex flex-col gap-6 p-4 md:p-6 max-w-4xl">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Wedding Information (FR-03)</h1>
                        <p className="text-sm text-muted-foreground">
                            Configure couple names, event date, venue details, and digital invitation settings.
                        </p>
                    </div>
                    <Button asChild variant="outline">
                        <a href={`/invitation/${wedding.slug}`} target="_blank" rel="noreferrer">
                            <ExternalLink className="mr-1.5 size-4" />
                            View Invitation
                        </a>
                    </Button>
                </div>

                <form onSubmit={handleSubmit}>
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Heart className="size-5 text-rose-500 fill-rose-500" />
                                Couple &amp; Event Details
                            </CardTitle>
                            <CardDescription>
                                This information is shown on the public invitation and administration reports.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Couple Names */}
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="groom_name">
                                        Groom's Name (ឈ្មោះកូនកំឡោះ) <span className="text-rose-500">*</span>
                                    </Label>
                                    <Input
                                        id="groom_name"
                                        value={data.groom_name}
                                        onChange={(e) => setData('groom_name', e.target.value)}
                                        placeholder="e.g. សុខ ដារ៉ា (Sok Dara)"
                                        required
                                    />
                                    {errors.groom_name && (
                                        <p className="text-xs text-destructive">{errors.groom_name}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="bride_name">
                                        Bride's Name (ឈ្មោះកូនក្រមុំ) <span className="text-rose-500">*</span>
                                    </Label>
                                    <Input
                                        id="bride_name"
                                        value={data.bride_name}
                                        onChange={(e) => setData('bride_name', e.target.value)}
                                        placeholder="e.g. ជា សុភា (Chea Sophea)"
                                        required
                                    />
                                    {errors.bride_name && (
                                        <p className="text-xs text-destructive">{errors.bride_name}</p>
                                    )}
                                </div>
                            </div>

                            {/* Wedding Date & Contact */}
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="wedding_date">
                                        Wedding Date (កាលបរិច្ឆេទពិធី) <span className="text-rose-500">*</span>
                                    </Label>
                                    <Input
                                        id="wedding_date"
                                        type="date"
                                        value={data.wedding_date}
                                        onChange={(e) => setData('wedding_date', e.target.value)}
                                        required
                                    />
                                    {errors.wedding_date && (
                                        <p className="text-xs text-destructive">{errors.wedding_date}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="contact_phone">
                                        Contact Phone Numbers (លេខទូរស័ព្ទទំនាក់ទំនង)
                                    </Label>
                                    <Input
                                        id="contact_phone"
                                        value={data.contact_phone}
                                        onChange={(e) => setData('contact_phone', e.target.value)}
                                        placeholder="e.g. 012 345 678 / 098 765 432"
                                    />
                                    {errors.contact_phone && (
                                        <p className="text-xs text-destructive">{errors.contact_phone}</p>
                                    )}
                                </div>
                            </div>

                            {/* Venue & Location */}
                            <div className="space-y-2">
                                <Label htmlFor="location">
                                    Venue / Reception Hall (ទីតាំងប្រារព្ធពិធី) <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                    id="location"
                                    value={data.location}
                                    onChange={(e) => setData('location', e.target.value)}
                                    placeholder="e.g. The Premier Centre Sen Sok (Building A)"
                                    required
                                />
                                {errors.location && (
                                    <p className="text-xs text-destructive">{errors.location}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="venue_address">
                                    Full Address (អាសយដ្ឋានពេញលេញ)
                                </Label>
                                <Input
                                    id="venue_address"
                                    value={data.venue_address}
                                    onChange={(e) => setData('venue_address', e.target.value)}
                                    placeholder="e.g. Street 1003, Sangkat Phnom Penh Thmey, Khan Sen Sok, Phnom Penh"
                                />
                                {errors.venue_address && (
                                    <p className="text-xs text-destructive">{errors.venue_address}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="venue_map_url">
                                    Google Maps Link (តំណភ្ជាប់ផែនទី Google Maps)
                                </Label>
                                <Input
                                    id="venue_map_url"
                                    value={data.venue_map_url}
                                    onChange={(e) => setData('venue_map_url', e.target.value)}
                                    placeholder="https://maps.google.com/?q=..."
                                />
                                {errors.venue_map_url && (
                                    <p className="text-xs text-destructive">{errors.venue_map_url}</p>
                                )}
                            </div>

                            {/* Story & Banner */}
                            <div className="space-y-2">
                                <Label htmlFor="story">
                                    Love Story / Greeting Note (រឿងរ៉ាវស្នេហា ឬសារស្វាគមន៍)
                                </Label>
                                <textarea
                                    id="story"
                                    rows={4}
                                    value={data.story}
                                    onChange={(e) => setData('story', e.target.value)}
                                    className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                    placeholder="Write your greeting or story for guests..."
                                />
                                {errors.story && (
                                    <p className="text-xs text-destructive">{errors.story}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="banner_image">
                                    Cover / Hero Banner Image URL (តំណភ្ជាប់រូបភាព Banner)
                                </Label>
                                <Input
                                    id="banner_image"
                                    value={data.banner_image}
                                    onChange={(e) => setData('banner_image', e.target.value)}
                                    placeholder="https://images.unsplash.com/..."
                                />
                                {errors.banner_image && (
                                    <p className="text-xs text-destructive">{errors.banner_image}</p>
                                )}
                            </div>

                            <div className="flex justify-end pt-4">
                                <Button type="submit" disabled={processing} className="min-w-32">
                                    <Save className="mr-2 size-4" />
                                    {processing ? 'Saving...' : 'Save Changes'}
                                </Button>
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

