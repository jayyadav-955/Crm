import { Bell } from 'lucide-react';

export function AppSidebarHeader({ title, button }) {
    return (
        // <header className="border-sidebar-border/50 flex h-18 shrink-0 items-center gap-2 border-b px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-4">
        <header className="h-18 flex items-center justify-between border-sidebar-border/50 border-b px-6">
            {/* <SidebarTrigger className="-ml-1" /> */}
            {/* <div>
                    <input
                        type="text"
                        placeholder="Search..."
                        className="border rounded px-2 py-1 text-sm focus:outline-none focus:ring focus:ring-primary"
                    />
                </div> */}
            <div className="flex gap-4 items-center">
                <h1 className="text-xl font-bold text-gray-800">{title}</h1>
                {button}
            </div>
            <div>
                <div className="relative">
                    <div className="animate-[ring_0.7s_ease-in-out_infinite]">
                        <Bell className="h-5 w-5 text-gray-500" />
                    </div>

                    <span className="absolute -top-1.5 -right-1 bg-red-500 text-white text-[10px] font-bold px-1 py-0.3 rounded-full">
                        3
                    </span>
                </div>
            </div>

        </header>
    );
}
