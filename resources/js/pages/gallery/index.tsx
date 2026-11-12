import { Head, router, useForm } from '@inertiajs/react';
import { Eye, EyeOff, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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

export default function GalleryIndex({ wedding, photos }: GalleryIndexProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [deletingPhoto, setDeletingPhoto] = useState<GalleryItem | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        image_path: '',
        caption: '',
        is_approved: true,
        sort_order: photos.length + 1,
    });

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/gallery', {
            onSuccess: () => {
                setIsAddOpen(false);
                reset();
                toast.success('Photo added to wedding gallery');
            },
        });
    };

    const handleToggleApproval = (photoId: number) => {
        router.patch(`/gallery/${photoId}/toggle-approval`, {}, { preserveScroll: true });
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

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Photo Gallery (FR-09)"
                    subtitle="Manage wedding photos and moderate images visible on the public invitation website."
                    icon={ImageIcon}
                    action={
                        <Button onClick={() => setIsAddOpen(true)}>
                            <Plus className="mr-1.5 size-4" />
                            Add Photo
                        </Button>
                    }
                />

                {photos.length === 0 ? (
                    <Card>
                        <CardContent className="p-12">
                            <EmptyState
                                icon={ImageIcon}
                                title="No gallery photos added yet"
                                description="Upload or link photos of pre-wedding ceremonies, engagement, or venue memories."
                                action={
                                    <Button size="sm" onClick={() => setIsAddOpen(true)}>
                                        <Plus className="mr-1.5 size-4" />
                                        Add Photo
                                    </Button>
                                }
                            />
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {photos.map((photo) => (
                            <div
                                key={photo.id}
                                className="group relative overflow-hidden rounded-xl border bg-card shadow-xs transition hover:shadow-md"
                            >
                                <div className="aspect-4/3 w-full overflow-hidden bg-muted">
                                    <img
                                        src={photo.image_path}
                                        alt={photo.caption || 'Wedding photo'}
                                        className="size-full object-cover transition duration-300 group-hover:scale-105"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src =
                                                'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80';
                                        }}
                                    />
                                </div>

                                <div className="p-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <Badge
                                            variant={photo.is_approved ? 'default' : 'secondary'}
                                            className="text-[10px]"
                                        >
                                            {photo.is_approved ? 'Approved (Public)' : 'Hidden (Private)'}
                                        </Badge>

                                        <div className="flex items-center gap-1">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="size-7"
                                                onClick={() => handleToggleApproval(photo.id)}
                                                title={photo.is_approved ? 'Hide from public' : 'Approve for public'}
                                            >
                                                {photo.is_approved ? (
                                                    <Eye className="size-3.5 text-emerald-600" />
                                                ) : (
                                                    <EyeOff className="size-3.5 text-muted-foreground" />
                                                )}
                                            </Button>

                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="size-7 text-destructive hover:text-destructive"
                                                onClick={() => setDeletingPhoto(photo)}
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        </div>
                                    </div>

                                    {photo.caption && (
                                        <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
                                            {photo.caption}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Add Photo Dialog */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Photo to Gallery</DialogTitle>
                        <DialogDescription>
                            Enter an image URL or cloud storage path.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleFormSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="image_path">
                                Image URL / Path <span className="text-rose-500">*</span>
                            </Label>
                            <Input
                                id="image_path"
                                value={data.image_path}
                                onChange={(e) => setData('image_path', e.target.value)}
                                placeholder="https://images.unsplash.com/... or /storage/photos/..."
                                required
                            />
                            {errors.image_path && (
                                <p className="text-xs text-destructive">{errors.image_path}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="caption">Caption (Optional)</Label>
                            <Input
                                id="caption"
                                value={data.caption}
                                onChange={(e) => setData('caption', e.target.value)}
                                placeholder="e.g. Pre-wedding in Siem Reap"
                            />
                        </div>

                        <DialogFooter className="pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsAddOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={processing}>
                                Save Photo
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog open={!!deletingPhoto} onOpenChange={() => setDeletingPhoto(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Photo</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this photo from the gallery?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeletingPhoto(null)}>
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

