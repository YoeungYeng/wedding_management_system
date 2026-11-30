import { Head, router } from '@inertiajs/react';
import { MessageSquare, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { EmptyState, PageHeader, StatusBadge } from '@/components/wedding';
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

export default function RsvpsIndex({ rsvps }: RsvpsIndexProps) {
    return (
        <>
            <Head title="RSVP Responses" />

            <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 p-4 md:p-5">
                <PageHeader
                    title="RSVP Responses"
                    subtitle="Review attendance confirmations, attendee headcounts, and celebratory wishes · ការឆ្លើយតបចូលរួមពីភ្ញៀវ"
                    icon={UserCheck}
                />

                <Card className="gap-0 overflow-hidden rounded-2xl border-border/80 py-0 shadow-xs">
                    <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 bg-muted/20 px-4 py-3 sm:px-5">
                        <div>
                            <CardTitle className="text-sm font-bold sm:text-base">
                                Received Responses ({rsvps.total} Total)
                            </CardTitle>
                            <CardDescription className="text-xs sm:text-sm">
                                Synchronized with guest master records.
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="overflow-x-auto p-0">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-border/60 bg-muted/35 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                <tr>
                                    <th className="px-4 py-3 sm:px-5">
                                        Guest Name
                                    </th>
                                    <th className="px-4 py-3">Phone</th>
                                    <th className="px-4 py-3">
                                        Response Status
                                    </th>
                                    <th className="px-4 py-3">Pax Count</th>
                                    <th className="px-4 py-3">
                                        Wishes &amp; Blessings
                                    </th>
                                    <th className="px-4 py-3 text-right sm:px-5">
                                        Date Responded
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/60">
                                {rsvps.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="p-0">
                                            <EmptyState
                                                icon={UserCheck}
                                                title="No RSVP responses yet"
                                                description="Responses submitted by guests via the digital invitation will appear here."
                                                className="rounded-none border-0 shadow-none"
                                            />
                                        </td>
                                    </tr>
                                ) : (
                                    rsvps.data.map((rsvp) => {
                                        const guestName =
                                            rsvp.guest?.full_name || 'Guest';
                                        return (
                                            <tr
                                                key={rsvp.id}
                                                className="transition-colors hover:bg-muted/35"
                                            >
                                                <td className="px-4 py-3 sm:px-5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex size-8.5 shrink-0 items-center justify-center rounded-full bg-rose-500/10 font-mono text-xs font-bold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                                                            {guestName
                                                                .trim()
                                                                .slice(0, 2)
                                                                .toUpperCase()}
                                                        </div>
                                                        <span className="text-sm font-semibold text-foreground sm:text-base">
                                                            {guestName}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs text-muted-foreground sm:text-sm">
                                                    {rsvp.guest?.phone || '—'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <StatusBadge
                                                        status={
                                                            rsvp.attendance_status
                                                        }
                                                    />
                                                </td>
                                                <td className="px-4 py-3 font-mono text-sm font-semibold tabular-nums">
                                                    {rsvp.attendance_status ===
                                                    'confirmed'
                                                        ? `${rsvp.guest_count} persons`
                                                        : '0'}
                                                </td>
                                                <td className="max-w-xs px-4 py-3 text-muted-foreground">
                                                    {rsvp.wishes ? (
                                                        <div className="inline-flex items-start gap-1.5 rounded-xl bg-muted/45 px-2.5 py-1.5 text-xs leading-relaxed italic sm:text-sm">
                                                            <MessageSquare className="mt-0.5 size-3.5 shrink-0 text-rose-500" />
                                                            <span>
                                                                "{rsvp.wishes}"
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        '—'
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-right text-xs text-muted-foreground sm:px-5">
                                                    {new Date(
                                                        rsvp.response_date,
                                                    ).toLocaleString('km-KH', {
                                                        dateStyle: 'medium',
                                                        timeStyle: 'short',
                                                    })}
                                                </td>
                                            </tr>
                                        );
                                    })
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
                                className="rounded-lg"
                                disabled={!link.url}
                                onClick={() =>
                                    link.url && router.visit(link.url)
                                }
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
