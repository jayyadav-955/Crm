import { Toaster } from "@/components/ui/sonner"
import { usePage } from '@inertiajs/react';
import { useContext, useEffect } from "react";
import { toast } from "sonner"

import successMessages from "@/lib/messagesutils";
import { AppContext } from "@/context/ContextProvider";

export function Alert() {
    const { flash } = usePage().props;
    const { setReloadDT } = useContext(AppContext);

    useEffect(() => {
        const successMessage = flash?.success ?? null;
        const warningMessage = flash?.warning ?? null;
        const errorMessage = flash?.error ?? null;

        if (successMessage) {
            setReloadDT(true);
            toast("Success", {
                unstyled: true,
                classNames: {
                    toast: 'w-[90%] max-w-[300px] bg-green-100 border border-green-400 rounded-lg p-2',
                    title: 'text-green-950 text-lg',
                    description: 'text-green-950 text-sm',
                },
                description: successMessages[successMessage] || successMessage,
            });
        } else if (warningMessage) {
            toast("Warning", {
                unstyled: true,
                classNames: {
                    toast: 'w-[90%] max-w-[300px] bg-yellow-100 border border-yellow-400 rounded-lg p-2',
                    title: 'text-yellow-950 text-lg',
                    description: 'text-yellow-950 text-sm',
                },
                description: warningMessage,
            });
        } else if (errorMessage) {
            toast("Error", {
                unstyled: true,
                classNames: {
                    toast: 'w-[90%] max-w-[300px] bg-red-100 border border-red-400 rounded-lg p-2',
                    title: 'text-red-950 text-lg',
                    description: 'text-red-950 text-sm',
                },
                description: errorMessage === "error" ? "Uh oh! Something went wrong." : errorMessage,
            });
        }
    }, [flash]);

    return <Toaster />;
}