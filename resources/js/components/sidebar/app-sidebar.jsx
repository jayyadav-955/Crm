import { Sidebar } from '@/components/ui/sidebar';
import { useInitials } from '@/hooks/use-initials';
import useRolePermissions from '@/lib/permissionutils';
import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRightSquareIcon,
    Banknote,
    Building2,
    ChartBarBigIcon,
    LayoutGrid,
    LucideThermometerSnowflake,
    NotebookIcon,
    Settings,
    ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';

export function AppSidebar() {
    const { pipelines } = usePage().props;
    const { auth } = usePage().props;

    const { hasAnyPermission } = useRolePermissions();
    const getInitials = useInitials();

    const [openedMenu, setopenedMenu] = useState(null);

    // Main Navigation Items including Pipelines as a submenu
    const mainNavItems = [
        {
            title: 'Dashboard',
            href: '/',
            icon: LayoutGrid,
        },
        {
            title: 'Pipelines',
            icon: ChartBarBigIcon,
            submenu: pipelines.map((pipeline) => ({
                title: pipeline.title,
                url: route('lead.index', pipeline.slug),
            })),
        },
        {
            title: 'Company',
            href: route('company.index'),
            icon: Building2,
            permission: hasAnyPermission(['list-company', 'create-company', 'edit-company', 'delete-company']),
        },
        {
            title: 'Notes',
            href: route('note.index'),
            icon: NotebookIcon,
            // permission: hasAnyPermission(['list-company', 'create-company', 'edit-company', 'delete-company']),
        },
        {
            title: 'Tasks',
            icon: LucideThermometerSnowflake,
            submenu: [
                {
                    title: 'My Tasks',
                    url: route('task.index', 'assignee'),
                },
                {
                    title: 'Assigined by Me',
                    url: route('task.index', 'assignor'),
                },
            ],
            // permission: hasAnyPermission(['list-company', 'create-company', 'edit-company', 'delete-company']),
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
            icon: ShieldCheck,
            permission: hasAnyPermission(['approve-payment']),
        },
    ]; // Remove any `false` items when pipelines are empty

    const footerNavItems = [
        {
            title: 'Configuration',
            href: '/configuration',
            icon: Settings,
            permission: hasAnyPermission(['roles-management', 'users-management', 'crm-configuration']),
        },
    ];

    return (
        <Sidebar collapsible="icon">
            <div className="flex h-full flex-col justify-between text-sm">
                {/* Header */}
                <div className="divide-y-1 divide-gray-700">
                    <div className="p-6">
                        <img src="/assets/AlotLogo.png" alt="Logo" className="h-7 w-auto" />
                    </div>

                    <div className="flex items-center gap-3 p-4 text-white">
                        <div className="relative">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-200 text-xl font-bold text-black">
                                {getInitials(auth.user.name)}
                            </div>
                            <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border border-gray-900 bg-green-500"></span>
                        </div>

                        <div className="flex-1">
                            <p className="font-semibold text-white">{auth.user.name}</p>
                        </div>

                        <div>
                            <Settings size={18} />
                        </div>
                    </div>

                    {/* Main Navigation */}
                    <div className="p-4">
                        <div>
                            <button className="text-md mb-4 flex items-center rounded bg-[#4a3727] px-3 py-1 font-medium text-[#f2970e]">
                                <span className="mr-1">-</span> GENERAL
                            </button>
                        </div>

                        <div className="space-y-4 font-extrabold text-gray-400">
                            {mainNavItems.map((item, index) => (
                                <div key={index}>
                                    {/* Submenu logic for Pipelines */}
                                    {item.submenu ? (
                                        <div>
                                            <div
                                                className="flex cursor-pointer items-center justify-between px-3 hover:text-cyan-500"
                                                onClick={() => setopenedMenu(openedMenu === item.title ? null : item.title)}
                                            >
                                                <div className="flex items-center">
                                                    <item.icon className="h-5 w-5" />
                                                    <span className="ml-2">{item.title}</span>
                                                </div>
                                                <div>
                                                    <ArrowRightSquareIcon
                                                        className={`h-4 w-4 transform transition-transform duration-300 ${openedMenu===item.title ? 'rotate-90' : ''}`}
                                                    />
                                                </div>
                                            </div>

                                            {/* Submenu */}
                                            <div
                                                className={`relative mt-1 ml-4 pl-1 transition-all duration-300 ease-in-out ${openedMenu===item.title ? 'max-h-40 opacity-100' : 'max-h-0 overflow-hidden opacity-0'}`}
                                            >
                                                <div className="absolute top-0 left-6 h-[80%] border-l border-gray-500"></div>

                                                <div className="space-y-1">
                                                    {item.submenu.map((subItem, subIndex) => (
                                                        <Link
                                                            key={subIndex}
                                                            href={subItem.url}
                                                            className="relative flex cursor-pointer items-center px-6 py-1 hover:text-cyan-500"
                                                        >
                                                            <span className="ml-3">{subItem.title}</span>
                                                            <span className="absolute top-0 left-5 h-4 w-3 rounded-bl-lg border-b border-gray-500"></span>
                                                        </Link>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <Link href={item.href} className="flex cursor-pointer items-center px-3 hover:text-cyan-500">
                                            <item.icon className="h-5 w-5" />
                                            <span className="ml-2">{item.title}</span>
                                        </Link>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Footer Navigation */}
                <div className="space-y-3 p-4 font-extrabold text-gray-400">
                    {footerNavItems.map((item) => (
                        <Link key={item.title} href={item.href} className="flex cursor-pointer items-center px-3 hover:text-cyan-500">
                            <item.icon className="h-5 w-5" />
                            <span className="ml-2">{item.title}</span>
                        </Link>
                    ))}
                </div>
            </div>
        </Sidebar>
    );
}
