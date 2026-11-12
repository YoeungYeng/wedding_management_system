import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    icon?: LucideIcon;
    action?: ReactNode;
}

export function PageHeader({ title, subtitle, icon: Icon, action }: PageHeaderProps) {
    return (
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                    {Icon && <Icon className="size-6 text-primary shrink-0" />}
                    <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
                        {title}
                    </h1>
                </div>
                {subtitle && (
                    <p className="text-sm text-muted-foreground">
                        {subtitle}
                    </p>
                )}
            </div>

            {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
        </div>
    );
}

