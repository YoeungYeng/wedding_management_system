import { Link } from '@inertiajs/react';
import {
    Calendar,
    ExternalLink,
    FileText,
    Gift,
    Heart,
    Image as ImageIcon,
    LayoutGrid,
    MailCheck,
    ReceiptText,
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

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'Wedding Details',
        href: '/wedding',
        icon: Heart,
    },
    {
        title: 'Guests Management',
        href: '/guests',
        icon: Users,
    },
    {
        title: 'RSVP Responses',
        href: '/rsvps',
        icon: MailCheck,
    },
    {
        title: 'Monetary Gifts',
        href: '/gifts',
        icon: Gift,
    },
    {
        title: 'Expenses',
        href: '/expenses',
        icon: ReceiptText,
    },
    {
        title: 'Schedules',
        href: '/schedules',
        icon: Calendar,
    },
    {
        title: 'Photo Gallery',
        href: '/gallery',
        icon: ImageIcon,
    },
    {
        title: 'Summary Reports',
        href: '/reports',
        icon: FileText,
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
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
