import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { AppSidebar } from '@/components/sidebar/app-sidebar';

export default function AppSidebarLayout({ children, title }) {
    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="p-1">
                <AppSidebarHeader title={title}/>
                {children}
            </AppContent>
        </AppShell>
    );
}
