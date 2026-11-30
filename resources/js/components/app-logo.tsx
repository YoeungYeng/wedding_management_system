import { Heart } from 'lucide-react';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8.5 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 to-rose-700 text-white shadow-sm shadow-rose-600/25">
                <Heart className="size-4 fill-white" />
            </div>
            <div className="ml-2 grid flex-1 text-left leading-tight">
                <span className="truncate text-sm font-bold tracking-tight text-foreground">
                    Wedding MS
                </span>
                <span className="truncate text-xs leading-normal text-muted-foreground">
                    ប្រព័ន្ធគ្រប់គ្រងអាពាហ៍ពិពាហ៍
                </span>
            </div>
        </>
    );
}
