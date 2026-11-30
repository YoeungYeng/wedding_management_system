import { Head, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    Disc3,
    Music,
    Pencil,
    Plus,
    Radio,
    Trash2,
    Upload,
    Volume2,
    X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmptyState, PageHeader } from '@/components/wedding';
import type { Wedding, WeddingTrack } from '@/types';

interface MusicIndexProps {
    wedding: Wedding;
    tracks: WeddingTrack[];
}

export default function MusicIndex({ tracks }: MusicIndexProps) {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingTrack, setEditingTrack] = useState<WeddingTrack | null>(null);
    const [deletingTrack, setDeletingTrack] = useState<WeddingTrack | null>(
        null,
    );
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm<{
            _method?: 'put';
            title: string;
            artist: string;
            audio_file: File | null;
            volume: number;
            autoplay: boolean;
            is_active: boolean;
        }>({
            title: '',
            artist: '',
            audio_file: null,
            volume: 55,
            autoplay: true,
            is_active: true,
        });

    const activeTrack = tracks.find((t) => t.is_active) ?? null;

    const openAddDialog = () => {
        setEditingTrack(null);
        reset();
        clearErrors();
        setData({
            title: '',
            artist: '',
            audio_file: null,
            volume: 55,
            autoplay: true,
            is_active: true,
        });
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        setIsFormOpen(true);
    };

    const openEditDialog = (track: WeddingTrack) => {
        setEditingTrack(track);
        clearErrors();
        setData({
            _method: 'put',
            title: track.title,
            artist: track.artist || '',
            audio_file: null,
            volume: track.volume,
            autoplay: track.autoplay,
            is_active: Boolean(track.is_active),
        });
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        setIsFormOpen(true);
    };

    const closeFormDialog = (open: boolean) => {
        setIsFormOpen(open);
        if (!open) {
            setEditingTrack(null);
            reset();
            clearErrors();
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!editingTrack && !data.audio_file) {
            toast.error('Please select an audio file from your computer.');
            return;
        }

        const url = editingTrack ? `/music/${editingTrack.id}` : '/music';

        post(url, {
            forceFormData: true,
            onSuccess: () => {
                closeFormDialog(false);
                toast.success(
                    editingTrack
                        ? 'Wedding music track updated'
                        : 'Wedding music track uploaded',
                );
            },
        });
    };

    const handleToggleActive = (track: WeddingTrack) => {
        router.patch(
            `/music/${track.id}/activate`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        track.is_active
                            ? 'Music paused on public invitation'
                            : `"${track.title}" set as active music`,
                    );
                },
            },
        );
    };

    const handleDelete = () => {
        if (!deletingTrack) return;
        router.delete(`/music/${deletingTrack.id}`, {
            onSuccess: () => {
                setDeletingTrack(null);
                toast.success('Music track removed');
            },
        });
    };

    return (
        <>
            <Head title="Wedding Music Customization" />

            <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 p-4 md:p-5">
                <PageHeader
                    title="Wedding Music Customization"
                    subtitle="Upload custom wedding songs, adjust volume & autoplay, and select the active track · កំណត់ភ្លេងការ"
                    icon={Music}
                    action={
                        <Button
                            onClick={openAddDialog}
                            className="rounded-xl bg-rose-600 text-white shadow-xs hover:bg-rose-700"
                        >
                            <Plus className="mr-1.5 size-4" />
                            Upload Wedding Music
                        </Button>
                    }
                />

                {/* Active Track Spotlight Banner */}
                <Card className="gap-0 overflow-hidden rounded-2xl border-rose-200/70 bg-gradient-to-r from-[#FFF8F6] via-white to-[#FFFBF2] py-0 shadow-xs dark:border-rose-500/20 dark:from-zinc-900 dark:via-zinc-900 dark:to-rose-950/20">
                    <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:px-5">
                        <div className="flex items-center gap-3.5">
                            <div
                                className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset ${
                                    activeTrack
                                        ? 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/25 dark:text-emerald-400'
                                        : 'bg-muted text-muted-foreground ring-border'
                                }`}
                            >
                                <Disc3
                                    className={`size-5.5 ${
                                        activeTrack ? 'animate-spin' : ''
                                    }`}
                                    style={
                                        activeTrack
                                            ? { animationDuration: '6s' }
                                            : undefined
                                    }
                                />
                            </div>
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                        Active on Public Invitation (/)
                                    </span>
                                    {activeTrack ? (
                                        <Badge
                                            variant="outline"
                                            className="rounded-full border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                                        >
                                            <Radio className="mr-1 size-3" />
                                            Live
                                        </Badge>
                                    ) : (
                                        <Badge
                                            variant="secondary"
                                            className="rounded-full text-xs"
                                        >
                                            Muted / No Active Track
                                        </Badge>
                                    )}
                                </div>
                                <div className="truncate text-base font-bold text-foreground">
                                    {activeTrack
                                        ? activeTrack.title
                                        : 'No background music active'}
                                </div>
                                {activeTrack && (
                                    <div className="text-xs text-muted-foreground sm:text-sm">
                                        {activeTrack.artist || 'Custom Audio'} •
                                        Volume {activeTrack.volume}% •{' '}
                                        {activeTrack.autoplay
                                            ? 'Autoplay enabled'
                                            : 'Manual play only'}
                                    </div>
                                )}
                            </div>
                        </div>

                        {activeTrack && (
                            <audio
                                controls
                                src={activeTrack.audio_path}
                                className="h-9 w-full sm:w-72"
                            />
                        )}
                    </CardContent>
                </Card>

                {/* Tracks Table */}
                <Card className="gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs">
                    <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 bg-muted/20 px-4 py-3 sm:px-5">
                        <div>
                            <CardTitle className="text-sm font-bold sm:text-base">
                                Wedding Music Tracks ({tracks.length})
                            </CardTitle>
                            <CardDescription className="text-xs sm:text-sm">
                                Manage uploaded songs and customize which track
                                plays on the public wedding invitation.
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="overflow-x-auto p-0">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-border/60 bg-muted/35 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                <tr>
                                    <th className="px-4 py-3 sm:px-5">
                                        Track Title &amp; Artist
                                    </th>
                                    <th className="px-4 py-3">Preview</th>
                                    <th className="px-4 py-3">Settings</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right sm:px-5">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/60">
                                {tracks.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-0">
                                            <EmptyState
                                                icon={Music}
                                                title="No wedding tracks found"
                                                description="Upload an MP3, M4A, or WAV wedding song from your computer."
                                                className="rounded-none border-0 shadow-none"
                                                action={
                                                    <Button
                                                        size="sm"
                                                        onClick={openAddDialog}
                                                    >
                                                        <Plus className="mr-1.5 size-4" />
                                                        Upload Wedding Music
                                                    </Button>
                                                }
                                            />
                                        </td>
                                    </tr>
                                ) : (
                                    tracks.map((track) => (
                                        <tr
                                            key={track.id}
                                            className="transition-colors hover:bg-muted/35"
                                        >
                                            <td className="px-4 py-3 sm:px-5">
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${
                                                            track.is_active
                                                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                                                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                                                        }`}
                                                    >
                                                        <Music className="size-4.5" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="text-sm font-semibold text-foreground sm:text-base">
                                                            {track.title}
                                                        </div>
                                                        <div className="text-xs text-muted-foreground">
                                                            {track.artist ||
                                                                'Custom Track'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <audio
                                                    controls
                                                    preload="none"
                                                    src={track.audio_path}
                                                    className="h-8 w-48 sm:w-56"
                                                />
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted/50 px-2.5 py-0.5 font-mono text-xs font-semibold">
                                                        <Volume2 className="size-3 text-muted-foreground" />
                                                        {track.volume}%
                                                    </span>
                                                    <span
                                                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                            track.autoplay
                                                                ? 'bg-amber-500/10 text-amber-800 dark:text-amber-300'
                                                                : 'bg-muted text-muted-foreground'
                                                        }`}
                                                    >
                                                        {track.autoplay
                                                            ? 'Autoplay'
                                                            : 'Manual'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant={
                                                        track.is_active
                                                            ? 'default'
                                                            : 'outline'
                                                    }
                                                    onClick={() =>
                                                        handleToggleActive(
                                                            track,
                                                        )
                                                    }
                                                    className={`h-8 rounded-full px-3 text-xs font-semibold ${
                                                        track.is_active
                                                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                                            : ''
                                                    }`}
                                                >
                                                    {track.is_active ? (
                                                        <>
                                                            <CheckCircle2 className="mr-1.5 size-3.5" />
                                                            Active
                                                        </>
                                                    ) : (
                                                        'Set Active'
                                                    )}
                                                </Button>
                                            </td>
                                            <td className="px-4 py-3 text-right sm:px-5">
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8 rounded-lg"
                                                        onClick={() =>
                                                            openEditDialog(
                                                                track,
                                                            )
                                                        }
                                                    >
                                                        <Pencil className="size-3.5" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8 rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                        onClick={() =>
                                                            setDeletingTrack(
                                                                track,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </CardContent>
                </Card>
            </div>

            {/* Add / Edit Track Dialog */}
            <Dialog open={isFormOpen} onOpenChange={closeFormDialog}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editingTrack
                                ? 'Customize Wedding Music Track'
                                : 'Upload Wedding Music Track'}
                        </DialogTitle>
                        <DialogDescription>
                            Upload an audio file from your computer and
                            customize playback settings.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="track_title">
                                Song Title (ចំណងជើងបទភ្លេង){' '}
                                <span className="text-rose-500">*</span>
                            </Label>
                            <Input
                                id="track_title"
                                value={data.title}
                                onChange={(e) =>
                                    setData('title', e.target.value)
                                }
                                placeholder="e.g. ភ្លេងការប្រពៃណីខ្មែរ (ហោមរោង)"
                                required
                            />
                            {errors.title && (
                                <p className="text-xs text-destructive">
                                    {errors.title}
                                </p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="track_artist">
                                Artist / Orchestra (អ្នកលេង ឬក្រុមតន្ត្រី)
                            </Label>
                            <Input
                                id="track_artist"
                                value={data.artist}
                                onChange={(e) =>
                                    setData('artist', e.target.value)
                                }
                                placeholder="e.g. Traditional Khmer Orchestra"
                            />
                        </div>

                        {/* Audio File Input */}
                        <div className="space-y-1.5">
                            <Label htmlFor="audio_file">
                                Audio File from Computer (MP3, M4A, WAV, OGG){' '}
                                {!editingTrack && (
                                    <span className="text-rose-500">*</span>
                                )}
                            </Label>
                            <input
                                ref={fileInputRef}
                                id="audio_file"
                                type="file"
                                accept="audio/mpeg,audio/mp4,audio/wav,audio/ogg,audio/aac,.mp3,.m4a,.wav,.ogg"
                                className="sr-only"
                                onChange={(e) => {
                                    const f = e.target.files?.[0] ?? null;
                                    setData('audio_file', f);
                                    if (f && !data.title) {
                                        setData(
                                            'title',
                                            f.name.replace(/\.[^/.]+$/, ''),
                                        );
                                    }
                                }}
                            />

                            {data.audio_file ? (
                                <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/35 px-3 py-2.5">
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <Music className="size-4.5 shrink-0 text-rose-600" />
                                        <div className="min-w-0">
                                            <div className="truncate text-sm font-semibold">
                                                {data.audio_file.name}
                                            </div>
                                            <div className="font-mono text-xs text-muted-foreground">
                                                {(
                                                    data.audio_file.size /
                                                    1024 /
                                                    1024
                                                ).toFixed(2)}{' '}
                                                MB
                                            </div>
                                        </div>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-8 text-destructive"
                                        onClick={() => {
                                            setData('audio_file', null);
                                            if (fileInputRef.current) {
                                                fileInputRef.current.value = '';
                                            }
                                        }}
                                    >
                                        <X className="size-4" />
                                    </Button>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border/80 bg-muted/20 px-4 py-4 text-sm font-semibold text-foreground transition hover:border-rose-300 hover:bg-muted/40"
                                >
                                    <Upload className="size-4 text-rose-600" />
                                    <span>
                                        {editingTrack
                                            ? 'Choose new audio file to replace (optional)'
                                            : 'Browse audio file from computer (Max 15MB)'}
                                    </span>
                                </button>
                            )}
                            {errors.audio_file && (
                                <p className="text-xs text-destructive">
                                    {errors.audio_file}
                                </p>
                            )}
                        </div>

                        {/* Volume Slider */}
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="track_volume">
                                    Default Volume (កម្រិតសម្លេង)
                                </Label>
                                <span className="font-mono text-xs font-bold text-foreground">
                                    {data.volume}%
                                </span>
                            </div>
                            <input
                                id="track_volume"
                                type="range"
                                min={0}
                                max={100}
                                step={5}
                                value={data.volume}
                                onChange={(e) =>
                                    setData('volume', Number(e.target.value))
                                }
                                className="h-2 w-full cursor-pointer accent-rose-600"
                            />
                        </div>

                        {/* Autoplay & Active Checkboxes */}
                        <div className="grid gap-3 rounded-xl border border-border/70 bg-muted/25 p-3 sm:grid-cols-2">
                            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium">
                                <Checkbox
                                    checked={data.autoplay}
                                    onCheckedChange={(checked) =>
                                        setData('autoplay', Boolean(checked))
                                    }
                                />
                                <span>Autoplay on interaction</span>
                            </label>

                            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium">
                                <Checkbox
                                    checked={data.is_active}
                                    onCheckedChange={(checked) =>
                                        setData('is_active', Boolean(checked))
                                    }
                                />
                                <span>Set as Active Track</span>
                            </label>
                        </div>

                        <DialogFooter className="pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => closeFormDialog(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="bg-rose-600 text-white hover:bg-rose-700"
                            >
                                {processing
                                    ? 'Saving...'
                                    : editingTrack
                                      ? 'Update Track'
                                      : 'Upload Track'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog
                open={!!deletingTrack}
                onOpenChange={() => setDeletingTrack(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Music Track</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to remove "
                            {deletingTrack?.title}"?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeletingTrack(null)}
                        >
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDelete}>
                            Confirm Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

MusicIndex.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Wedding Music',
            href: '/music',
        },
    ],
};
