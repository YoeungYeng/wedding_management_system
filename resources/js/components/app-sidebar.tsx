import { Link, usePage } from '@inertiajs/react';
import {
    Calendar,
    ExternalLink,
    FileText,
    Gift,
    Heart,
    Image as ImageIcon,
    LayoutGrid,
    MailCheck,
    Music,
    ReceiptText,
    ShieldCheck,
    Store,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import type { NavItem } from '@/types';

interface ExtendedNavItem extends NavItem {
    permission?: string;
}

const mainNavItems: ExtendedNavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'Wedding Details',
        href: '/wedding',
        icon: Heart,
        permission: 'wedding.manage',
    },
    {
        title: 'Guests Management',
        href: '/guests',
        icon: Users,
        permission: 'guests.view',
    },
    {
        title: 'RSVP Responses',
        href: '/rsvps',
        icon: MailCheck,
        permission: 'rsvps.view',
    },
    {
        title: 'Monetary Gifts',
        href: '/gifts',
        icon: Gift,
        permission: 'gifts.view',
    },
    {
        title: 'Expenses',
        href: '/expenses',
        icon: ReceiptText,
        permission: 'expenses.view',
    },
    {
        title: 'Schedules & Checklist',
        href: '/schedules',
        icon: Calendar,
        permission: 'schedules.manage',
    },
    {
        title: 'Services & Bookings',
        href: '/services',
        icon: Store,
        permission: 'wedding.manage',
    },
    {
        title: 'Photo Gallery',
        href: '/gallery',
        icon: ImageIcon,
        permission: 'gallery.manage',
    },
    {
        title: 'Wedding Music',
        href: '/music',
        icon: Music,
        permission: 'wedding.manage',
    },
    {
        title: 'Summary Reports',
        href: '/reports',
        icon: FileText,
        permission: 'reports.view',
    },
    {
        title: 'Roles & Permissions',
        href: '/roles',
        icon: ShieldCheck,
        permission: 'roles.manage',
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'View Public Invitation',
        href: '/',
        icon: ExternalLink,
    },
];

export function AppSidebar() {
    const { auth } = usePage<{
        auth?: {
            user?: { role?: string };
            role?: string;
            permissions?: string[];
        };
    }>().props;

    const userRole = auth?.role || auth?.user?.role;
    const isSuperAdmin = userRole === 'admin';
    const permissions = auth?.permissions || [];

    const filteredNavItems = mainNavItems.filter((item) => {
        if (!item.permission || isSuperAdmin) {
            return true;
        }
        return permissions.includes(item.permission);
    });

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={filteredNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
