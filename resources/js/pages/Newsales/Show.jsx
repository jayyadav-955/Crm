import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useState } from 'react';

export function Show({ open, onOpenChange, leadData }) {
    const [sheetOpen, setSheetOpen] = useState(false);
    return (
        <>
         <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent>
                <div className="border-gray text-black-500 space-y-2 border bg-gray-200 p-3 text-lg font-bold">
                    <span>{leadData?.title || 'Lead Details'}</span>
                    <hr />
                </div>

                <>
                    <div className="grid grid-cols-1 items-center gap-3 p-4 text-sm">
                        <div className="text-md flex justify-between">
                            <div className="text-black-800 font-bold">
                                <span>{'Task Details'}</span>
                            </div>
                            <div>{leadData?.status || '--'}</div>
                        </div>

                        <div className="flex justify-between">
                            <div>
                                <span>Title</span>
                            </div>
                            <div>{leadData?.title || '--'}</div>
                        </div>

                        <div className="flex justify-between">
                            <div>
                                <span>Start Time</span>
                            </div>
                            <div>{leadData?.start_time || '--'}</div>
                        </div>
                        <div className="flex justify-between">
                            <div>
                                <span>End Time</span>
                            </div>
                            <div>{leadData?.end_time || '--'}</div>
                        </div>

                        <div className="flex justify-between">
                            <div>
                                <span>Assignee</span>
                            </div>
                            <div>{leadData?.assignee_user?.name || '--'}</div>
                        </div>
                        <div className="flex justify-between">
                            <div>
                                <span>Assignor</span>
                            </div>
                            <div>{leadData?.assignor_user?.name || '--'}</div>
                        </div>

                        <div className="flex justify-between gap-30">
                            <div>
                                <span>Description</span>
                            </div>
                            <div>{leadData?.description || '--'}</div>
                        </div>
                    </div>
                </>
            </SheetContent>
        </Sheet>
        </>
    )
}