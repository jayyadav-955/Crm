import { Sidebar } from '@/components/ui/sidebar';
import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRightSquareIcon, Banknote, Building2, ChartBarBigIcon, LayoutGrid, LucideThermometerSnowflake, NotebookIcon, Settings, ShieldCheck
} from 'lucide-react';
import useRolePermissions from '@/lib/permissionutils';
import { useInitials } from '@/hooks/use-initials';
import { useState } from 'react';

export function AppSidebar() {

    const { pipelines } = usePage().props;
    const { auth } = usePage().props;

    const { hasAnyPermission } = useRolePermissions();
    const getInitials = useInitials();

    const [isSubmenuOpen, setIsSubmenuOpen] = useState(false);

    // Main Navigation Items including Pipelines as a submenu
    const mainNavItems = [
        {
            title: 'Dashboard',
            href: '/',
            icon: LayoutGrid
        },
        {
            title: 'Pipelines',
            icon: ChartBarBigIcon,
            submenu: pipelines.map((pipeline) => ({
                title: pipeline.title,
                url: route('lead.index', pipeline.slug),
            }))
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
            href: route('task.index'),
            icon: LucideThermometerSnowflake,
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
            href: "/configuration",
            icon: Settings,
            permission: hasAnyPermission(['roles-management', 'users-management', 'crm-configuration']),
        },
    ];

    return (
        <Sidebar collapsible="icon">
            <div className="flex flex-col justify-between h-full text-sm">

                {/* Header */}
                <div className="divide-gray-700 divide-y-1">
                    <div className='p-6'>
                        <img src="/assets/AlotLogo.png" alt="Logo" className="w-auto h-7" />
                    </div>

                    <div className="flex items-center gap-3 text-white p-4">
                        <div className="relative">
                            <div className="rounded-full w-10 h-10 flex items-center justify-center bg-neutral-200 text-black text-xl font-bold">
                                {getInitials(auth.user.name)}
                            </div>
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border border-gray-900"></span>
                        </div>

                        <div className="flex-1">
                            <p className="text-white font-semibold">{auth.user.name}</p>
                        </div>

                        <div>
                            <Settings size={18} />
                        </div>
                    </div>

                    {/* Main Navigation */}
                    <div className="p-4">
                        <div>
                            <button className="bg-[#4a3727] text-[#f2970e] py-1 px-3 rounded text-md font-medium flex items-center mb-4">
                                <span className="mr-1">-</span> GENERAL
                            </button>
                        </div>

                        <div className="text-gray-400 space-y-4 font-extrabold">
                            {mainNavItems.map((item, index) => (
                                <div key={index}>

                                    {/* Submenu logic for Pipelines */}
                                    {item.submenu ? (
                                        <div>
                                            <div
                                                className="flex items-center justify-between hover:text-cyan-500 cursor-pointer px-3"
                                                onClick={() => setIsSubmenuOpen(!isSubmenuOpen)}
                                            >
                                                <div className='flex items-center'>
                                                    <item.icon className="h-5 w-5" />
                                                    <span className="ml-2">{item.title}</span>
                                                </div>
                                                <div>
                                                    <ArrowRightSquareIcon
                                                        className={`h-4 w-4 transform transition-transform duration-300 ${isSubmenuOpen ? 'rotate-90' : ''}`}
                                                    />
                                                </div>
                                            </div>

                                            {/* Submenu */}
                                            <div
                                                className={`mt-1 ml-4 pl-1 relative transition-all duration-300 ease-in-out ${isSubmenuOpen ? "max-h-40 opacity-100" : "max-h-0 opacity-0 overflow-hidden"}`}
                                            >
                                                <div className="absolute top-0 left-6 h-[80%] border-l border-gray-500"></div>

                                                <div className="space-y-1">
                                                    {item.submenu.map((subItem, subIndex) => (
                                                        <Link
                                                            key={subIndex}
                                                            href={subItem.url}
                                                            className="relative hover:text-cyan-500 cursor-pointer px-6 py-1 flex items-center"
                                                        >
                                                            <span className="ml-3">{subItem.title}</span>
                                                            <span className="absolute top-0 left-5 w-3 h-4 border-b border-gray-500 rounded-bl-lg"></span>
                                                        </Link>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <Link href={item.href} className="flex items-center hover:text-cyan-500 cursor-pointer px-3">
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
                <div className="p-4 text-gray-400 space-y-3 font-extrabold">
                    {footerNavItems.map((item) => (
                        <Link key={item.title} href={item.href} className="flex items-center hover:text-cyan-500 cursor-pointer px-3">
                            <item.icon className="h-5 w-5" />
                            <span className="ml-2">{item.title}</span>
                        </Link>
                    ))}
                </div>
            </div>
        </Sidebar>
    );
}
