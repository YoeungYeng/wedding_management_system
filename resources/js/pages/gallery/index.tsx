import { Head, router, useForm } from '@inertiajs/react';
import {
    Eye,
    EyeOff,
    Image as ImageIcon,
    Link2,
    Plus,
    Trash2,
    Upload,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import type { GalleryItem, Wedding } from '@/types';

interface GalleryIndexProps {
    wedding: Wedding;
    photos: GalleryItem[];
}

export default function GalleryIndex({ photos }: GalleryIndexProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [uploadMode, setUploadMode] = useState<'file' | 'url'>('file');
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [deletingPhoto, setDeletingPhoto] = useState<GalleryItem | null>(
        null,
    );
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm<{
            image: File | null;
            image_path: string;
            caption: string;
            is_approved: boolean;
            sort_order: number;
        }>({
            image: null,
            image_path: '',
            caption: '',
            is_approved: true,
            sort_order: photos.length + 1,
        });

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const clearSelectedFile = () => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl(null);
        setData('image', null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleFileSelect = (file: File | null) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            toast.error(
                'Please select a valid image file (JPG, PNG, WEBP, GIF).',
            );
            return;
        }
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl(URL.createObjectURL(file));
        setData('image', file);
        setData('image_path', '');
        clearErrors('image', 'image_path');
    };

    const closeAddDialog = (open: boolean) => {
        setIsAddOpen(open);
        if (!open) {
            clearSelectedFile();
            reset();
            clearErrors();
            setUploadMode('file');
        }
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (uploadMode === 'file' && !data.image) {
            toast.error('Please select an image from your computer.');
            return;
        }

        if (uploadMode === 'url' && !data.image_path.trim()) {
            toast.error('Please enter an image URL or path.');
            return;
        }

        post('/gallery', {
            forceFormData: true,
            onSuccess: () => {
                closeAddDialog(false);
                toast.success('Photo added to wedding gallery');
            },
        });
    };

    const handleToggleApproval = (photoId: number) => {
        router.patch(
            `/gallery/${photoId}/toggle-approval`,
            {},
            { preserveScroll: true },
        );
    };

    const handleDelete = () => {
        if (!deletingPhoto) return;
        router.delete(`/gallery/${deletingPhoto.id}`, {
            onSuccess: () => {
                setDeletingPhoto(null);
                toast.success('Photo removed from gallery');
            },
        });
    };

    return (
        <>
            <Head title="Wedding Photo Gallery" />

            <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 p-4 md:p-5">
                <PageHeader
                    title="Photo Gallery"
                    subtitle="Manage wedding photos and moderate images visible on the public invitation · កម្រងរូបភាពមង្គលការ"
                    icon={ImageIcon}
                    action={
                        <Button
                            onClick={() => setIsAddOpen(true)}
                            className="rounded-xl bg-rose-600 text-white shadow-xs hover:bg-rose-700"
                        >
                            <Plus className="mr-1.5 size-4" />
                            Add Photo
                        </Button>
                    }
                />

                {photos.length === 0 ? (
                    <EmptyState
                        icon={ImageIcon}
                        title="No gallery photos added yet"
                        description="Upload photos from your computer or add image links for the digital invitation."
                        action={
                            <Button
                                size="sm"
                                onClick={() => setIsAddOpen(true)}
                            >
                                <Plus className="mr-1.5 size-4" />
                                Add Photo
                            </Button>
                        }
                    />
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {photos.map((photo) => (
                            <div
                                key={photo.id}
                                className="group relative overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <div className="relative aspect-4/3 w-full overflow-hidden bg-muted">
                                    <img
                                        src={photo.image_path}
                                        alt={photo.caption || 'Wedding photo'}
                                        className="size-full object-cover transition duration-300 group-hover:scale-105"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src =
                                                'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80';
                                        }}
                                    />
                                    <div className="absolute top-2.5 left-2.5">
                                        <Badge
                                            variant={
                                                photo.is_approved
                                                    ? 'default'
                                                    : 'secondary'
                                            }
                                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold backdrop-blur-md ${
                                                photo.is_approved
                                                    ? 'bg-emerald-600/90 text-white'
                                                    : 'bg-background/85 text-foreground'
                                            }`}
                                        >
                                            {photo.is_approved
                                                ? 'Public'
                                                : 'Hidden'}
                                        </Badge>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-2 p-3.5">
                                    <p className="line-clamp-1 text-sm font-medium text-foreground">
                                        {photo.caption ||
                                            'Untitled wedding photo'}
                                    </p>

                                    <div className="flex shrink-0 items-center gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="size-8 rounded-lg"
                                            onClick={() =>
                                                handleToggleApproval(photo.id)
                                            }
                                            title={
                                                photo.is_approved
                                                    ? 'Hide from public'
                                                    : 'Approve for public'
                                            }
                                        >
                                            {photo.is_approved ? (
                                                <Eye className="size-4 text-emerald-600" />
                                            ) : (
                                                <EyeOff className="size-4 text-muted-foreground" />
                                            )}
                                        </Button>

                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="size-8 rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            onClick={() =>
                                                setDeletingPhoto(photo)
                                            }
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Add Photo Dialog (Local Upload + URL) */}
            <Dialog open={isAddOpen} onOpenChange={closeAddDialog}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Add Photo to Gallery</DialogTitle>
                        <DialogDescription>
                            Upload an image from your computer or paste an image
                            URL.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleFormSubmit} className="space-y-4">
                        {/* Mode Switcher */}
                        <div className="grid grid-cols-2 gap-2 rounded-xl border border-border/80 bg-muted/40 p-1">
                            <button
                                type="button"
                                onClick={() => {
                                    setUploadMode('file');
                                    setData('image_path', '');
                                    clearErrors('image_path');
                                }}
                                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition sm:text-sm ${
                                    uploadMode === 'file'
                                        ? 'bg-background text-foreground shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                <Upload className="size-3.5" />
                                <span>Upload Local (ពីម៉ាស៊ីន)</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setUploadMode('url');
                                    clearSelectedFile();
                                    clearErrors('image');
                                }}
                                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition sm:text-sm ${
                                    uploadMode === 'url'
                                        ? 'bg-background text-foreground shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                <Link2 className="size-3.5" />
                                <span>Image URL (តំណភ្ជាប់)</span>
                            </button>
                        </div>

                        {uploadMode === 'file' ? (
                            <div className="space-y-2">
                                <Label htmlFor="gallery_file">
                                    Select Image File (ជ្រើសរើសរូបភាព){' '}
                                    <span className="text-rose-500">*</span>
                                </Label>

                                <input
                                    ref={fileInputRef}
                                    id="gallery_file"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    className="sr-only"
                                    onChange={(e) =>
                                        handleFileSelect(
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                />

                                {previewUrl && data.image ? (
                                    <div className="relative overflow-hidden rounded-2xl border border-border bg-muted/30">
                                        <img
                                            src={previewUrl}
                                            alt="Selected preview"
                                            className="max-h-56 w-full object-cover"
                                        />
                                        <div className="flex items-center justify-between gap-2 border-t border-border/70 bg-background/95 px-3 py-2">
                                            <div className="min-w-0">
                                                <div className="truncate text-xs font-semibold text-foreground">
                                                    {data.image.name}
                                                </div>
                                                <div className="font-mono text-xs text-muted-foreground">
                                                    {(
                                                        data.image.size /
                                                        1024 /
                                                        1024
                                                    ).toFixed(2)}{' '}
                                                    MB
                                                </div>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-1">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        fileInputRef.current?.click()
                                                    }
                                                >
                                                    Change
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 text-destructive"
                                                    onClick={clearSelectedFile}
                                                    aria-label="Remove selected image"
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
                                        className={`flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition ${
                                            isDragging
                                                ? 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/20'
                                                : 'border-border/80 bg-muted/20 hover:border-rose-300 hover:bg-muted/40'
                                        }`}
                                    >
                                        <div className="flex size-11 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                                            <Upload className="size-5" />
                                        </div>
                                        <div className="text-sm font-semibold text-foreground">
                                            Click to browse or drag &amp; drop
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            JPG, PNG, WEBP, GIF (Max 5MB)
                                        </div>
                                    </button>
                                )}

                                {errors.image && (
                                    <p className="text-xs text-destructive">
                                        {errors.image}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <Label htmlFor="image_path">
                                    Image URL / Path{' '}
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                    id="image_path"
                                    value={data.image_path}
                                    onChange={(e) =>
                                        setData('image_path', e.target.value)
                                    }
                                    placeholder="https://images.unsplash.com/... or /storage/gallery/..."
                                />
                                {errors.image_path && (
                                    <p className="text-xs text-destructive">
                                        {errors.image_path}
                                    </p>
                                )}
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="caption">Caption (Optional)</Label>
                            <Input
                                id="caption"
                                value={data.caption}
                                onChange={(e) =>
                                    setData('caption', e.target.value)
                                }
                                placeholder="e.g. Pre-wedding in Siem Reap"
                            />
                        </div>

                        <DialogFooter className="pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => closeAddDialog(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="bg-rose-600 text-white hover:bg-rose-700"
                            >
                                {processing ? 'Uploading...' : 'Save Photo'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog
                open={!!deletingPhoto}
                onOpenChange={() => setDeletingPhoto(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Photo</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this photo from the
                            gallery?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeletingPhoto(null)}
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

GalleryIndex.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Photo Gallery',
            href: '/gallery',
        },
    ],
};
