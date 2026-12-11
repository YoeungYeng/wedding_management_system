import { CheckCircle2, Clock, UserCheck, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface StatusBadgeProps {
    status: string;
    showIcon?: boolean;
    className?: string;
}

export function StatusBadge({
    status,
    showIcon = true,
    className = '',
}: StatusBadgeProps) {
    switch (status) {
        case 'confirmed':
            return (
                <Badge
                    variant="outline"
                    className={`gap-1.5 rounded-full border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 capitalize dark:text-emerald-300 ${className}`}
                >
                    {showIcon && <UserCheck className="size-3" />}
                    <span>Confirmed</span>
                </Badge>
            );

        case 'attended':
            return (
                <Badge
                    variant="outline"
                    className={`gap-1.5 rounded-full border-blue-500/25 bg-blue-500/10 px-2.5 py-0.5 text-xs font-semibold text-blue-700 capitalize dark:text-blue-300 ${className}`}
                >
                    {showIcon && <CheckCircle2 className="size-3" />}
                    <span>Attended</span>
                </Badge>
            );

        case 'paid':
        case 'completed':
            return (
                <Badge
                    variant="outline"
                    className={`gap-1.5 rounded-full border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 capitalize dark:text-emerald-300 ${className}`}
                >
                    {showIcon && <CheckCircle2 className="size-3" />}
                    <span>{status}</span>
                </Badge>
            );

        case 'partial':
            return (
                <Badge
                    variant="outline"
                    className={`gap-1.5 rounded-full border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-800 capitalize dark:text-amber-300 ${className}`}
                >
                    {showIcon && <Clock className="size-3" />}
                    <span>Partial</span>
                </Badge>
            );

        case 'unpaid':
        case 'cancelled':
        case 'declined':
            return (
                <Badge
                    variant="outline"
                    className={`gap-1.5 rounded-full border-rose-500/25 bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-700 capitalize dark:text-rose-300 ${className}`}
                >
                    {showIcon && <XCircle className="size-3" />}
                    <span>{status}</span>
                </Badge>
            );

        case 'pending':
        default:
            return (
                <Badge
                    variant="outline"
                    className={`gap-1.5 rounded-full border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-800 capitalize dark:text-amber-300 ${className}`}
                >
                    {showIcon && <Clock className="size-3" />}
                    <span>Pending</span>
                </Badge>
            );
    }
}
