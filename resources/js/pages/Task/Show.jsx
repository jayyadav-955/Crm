import { Sheet, SheetContent } from '@/components/ui/sheet';
export function Show({ open, onOpenChange, taskData }) {
    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent>
                <div className="border-gray text-black-500 space-y-2 border bg-gray-200 p-3 text-lg font-bold">
                    <span>{taskData?.title || 'Task Details'}</span>
                    <hr />
                </div>
                {/* {taskData?.type == 'call' && ( */}
                <>
                    <div className="grid grid-cols-1 items-center gap-3 p-4 text-sm">
                        <div className="text-md flex justify-between">
                            <div className="text-black-800 font-bold">
                                <span>{'Task Details'}</span>
                            </div>
                            <div>{taskData?.status || '--'}</div>
                        </div>

                        <div className="flex justify-between">
                            <div>
                                <span>Title</span>
                            </div>
                            <div>{taskData?.title || '--'}</div>
                        </div>

                        <div className="flex justify-between">
                            <div>
                                <span>Start Time</span>
                            </div>
                            <div>{taskData?.start_time || '--'}</div>
                        </div>
                        <div className="flex justify-between">
                            <div>
                                <span>End Time</span>
                            </div>
                            <div>{taskData?.end_time || '--'}</div>
                        </div>

                        <div className="flex justify-between">
                            <div>
                                <span>Assignee</span>
                            </div>
                            <div>{taskData?.assignee_user?.name || '--'}</div>
                        </div>
                        <div className="flex justify-between">
                            <div>
                                <span>Assignor</span>
                            </div>
                            <div>{taskData?.assignor_user?.name || '--'}</div>
                        </div>

                        <div className="flex justify-between gap-30">
                            <div>
                                <span>Description</span>
                            </div>
                            <div>{taskData?.description || '--'}</div>
                        </div>

                        {/* <div className="flex justify-between gap-30">
                                <div>
                                    <span>Agenda</span>
                                </div>
                                <div>{taskData?.agenda || '--'}</div>
                            </div> */}
                    </div>
                </>
                {/* )} */}
            </SheetContent>
        </Sheet>
    );
}
