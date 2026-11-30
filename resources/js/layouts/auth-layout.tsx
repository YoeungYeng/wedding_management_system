import AuthLayoutTemplate from '@/layouts/auth/auth-simple-layout';
import type { AuthLayoutProps } from '@/types';

export default function AuthLayout({
    title = '',
    description = '',
    subtitleBrand,
    subtitleKhmer,
    hideBackLink,
    children,
}: AuthLayoutProps) {
    return (
        <AuthLayoutTemplate
            title={title}
            description={description}
            subtitleBrand={subtitleBrand}
            subtitleKhmer={subtitleKhmer}
            hideBackLink={hideBackLink}
        >
            {children}
        </AuthLayoutTemplate>
    );
}
