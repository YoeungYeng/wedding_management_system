import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description: string;
    action?: ReactNode;
    className?: string;
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    className = '',
}: EmptyStateProps) {
    return (
        <Card className={`border-dashed ${className}`}>
            <CardContent className="flex flex-col items-center justify-center p-8 sm:p-12 text-center">
                <div className="rounded-2xl bg-muted p-3 mb-3 text-muted-foreground/60">
                    <Icon className="size-8" />
                </div>
                <h3 className="text-base font-semibold text-foreground mb-1">
                    {title}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mb-4">
                    {description}
                </p>
                {action && <div>{action}</div>}
            </CardContent>
        </Card>
    );
}

