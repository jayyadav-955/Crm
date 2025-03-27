import { SidebarGroup, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { Link, usePage } from '@inertiajs/react';

export function NavMain({ items = [] }) {
    const page = usePage();

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarMenu>
                {items.map((item) => {
                    const { permission = true, title, href, icon: Icon } = item; // Destructure properly

                    return (
                        permission && (
                            <SidebarMenuItem key={title}>
                                <SidebarMenuButton asChild isActive={href === page.url}>
                                    <Link href={href} prefetch>
                                        {Icon && <Icon />}  {/* Use capitalized Icon component */}
                                        <span>{title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        )
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}
