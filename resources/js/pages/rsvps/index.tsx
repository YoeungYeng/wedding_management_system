import { Head, router } from '@inertiajs/react';
import { CheckCircle2, MessageSquare, UserCheck, Users, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Rsvp, Wedding } from '@/types';

interface RsvpsIndexProps {
    wedding: Wedding;
    rsvps: {
        data: Rsvp[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        current_page: number;
        last_page: number;
        total: number;
    };
}

export default function RsvpsIndex({ wedding, rsvps }: RsvpsIndexProps) {
    return (
        <>
            <Head title="RSVP Responses" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">RSVP Responses (FR-05)</h1>
                    <p className="text-sm text-muted-foreground">
                        Review attendance confirmations, attendee headcounts, and celebratory wishes sent by guests.
                    </p>
                </div>

                <Card>
                    <CardHeader className="py-4">
                        <CardTitle className="text-base font-semibold">
                            Received Responses ({rsvps.total} Total)
                        </CardTitle>
                        <CardDescription>
                            Synchronized with guest master records.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground border-y">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Guest Name</th>
                                    <th className="px-4 py-3 font-medium">Phone</th>
                                    <th className="px-4 py-3 font-medium">Response Status</th>
                                    <th className="px-4 py-3 font-medium">Pax Count</th>
                                    <th className="px-4 py-3 font-medium">Wishes &amp; Blessings</th>
                                    <th className="px-4 py-3 font-medium text-right">Date Responded</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {rsvps.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="p-8 text-center text-muted-foreground">
                                            No RSVP responses submitted yet.
                                        </td>
                                    </tr>
                                ) : (
                                    rsvps.data.map((rsvp) => (
                                        <tr key={rsvp.id} className="hover:bg-muted/30">
                                            <td className="px-4 py-3.5 font-medium">
                                                {rsvp.guest?.full_name || 'Guest'}
                                            </td>
                                            <td className="px-4 py-3.5 text-muted-foreground">
                                                {rsvp.guest?.phone || '—'}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <Badge
                                                    variant={
                                                        rsvp.attendance_status === 'confirmed'
                                                            ? 'default'
                                                            : 'destructive'
                                                    }
                                                    className="capitalize"
                                                >
                                                    {rsvp.attendance_status}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3.5 font-semibold">
                                                {rsvp.attendance_status === 'confirmed'
                                                    ? `${rsvp.guest_count} persons`
                                                    : '0'}
                                            </td>
                                            <td className="px-4 py-3.5 max-w-xs text-muted-foreground">
                                                {rsvp.wishes ? (
                                                    <div className="flex items-start gap-1.5 text-xs italic">
                                                        <MessageSquare className="size-3 text-primary mt-0.5 shrink-0" />
                                                        <span>"{rsvp.wishes}"</span>
                                                    </div>
                                                ) : (
                                                    '—'
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5 text-right text-xs text-muted-foreground">
                                                {new Date(rsvp.response_date).toLocaleString('km-KH', {
                                                    dateStyle: 'medium',
                                                    timeStyle: 'short',
                                                })}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </CardContent>
                </Card>

                {/* Pagination */}
                {rsvps.last_page > 1 && (
                    <div className="flex justify-center gap-1">
                        {rsvps.links.map((link, i) => (
                            <Button
                                key={i}
                                variant={link.active ? 'default' : 'outline'}
                                size="sm"
                                disabled={!link.url}
                                onClick={() => link.url && router.visit(link.url)}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

RsvpsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'RSVP Responses',
            href: '/rsvps',
        },
    ],
};

