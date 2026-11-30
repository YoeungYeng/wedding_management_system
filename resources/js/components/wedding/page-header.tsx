import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    icon?: LucideIcon;
    action?: ReactNode;
}

export function PageHeader({
    title,
    subtitle,
    icon: Icon,
    action,
}: PageHeaderProps) {
    return (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border/70 bg-card/90 px-5 py-4 shadow-2xs sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5 sm:items-center">
                {Icon && (
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/20 ring-inset dark:bg-rose-500/15 dark:text-rose-400">
                        <Icon className="size-5.5" />
                    </div>
                )}
                <div className="space-y-0.5">
                    <h1 className="font-sans text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="text-sm leading-relaxed text-muted-foreground">
                            {subtitle}
                        </p>
                    )}
                </div>
            </div>

            {action && (
                <div className="flex shrink-0 items-center gap-2">{action}</div>
            )}
        </div>
    );
}
