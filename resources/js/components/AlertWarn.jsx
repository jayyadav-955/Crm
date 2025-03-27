import React, { useContext } from 'react'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { router } from '@inertiajs/react';
import { AppContext } from '@/context/ContextProvider';

export default function AlertWarn() {
    const { openAlertWarn, setOpenAlertWarn, awData } = useContext(AppContext)
    const { path, action, resources } = awData

    const deleteAction = () => {
        router.delete(path, {
            onSuccess: () => console.log("deleted successfully!"),
            onError: () => console.log('Error')
        });
    }

    const restoreAction = () => {
        router.put(path, {
            onSuccess: () => console.log("restored successfully!"),
            onError: () => console.log('Error')
        });
    }

    const destroyAction = () => {
        router.delete(path, {
            only: resources ?? '',
            onSuccess: () => console.log("deleted permanently!"),
            onError: () => console.log('Error')
        });
    }

    return (
        <AlertDialog open={openAlertWarn} onOpenChange={setOpenAlertWarn}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        {action === 'restore' && "This will restore the item."}
                        {action === 'trash' && "This action can be undone. The item will be moved to trash and can be restored later."}
                        {action === 'explode' && "This action cannot be undone. This will permanently delete the item and remove all traces of it."}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    {action === 'restore' && (
                        <AlertDialogAction onClick={restoreAction}>Restore</AlertDialogAction>
                    )}
                    {action === 'trash' && (
                        <AlertDialogAction onClick={deleteAction}>Move to Trash</AlertDialogAction>
                    )}
                    {action === 'explode' && (
                        <AlertDialogAction onClick={destroyAction}>Delete Permanently</AlertDialogAction>
                    )}
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>

    )
}