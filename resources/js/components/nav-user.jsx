import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar';
import { UserInfo } from '@/components/user-info';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import { useIsMobile } from '@/hooks/use-mobile';
import { usePage } from '@inertiajs/react';
import { ChevronsUpDown, Settings } from 'lucide-react';

export function NavUser() {
    const { auth } = usePage().props;
    const { state } = useSidebar();
    const isMobile = useIsMobile();

    const getInitials = useInitials();

    return (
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
                <DropdownMenu>
                    <DropdownMenuTrigger className="cursor-pointer" asChild>
                        <Settings size={18} />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                        align="end"
                        side={isMobile ? 'bottom' : state === 'collapsed' ? 'left' : 'bottom'}
                    >
                        <UserMenuContent user={auth.user} />
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    );
}
