import { Sheet, SheetContent } from '@/components/ui/sheet';

export function SheetDemo({ open, onOpenChange, eventData }) {
    console.log('eventData ', eventData);
    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            {/* No SheetTrigger needed if the parent controls open state */}
            <SheetContent>
                {/* <SheetHeader> */}

                <div className="border-gray text-black-500 space-y-2 border bg-gray-200 p-3 text-lg font-bold">
                    <span>{eventData?.title || 'Details'}</span>
                    <hr />
                </div>
                {eventData?.type == 'call' && (
                    <>
                        <div className="grid grid-cols-1 items-center gap-3 p-4 text-sm">
                            <div className="text-md flex justify-between">
                                <div className="text-black-800 font-bold">
                                    <span>Event Details</span>
                                </div>
                            </div>

                            <div className="flex justify-between">
                                <div>
                                    <span>Start Time</span>
                                </div>
                                <div>{eventData?.start_time || '--'}</div>
                            </div>
                            <div className="flex justify-between">
                                <div>
                                    <span>End Time</span>
                                </div>
                                <div>{eventData?.end_time || '--'}</div>
                            </div>

                            <div className="flex justify-between">
                                <div>
                                    <span>Type</span>
                                </div>
                                <div>{eventData?.type || '--'}</div>
                            </div>

                            <div className="flex justify-between gap-30">
                                <div>
                                    <span>Agenda</span>
                                </div>
                                <div>{eventData?.agenda || '--'}</div>
                            </div>
                        </div>
                    </>
                )}

                {eventData?.type == 'meeting' && (
                    <>
                        <div className="grid grid-cols-1 items-center gap-3 p-4 text-sm">
                            <div className="text-md flex justify-between">
                                <div className="text-black-800 font-bold">
                                    <span>Event Details</span>
                                </div>
                            </div>

                            <div className="flex justify-between">
                                <div>
                                    <span>Start Time</span>
                                </div>
                                <div>{eventData?.start_time || '--'}</div>
                            </div>
                            <div className="flex justify-between">
                                <div>
                                    <span>End Time</span>
                                </div>
                                <div>{eventData?.end_time || '--'}</div>
                            </div>

                            <div className="flex justify-between">
                                <div>
                                    <span>Type</span>
                                </div>
                                <div>{eventData?.type || '--'}</div>
                            </div>
                            <div className="flex justify-between">
                                <div>
                                    <span>Location</span>
                                </div>
                                <div>{eventData?.location || '--'}</div>
                            </div>
                            <div className="flex justify-between">
                                <div>
                                    <span>Meeting Link</span>
                                </div>
                                <div>{eventData?.meet_link || '--'}</div>
                            </div>
                            <div className="flex justify-between">
                                <div>
                                    <span>Online Meeting</span>
                                </div>
                                <div>{(eventData?.is_online == 1 ? 'Yes' : 'No') || '--'}</div>
                            </div>
                            <div className="flex justify-between gap-30">
                                <div>
                                    <span>Agenda</span>
                                </div>
                                <div>{eventData?.agenda || '--'}</div>
                            </div>
                        </div>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
