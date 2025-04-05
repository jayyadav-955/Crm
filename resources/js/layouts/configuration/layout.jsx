import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import AppLayout from '../app-layout';

const sidebarNavItems = [
    {
        title: 'Teams',
        href: route('team.index'),
        icon: null,
    },
    {
        title: 'Roles',
        href: route('roles.index'),
        icon: null,
    },
    {
        title: 'Users',
        href: route('users.index'),
        icon: null,
    },
    {
        title: 'Lead Sources',
        href: route('lead-source.index'),
        icon: null,
    },
    {
        title: 'Pipelines',
        href: route('pipeline.index'),
        icon: null,
    },
    {
        title: 'Categories',
        href: route('category.index'),
        icon: null,
    },
    {
        title: 'Services',
        href: route('service.index'),
        icon: null,
    },
    {
        title: 'Banks',
        href: route('bank.index'),
        icon: null,
    },
    {
        title: 'Platform Url',
        href: route('platform-urls.index'),
        icon: null,
    },
    {
        title: 'Business Type',
        href: route('business-type.index'),
        icon: null,
    },
    {
        title: 'Ticket Source',
        href: route('ticket-source.index'),
        icon: null,
    },

    {
        title: 'Ticket Help Topic',
        href: route('ticket-help-topic.index'),
        icon: null,
    }
];

export default function ConfigurationLayout({ children }) {

    if (typeof window === 'undefined') {
        return null;
    }

    return (
        <AppLayout
            headData={{
                title: "Configuration"
            }}
        >
            <div className="flex flex-col space-y-8 lg:flex-row lg:space-y-0 lg:space-x-12">
                <aside className="w-full max-w-xl lg:w-40">
                    <nav className="flex flex-col space-y-1 space-x-0">
                        {sidebarNavItems.map((item) => (
                            <Button
                                key={item.href}
                                size="sm"
                                variant="ghost"
                                asChild
                                className={cn('w-full justify-start hover:bg-gray-300', {
                                    'bg-gray-300': window.location.href === item.href
                                })}
                            >
                                <Link href={item.href}>
                                    {item.title}
                                </Link>
                            </Button>
                        ))}
                    </nav>
                </aside>

                <Separator className="my-6 md:hidden" />

                <div className="flex-1">
                    <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
                        <section className="space-y-12">{children}</section>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
