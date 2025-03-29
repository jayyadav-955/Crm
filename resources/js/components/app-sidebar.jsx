import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { Link, usePage } from '@inertiajs/react';
import { Banknote, Building, LayoutGrid, Settings } from 'lucide-react';
import AppLogo from './app-logo';
import useRolePermissions from '@/lib/permissionutils';
import { NestedMenu } from '@/components/nested-menu';

export function AppSidebar() {

    const { pipelines } = usePage().props;

    const { can, hasAnyPermission } = useRolePermissions();

    const mainNavItems = [
        {
            title: 'Dashboard',
            href: '/dashboard',
            icon: LayoutGrid,
        },
        {
            title: 'Company',
            href: route('company.index'),
            icon: Building,
            permission: hasAnyPermission(['list-company', 'create-company', 'edit-company', 'delete-company']),
        },
        {
            title: 'Payment',
            href: route('payment.index'),
            icon: Banknote,
            permission: hasAnyPermission(['list-payment', 'create-payment', 'edit-payment', 'delete-payment']),
        },
        {
            title: 'Payment Verification',
            href: route('payment.accountindex'),
            icon: Banknote,
            permission: hasAnyPermission(['approve-payment']),
        },
    ];

    const pipelinemenus = {
        title: 'Pipelines',
        icon: Banknote,
        subItems: pipelines.map((pipeline) => ({
            title: pipeline.title,
            url: route('pipeline.show', pipeline.id),
            // permission: hasAnyPermission(['list-pipeline', 'create-pipeline', 'edit-pipeline', 'delete-pipeline']),
        }))
    }

    const footerNavItems = [
        {
            title: 'Configuration',
            href: "/configuration",
            icon: Settings,
            permission: hasAnyPermission(['roles-management', 'users-management', 'crm-configuration']),
        },
    ];

    return (
        <Sidebar collapsible="icon">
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
                <NestedMenu item={pipelinemenus} />
            </SidebarContent>

            <SidebarFooter>
                <NavMain items={footerNavItems} />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
