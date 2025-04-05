import { usePage } from "@inertiajs/react";

const Note = () => {

    const { leadid, notes } = usePage().props;

    return (
        <>
            <div className="lg:col-span-1">
                <div className="overflow-hidden bg-white shadow sm:rounded-lg">
                    <div className="border-b border-gray-200 px-4 py-5 sm:px-6">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">Notes</h3>
                    </div>
                    <div className="px-4 py-5 sm:p-6">
                        <div className="mb-4">
                            <textarea
                                rows="4"
                                name="comment"
                                id="comment"
                                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                placeholder="Add a note..."
                            ></textarea>
                            <div className="mt-2 flex justify-end">
                                <button
                                    type="button"
                                    className="inline-flex items-center rounded-md border border-transparent bg-blue-600 px-2 py-1 font-medium text-white shadow-sm hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
                                >
                                    Save
                                </button>
                            </div>
                        </div>
                        <div className="space-y-4">
                            {notes.map((item, index) => (
                                <div className="border-b border-gray-200 pb-4" key={index}>
                                    <div className="mb-1 flex items-center justify-between">
                                        <div className="flex items-center">
                                            <span className="ml-2 font-medium text-gray-900">{item.title}</span>
                                        </div>
                                        <span className="text-xs text-gray-500">{new Date(item.created_at).toLocaleString(undefined, {
                                            year: 'numeric',
                                            month: 'short',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })}</span>
                                    </div>
                                    <p className="text-gray-500">{item.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Note;
