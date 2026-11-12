import { CheckCircle2, Clock, UserCheck, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface StatusBadgeProps {
    status: 'pending' | 'confirmed' | 'declined' | 'attended' | string;
    showIcon?: boolean;
    className?: string;
}

export function StatusBadge({ status, showIcon = true, className = '' }: StatusBadgeProps) {
    switch (status) {
        case 'confirmed':
            return (
                <Badge
                    variant="default"
                    className={`bg-emerald-600 hover:bg-emerald-700 text-white gap-1 capitalize text-xs ${className}`}
                >
                    {showIcon && <UserCheck className="size-3" />}
                    <span>Confirmed</span>
                </Badge>
            );

        case 'attended':
            return (
                <Badge
                    variant="outline"
                    className={`border-blue-500 text-blue-700 dark:text-blue-400 gap-1 capitalize text-xs ${className}`}
                >
                    {showIcon && <CheckCircle2 className="size-3 text-blue-600" />}
                    <span>Attended</span>
                </Badge>
            );

        case 'declined':
            return (
                <Badge
                    variant="destructive"
                    className={`gap-1 capitalize text-xs ${className}`}
                >
                    {showIcon && <XCircle className="size-3" />}
                    <span>Declined</span>
                </Badge>
            );

        case 'pending':
        default:
            return (
                <Badge
                    variant="secondary"
                    className={`gap-1 capitalize text-xs text-muted-foreground ${className}`}
                >
                    {showIcon && <Clock className="size-3 text-amber-500" />}
                    <span>Pending</span>
                </Badge>
            );
    }
}

