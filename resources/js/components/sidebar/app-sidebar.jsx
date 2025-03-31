import { Sidebar } from '@/components/ui/sidebar';
import { Link, usePage } from '@inertiajs/react';
import { Banknote, Building2, ChartBarBigIcon, LayoutGrid, MapPinPlusInsideIcon, Settings, ShieldCheck } from 'lucide-react';
import useRolePermissions from '@/lib/permissionutils';
import { useInitials } from '@/hooks/use-initials';
import { useState } from 'react';

export function AppSidebar() {

    const { pipelines } = usePage().props;

    const { auth } = usePage().props;

    const { can, hasAnyPermission } = useRolePermissions();

    const getInitials = useInitials();

    const mainNavItems = [
        {
            title: 'Dashboard',
            href: '/',
            icon: LayoutGrid, // Correct Lucide React icon
        },
        {
            title: 'Company',
            href: route('company.index'),
            icon: Building2, // Changed from `Building` to `Building2` (correct Lucide icon)
            permission: hasAnyPermission(['list-company', 'create-company', 'edit-company', 'delete-company']),
        },
        {
            title: 'Payment',
            href: route('payment.index'),
            icon: Banknote, // Correct Lucide React icon
            permission: hasAnyPermission(['list-payment', 'create-payment', 'edit-payment', 'delete-payment']),
        },
        {
            title: 'Payment Verification',
            href: route('payment.accountindex'),
            icon: ShieldCheck, // Changed to `ShieldCheck` (since verification is security-related)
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

    const [isSubmenuOpen, setIsSubmenuOpen] = useState(false)

    return (
        <Sidebar collapsible="icon">
            <div className="flex flex-col justify-between h-full text-sm">
                <div className="divide-gray-700 divide-y-1">
                    <div className='p-6'>
                        <img src="https://admin.pixelstrap.net/yuri/assets/images/logo/logo_dark.png" alt="Logo" className="w-auto h-7" />
                    </div>
                    <div className="flex items-center gap-3 text-white p-4">
                        <div className="relative">
                            {/* <img
                            src="https://randomuser.me/api/portraits/men/1.jpg"
                            alt="User Avatar"
                            className="w-10 h-10 rounded-full"
                        /> */}
                            <div className="rounded-full w-10 h-10 flex items-center justify-center bg-neutral-200 text-black text-xl font-bold">
                                {getInitials(auth.user.name)}
                            </div>
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border border-gray-900"></span>
                        </div>

                        {/* User Info */}
                        <div className="flex-1">
                            <p className="text-white font-semibold">{auth.user.name}</p>
                            {/* <p className="text-gray-400 text-sm">UI Designer</p> */}
                        </div>

                        {/* Settings Icon */}
                        <div>
                            <Settings size={18} />
                        </div>
                    </div>
                    <div className="p-4">
                        <div>
                            <button className="bg-[#4a3727] text-[#f2970e] py-1 px-3 rounded text-md font-medium flex items-center mb-4">
                                <span className="mr-1">-</span>
                                GENERAL
                            </button>
                        </div>
                        <div>
                            <div className="text-gray-400 space-y-4">
                                <div>
                                    {/* Main Menu Item */}
                                    <div
                                        className="flex items-center hover:text-cyan-500 cursor-pointer px-3"
                                        onClick={() => setIsSubmenuOpen(!isSubmenuOpen)}
                                    >
                                        <ChartBarBigIcon className="h-5 w-5" />
                                        <span className="ml-2">Pipelines</span>
                                    </div>

                                    {/* Submenu with Slide Animation */}
                                    <div
                                        className={`mt-1 ml-4 pl-1 relative transition-all duration-300 ease-in-out ${isSubmenuOpen ? "max-h-40 opacity-100" : "max-h-0 opacity-0 overflow-hidden"
                                            }`}
                                    >
                                        {/* Vertical Line */}
                                        <div className="absolute top-0 left-6 h-[80%] border-l border-gray-500"></div>

                                        {/* Submenu Items */}
                                        <div className="space-y-1">
                                            {pipelines.map((pipeline) => (
                                                <Link
                                                    key={pipeline.id}
                                                    href={`/pipeline/${pipeline.id}`}
                                                    className="relative hover:text-cyan-500 cursor-pointer px-6 py-1 flex items-center"
                                                >
                                                    <span className="ml-3">{pipeline.title}</span>
                                                    {/* Curved Connection Line */}
                                                    <span className="absolute top-0 left-5 w-3 h-4 border-b border-gray-500 rounded-bl-lg"></span>
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {mainNavItems.map((item) => (
                                    <Link key={item.title} href={item.href} className="flex items-center hover:text-cyan-500 cursor-pointer px-3">
                                        <item.icon className="h-5 w-5" />
                                        <span className="ml-2">{item.title}</span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="p-4 text-gray-400 space-y-3">
                {footerNavItems.map((item) => (
                    <Link key={item.title} href={item.href} className="flex items-center hover:text-cyan-500 cursor-pointer px-3">
                        <item.icon className="h-5 w-5" />
                        <span className="ml-2">{item.title}</span>
                    </Link>
                ))}
            </div>
        </Sidebar >
    );
}
