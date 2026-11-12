import { Heart } from 'lucide-react';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-rose-600 text-white shadow-sm">
                <Heart className="size-4 fill-white" />
            </div>
            <div className="ml-1.5 grid flex-1 text-left text-sm">
                <span className="truncate font-semibold tracking-tight">
                    Wedding MS
                </span>
                <span className="truncate text-[10px] text-muted-foreground leading-none">
                    ប្រព័ន្ធគ្រប់គ្រងអាពាហ៍ពិពាហ៍
                </span>
            </div>
        </>
    );
}
