import { Sidebar } from '@/components/ui/sidebar';
import useRolePermissions from '@/lib/permissionutils';
import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRightSquareIcon,
    Banknote,
    Building2,
    Calendar,
    ChartBarBigIcon,
    FileText,
    Headset,
    LayoutGrid,
    LucideThermometerSnowflake,
    NotebookIcon,
    Settings,
    ShieldCheck,
    Target,
} from 'lucide-react';
import { useState } from 'react';
import { NavUser } from '../nav-user';

export function AppSidebar() {

    const { pipelines } = usePage().props;

    const { hasAnyPermission } = useRolePermissions();

    const [openedMenu, setopenedMenu] = useState(null);

    // Main Navigation Items including Pipelines as a submenu
    const mainNavItems = [
        {
            title: 'Dashboard',
            href: '/',
            icon: LayoutGrid,
        },
        {
            title: 'Calendar',
            icon: Calendar,
            href: route('calendar.index'),
        },
        {
            title: 'Leads',
            icon: ChartBarBigIcon,
            submenu: pipelines.map((pipeline) => ({
                title: pipeline.title,
                href: route('lead.index', pipeline.slug),
                permission: true
            })),
            permission: hasAnyPermission(['list-lead', 'create-lead', 'edit-lead', 'delete-lead']),
        },
        {
            title: 'Company',
            href: route('company.index'),
            icon: Building2,
            permission: hasAnyPermission(['list-company', 'create-company', 'edit-company', 'delete-company']),
        },
        {
            title: 'Ticket',
            href: route('ticket.index'),
            icon: Headset,
            permission: hasAnyPermission(['list-ticket', 'create-ticket', 'edit-ticket', 'delete-ticket']),
        },
        {
            title: 'Notes',
            href: route('note.index'),
            icon: NotebookIcon,
            // permission: hasAnyPermission(['list-company', 'create-company', 'edit-company', 'delete-company']),
        },
        {
            title: 'Tasks',
            href: route('task.index'),
            icon: LucideThermometerSnowflake,
            permission: hasAnyPermission(['list-task', 'create-task', 'edit-task', 'delete-task']),
        },
        {
            title: 'Target',
            href: route('target.index'),
            icon: Target,
            permission: hasAnyPermission(['list-target', 'create-target', 'edit-target', 'delete-target']),
        },
        {
            title: 'Finance',
            href: route('payment.pending'),
            icon: Banknote,
            submenu: [
                {
                    title: 'Payment Records',
                    href: route('payment.index'),
                    permission: hasAnyPermission(['list-payment', 'create-payment', 'edit-payment', 'delete-payment']),
                },
                {
                    title: 'Payment Verification',
                    href: route('payment.accountindex'),
                    permission: hasAnyPermission(['approve-payment']),
                },
                {
                    title: 'Outstanding Accounts',
                    href: route('payment.pending'),
                    permission: hasAnyPermission(['create-payment', 'approve-payment']),
                },
                {
                    title: 'Transactions',
                    href: route('transactions'),
                    permission: hasAnyPermission(['approve-payment']),
                }
            ],
            permission: hasAnyPermission(['list-payment', 'approve-payment']),
        }
        ,{
            title: 'New Requirements',
            href: route('newsales.index'),
            icon: ChartBarBigIcon,
            // permission: hasAnyPermission(['new-Lead', 'create-lead-targate', 'edit-lead-target', 'delete-lead-targets']),
        },
           ,{
            title: 'Newreport',
            href: route('Newreport.report'),
            icon: FileText,
            // permission: hasAnyPermission(['new-Lead', 'create-lead-targate', 'edit-lead-target', 'delete-lead-targets']),
        },
    ];
    const footerNavItems = [
        {
            title: 'Configuration',
            href: '/configuration',
            icon: Settings,
            permission: hasAnyPermission(['roles-management', 'users-management', 'crm-configuration']),
        },
    ];

    return (
        // <Sidebar collapsible="icon">
        <Sidebar>
            <div className="flex h-full flex-col justify-between text-sm bg-gray-100">
                {/* Header */}
                <div className="divide-y-1 divide-gray-700">
                    <div className="h-16 flex items-center justify-center">
                        <img src="/assets/AlotLogo.png" alt="Logo" className="h-7 w-auto" />
                    </div>

                    <div>
                        <NavUser />
                    </div>

                    {/* Main Navigation */}
                    <div className="p-4">
                        {/* <div>
                            <button className="text-md mb-4 flex items-center rounded bg-[#4a3727] px-3 py-1 font-medium text-[#f2970e]">
                                <span className="mr-1">-</span> GENERAL
                            </button> 
                        </div> */}

                        <div className="space-y-4 font-extrabold text-black-400">
                            {mainNavItems.map((item, index) => {
                                const { title, icon: Icon, submenu, permission = true } = item;
                                return (permission && <div key={index}>
                                    {/* Submenu logic for Pipelines */}
                                    {item.submenu ? (
                                        <div>
                                            <div
                                                className="flex cursor-pointer items-center justify-between px-3 hover:text-cyan-500"
                                                onClick={() => setopenedMenu(openedMenu === title ? null : title)}
                                            >
                                                <div className="flex items-center">
                                                    <Icon className="h-5 w-5" />
                                                    <span className="ml-2">{title}</span>
                                                </div>
                                                <div>
                                                    <ArrowRightSquareIcon
                                                        className={`h-4 w-4 transform transition-transform duration-300 ${openedMenu === title ? 'rotate-90' : ''}`}
                                                    />
                                                </div>
                                            </div>

                                            {/* Submenu */}
                                            <div
                                                className={`relative mt-1 ml-4 pl-1 transition-all duration-300 ease-in-out ${openedMenu === title ? 'max-h-40 opacity-100' : 'max-h-0 overflow-hidden opacity-0'}`}
                                            >
                                                <div className="absolute top-0 left-6 h-[80%] border-l border-gray-500"></div>

                                                <div className="space-y-1">
                                                    {submenu.map((subItem) =>
                                                        subItem.permission ? (
                                                            <Link
                                                                key={subItem.href}
                                                                href={subItem.href}
                                                                className="relative flex cursor-pointer items-center px-6 py-1 hover:text-cyan-500 transition-colors"
                                                            >
                                                                <span className="ml-3">{subItem.title}</span>
                                                                <span className="absolute top-0 left-5 h-4 w-3 rounded-bl-lg border-b border-gray-500"></span>
                                                            </Link>
                                                        ) : null
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <Link href={item.href} className="flex cursor-pointer items-center px-3 hover:text-cyan-500">
                                            <item.icon className="h-5 w-5" />
                                            <span className="ml-2">{item.title}</span>
                                        </Link>
                                    )}
                                </div>)
                            })}
                        </div>
                    </div>
                </div>

                {/* Footer Navigation */}
                <div className="space-y-3 p-4 font-extrabold text-gray-400">
                    {footerNavItems.map((item) => {
                        const { title, href, permission = true, icon: Icon } = item;
                        if (!permission) return null;
                        return (
                            <Link
                                key={title}
                                href={href}
                                className="flex cursor-pointer items-center px-3 hover:text-cyan-500"
                            >
                                <Icon className="h-5 w-5" />
                                <span className="ml-2">{title}</span>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </Sidebar>
    );
}