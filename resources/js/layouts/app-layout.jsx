import { Alert } from '@/components/Alert';
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { AppSidebar } from '@/components/sidebar/app-sidebar';
import { requestNotificationPermission } from '@/lib/firebase';
import { useEffect } from 'react';

export default ({ children, headData }) => {

    const { title, button } = headData || {};

    useEffect(() => {
        requestNotificationPermission();
    }, [])

    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar">
                <AppSidebarHeader title={title} button={button} />
                <Alert />
                <div className="py-6 px-4">
                    {(title || button) && <div className="flex justify-between items-center bg-white shadow mb-4 px-4 py-2 rounded-xl border">
                        <h1 className="text-xl font-bold text-gray-800">{title}</h1>
                        {button}
                    </div>}
                    {children}
                </div>
            </AppContent>
        </AppShell>
    )
};
