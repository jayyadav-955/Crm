import { useForm, usePage } from "@inertiajs/react";
import { useState } from 'react';
import useRolePermissions from "@/lib/permissionutils";

export default function Note() {
    const { leadid, notes } = usePage().props;

    const { can } = useRolePermissions();

    const [isExpanded, setIsExpanded] = useState(false);
    const [note, setNote] = useState('');

    const handleExpand = () => setIsExpanded(true);

    const { data, setData, post, put, processing, reset } = useForm({
        id: note?.id || '',
        lead_id: leadid,
        title: note?.title || '',
        description: note?.description || '',
    });

    const handleClose = (e) => {
        e.preventDefault();
        reset();
        setIsExpanded(false);
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('lead.note'), {
            only: ['notes', 'flash'],
            onSuccess: (page) => {
                if (page.props.flash.success) {
                    reset();
                    setIsExpanded(false);
                }
            },
        });
    };

    return (
        <>
            <div className="lg:col-span-1">
                <div className="overflow-hidden bg-white shadow sm:rounded-lg">
                    <div className="border-b border-gray-200 px-4 py-5 sm:px-6">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">Notes</h3>
                    </div>
                    <div className="px-4 py-5 sm:p-6">
                        {can('edit-lead') && (
                            <form onSubmit={submit}>
                                <div className="bg-white p-4 rounded-sm border border-gray-200 transition-all duration-300 mb-4">
                                    {isExpanded && (
                                        <input
                                            name="title"
                                            placeholder="Title"
                                            value={data.title}
                                            onChange={(e) => setData('title', e.target.value)}
                                            className="w-full mb-2 text-lg font-semibold outline-none"
                                        />
                                    )}
                                    <textarea
                                        name="content"
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        onFocus={handleExpand}
                                        placeholder="Take a note..."
                                        rows={isExpanded ? 3 : 1}
                                        className="w-full resize-none outline-none text-gray-800 placeholder:text-gray-500"
                                    />
                                    {isExpanded && (
                                        <div className="flex justify-end mt-2 gap-2">
                                            <button
                                                onClick={handleClose}
                                                className="text-sm px-2 py-1 rounded-sm bg-red-400 text-red-900 font-medium hover:underline"
                                            >
                                                Close
                                            </button>
                                            <button
                                                className="text-sm px-2 py-1 rounded-sm bg-blue-400 text-blue-900 font-medium hover:underline" disabled={processing}
                                            >
                                                Submit
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </form>)}

                        <div className="space-y-4">
                            {notes?.map((item, index) => (
                                <div className="border-b border-gray-200 pb-4" key={index}>
                                    <div className="mb-1 flex items-center justify-between">
                                        <div className="flex items-center">
                                            <span className="font-medium text-gray-900">{item.title}</span>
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
