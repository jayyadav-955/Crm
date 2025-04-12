import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import AppLayout from '../app-layout';
import useRolePermissions from '@/lib/permissionutils';

export default function ConfigurationLayout({ children }) {

    const { can, hasAnyPermission } = useRolePermissions();

    const sidebarNavItems = [
        {
            title: 'Teams',
            href: route('team.index'),
            icon: null,
            permission: can('users-management'),
        },
        {
            title: 'Roles',
            href: route('roles.index'),
            icon: null,
            permission: can('roles-management'),
        },
        {
            title: 'Users',
            href: route('users.index'),
            icon: null,
            permission: can('users-management'),
        },
        {
            title: 'Lead Sources',
            href: route('lead-source.index'),
            icon: null,
            permission: can('crm-configuration'),
        },
        {
            title: 'Pipelines',
            href: route('pipeline.index'),
            icon: null,
            permission: can('crm-configuration'),
        },
        {
            title: 'Categories',
            href: route('category.index'),
            icon: null,
            permission: can('crm-configuration'),
        },
        {
            title: 'Services',
            href: route('service.index'),
            icon: null,
            permission: can('crm-configuration'),
        },
        {
            title: 'Banks',
            href: route('bank.index'),
            icon: null,
            permission: can('crm-configuration'),
        },
        {
            title: 'Platform Url',
            href: route('platform-urls.index'),
            icon: null,
            permission: can('crm-configuration'),
        },
        {
            title: 'Business Type',
            href: route('business-type.index'),
            icon: null,
            permission: can('crm-configuration'),
        },
        {
            title: 'Ticket Source',
            href: route('ticket-source.index'),
            icon: null,
            permission: can('crm-configuration'),
        },
        {
            title: 'Ticket Help Topic',
            href: route('ticket-help-topic.index'),
            icon: null,
            permission: can('crm-configuration'),
        }
    ];

    if (typeof window === 'undefined') {
        return null;
    }

    return (
        <AppLayout
            headData={{
                title: "Configuration"
            }}
        >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-8 gap-x-4 px-2">
                <aside className="lg:col-span-2 w-full">
                    <nav className="flex flex-col space-y-1 space-x-0">
                        <nav className="flex flex-col space-y-1 space-x-0">
                            {sidebarNavItems.map((item) => {
                                const { href, icon, title, permission = true } = item;

                                if (!permission) return null;

                                return (
                                    <Button
                                        key={href}
                                        size="sm"
                                        variant="ghost"
                                        asChild
                                        className={cn('w-full justify-start hover:bg-gray-300', {
                                            'bg-gray-300': window.location.href === href,
                                        })}
                                    >
                                        <Link href={href}>
                                            {title}
                                        </Link>
                                    </Button>
                                );
                            })}
                        </nav>
                    </nav>
                </aside>

                <Separator className="my-6 md:hidden" />

                <div className="lg:col-span-10 w-full">
                    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 overflow-hidden">
                        <section className="space-y-12">{children}</section>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
