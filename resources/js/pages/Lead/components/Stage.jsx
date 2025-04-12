import { router, usePage } from "@inertiajs/react";
import { CheckIcon, ChevronDownIcon, LoaderCircleIcon, PenIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import useRolePermissions from "@/lib/permissionutils";

export default function Stage() {
    const { leadid, stage, stagelist, timeline } = usePage().props;

    const { can } = useRolePermissions()

    const stageDates = timeline.reduce((acc, entry) => {
        const existing = acc[entry.new_value];
        if (!existing || new Date(entry.created_at) > new Date(existing)) {
            acc[entry.new_value] = entry.created_at;
        }
        return acc;
    }, {});

    const today = new Date().toISOString().slice(0, 10);

    function formatStageDate(isoString) {
        const dateObj = new Date(isoString);
        const datePart = isoString.slice(0, 10);
        if (datePart === today) {
            return dateObj.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
            });
        } else {
            return dateObj.toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
            });
        }
    }

    const [editing, setEditing] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [processing, setProcessing] = useState(false);

    const dropdownRef = useRef();

    const handleEditClick = () => {
        setEditing(true);
        setDropdownOpen(true);
    };

    const handleSelect = (selectedStage) => {
        setDropdownOpen(false);
        setEditing(false);

        if (stage.id != selectedStage.id) {
            setProcessing(true)
            router.visit(route('lead.stageupdate', leadid), {
                method: 'patch',
                data: {
                    stage_id: selectedStage.id,
                },
                only: ['stage', 'timeline', 'flash'],
                preserveState: true,
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setEditing(false);
                },
            })
        }
    };

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false);
                setEditing(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="overflow-hidden bg-white shadow sm:rounded-lg">
            <div className="px-4 py-6 sm:px-6 group">

                <div ref={dropdownRef} className="mb-6 flex items-center justify-center gap-2 relative">
                    <AnimatePresence mode="wait">
                        {editing ? (
                            <motion.div
                                key="dropdown"
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                transition={{ duration: 0.2 }}
                                className="relative w-full max-w-xs"
                            >
                                <button
                                    onClick={() => setDropdownOpen(!dropdownOpen)}
                                    className="w-full flex items-center justify-between rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-300 transition-all"
                                >
                                    <span>{stage?.title || "Select Stage"}</span>
                                    <ChevronDownIcon size={16} />
                                </button>

                                <AnimatePresence>
                                    {dropdownOpen && (
                                        <motion.ul
                                            initial={{ opacity: 0, y: -5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -5 }}
                                            transition={{ duration: 0.15 }}
                                            className="absolute z-20 mt-2 w-full rounded-md border border-gray-200 bg-white shadow-lg max-h-60 overflow-auto"
                                        >
                                            {stagelist.map((sl) => (
                                                <li
                                                    key={sl.id}
                                                    onClick={() => handleSelect(sl)}
                                                    className={`flex items-center justify-between px-4 py-2 text-sm cursor-pointer transition-colors ${stage?.id === sl.id
                                                        ? "bg-blue-100 text-blue-800 font-medium"
                                                        : "hover:bg-gray-100"
                                                        }`}
                                                >
                                                    {sl.title}
                                                    {stage?.id === sl.id && <CheckIcon size={16} />}
                                                </li>
                                            ))}
                                        </motion.ul>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="display"
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                className="flex justify-center"
                            >
                                {processing ? (
                                    <LoaderCircleIcon className="animate-spin text-blue-500" />
                                ) : (
                                    <div className="relative inline-flex items-center gap-2">
                                        <span
                                            className="inline-block rounded-full bg-blue-100 px-4 py-1 text-sm font-medium text-blue-800 cursor-pointer hover:bg-blue-200 transition-all"
                                        >
                                            {stage?.title}
                                        </span>
                                        {can('edit-lead') && (
                                            <button
                                                className="hidden group-hover:inline-flex rounded-full p-1 hover:bg-gray-200 transition-all absolute -right-6"
                                                onClick={handleEditClick}
                                                aria-label="Edit Stage"
                                            >
                                                <PenIcon size={16} className="text-gray-600" />
                                            </button>
                                        )}
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <ol className="relative border-l border-gray-200 space-y-6">
                    {stagelist.map((stagel, index) => {
                        const isLast = index === stagelist.length - 1;
                        let dotColor = "bg-gray-300";
                        let statusLabel = "Pending";
                        let statusBg = "bg-gray-100";
                        let statusText = "text-gray-700";
                        let statusTitle = "text-gray-500";

                        if (stagel.indexno < stage.indexno) {
                            dotColor = "bg-green-500";
                            statusLabel = "Completed";
                            statusBg = "bg-green-100";
                            statusText = "text-green-800";
                            statusTitle = "text-gray-900";
                        } else if (stagel.indexno === stage.indexno) {
                            if (isLast) {
                                dotColor = "bg-green-500";
                                statusLabel = "Completed";
                                statusBg = "bg-green-100";
                                statusText = "text-green-800";
                                statusTitle = "text-gray-900";
                            } else {
                                dotColor = "bg-blue-500";
                                statusLabel = "Current";
                                statusBg = "bg-blue-100";
                                statusText = "text-blue-800";
                                statusTitle = "text-gray-900";
                            }
                        }
                        const dateString = stageDates[stagel.id];
                        return (
                            <li key={index} className="mb-6 ml-4">
                                <div className={`absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border border-white ${dotColor}`} />
                                <div className="flex items-center gap-2">
                                    <time className="text-xs text-gray-400">
                                        {dateString && formatStageDate(dateString)}
                                    </time>
                                    <div className={`rounded-full ${statusBg} px-2 py-0.5 text-xs font-medium ${statusText}`}>
                                        {statusLabel}
                                    </div>
                                </div>
                                <h3 className={`text-sm font-semibold ${statusTitle}`}>{stagel.title}</h3>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </div>
    );
}
