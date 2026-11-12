interface CurrencyDisplayProps {
    amount: number | string;
    currency?: 'USD' | 'KHR' | string;
    className?: string;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    colored?: boolean;
    type?: 'gift' | 'expense' | 'neutral';
}

export function formatCurrency(amount: number | string, currency: string = 'USD'): string {
    const num = Number(amount) || 0;
    if (currency === 'KHR') {
        return new Intl.NumberFormat('km-KH', { maximumFractionDigits: 0 }).format(num) + ' ៛';
    }
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
}

export function CurrencyDisplay({
    amount,
    currency = 'USD',
    className = '',
    size = 'md',
    colored = false,
    type = 'neutral',
}: CurrencyDisplayProps) {
    const formatted = formatCurrency(amount, currency);

    const sizeClasses = {
        sm: 'text-xs',
        md: 'text-sm font-semibold',
        lg: 'text-lg font-bold',
        xl: 'text-2xl font-extrabold',
    }[size];

    let colorClass = '';
    if (colored) {
        if (type === 'gift') {
            colorClass = 'text-emerald-700 dark:text-emerald-400';
        } else if (type === 'expense') {
            colorClass = 'text-rose-700 dark:text-rose-400';
        } else {
            const num = Number(amount) || 0;
            colorClass =
                num >= 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400';
        }
    }

    return (
        <span className={`font-mono tracking-tight ${sizeClasses} ${colorClass} ${className}`}>
            {formatted}
        </span>
    );
}

