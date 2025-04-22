import AppLayout from "@/layouts/app-layout";
import { Head } from "@inertiajs/react";

export default function Index() {
    return (
        <AppLayout headData={{ title: 'Dashboard' }}>
            <Head title="Dashboard" />
            <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
                <h1 className="text-4xl font-bold mb-4 text-gray-800 dark:text-white">
                    🚀 Your Dashboard is on its Way!
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-300 max-w-xl">
                    We're crafting something awesome just for you. Your personalized dashboard is in the works — sleek, smart, and ready to boost your productivity.
                </p>
                <p className="mt-6 text-sm text-muted-foreground italic">
                    Sit tight, good things take time ✨
                </p>
            </div>
        </AppLayout>
    );
}
