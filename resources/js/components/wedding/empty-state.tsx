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
        <Card className={`gap-0 rounded-2xl border-dashed py-0 ${className}`}>
            <CardContent className="flex flex-col items-center justify-center p-8 text-center sm:p-10">
                <div className="mb-3 rounded-2xl bg-muted/80 p-3 text-muted-foreground/70 ring-1 ring-border/60 ring-inset">
                    <Icon className="size-7" />
                </div>
                <h3 className="mb-1 text-base font-semibold text-foreground">
                    {title}
                </h3>
                <p className="mb-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
                    {description}
                </p>
                {action && <div>{action}</div>}
            </CardContent>
        </Card>
    );
}
