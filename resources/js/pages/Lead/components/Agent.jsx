import { router, usePage } from "@inertiajs/react";
import { PenIcon, CheckIcon, ChevronDownIcon, LoaderIcon, LoaderCircleIcon } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import useRolePermissions from "@/lib/permissionutils";

export default function Agent() {
    const { leadid, agent, salesagents } = usePage().props;

    const { can } = useRolePermissions()

    const [editing, setEditing] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef();

    const [processing, setProcessing] = useState(false)

    const handleEditClick = () => {
        setEditing(true);
        setDropdownOpen(true);
    };

    const handleSelect = (selectedAgent) => {
        setDropdownOpen(false);
        setEditing(false);

        if (agent.id != selectedAgent.id) {
            setProcessing(true)
            router.visit(route('lead.agentupdate', leadid), {
                method: 'patch',
                data: {
                    agent_id: selectedAgent.id,
                },
                only: ['agent', 'flash'],
                preserveState: true,
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setEditing(false);
                },
            })
        }
    };

    // Close dropdown on click outside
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
        <div className="bg-white hover:bg-gray-50 shadow rounded-2xl relative" ref={dropdownRef}>
            <div className="group flex items-center justify-between px-6 py-5 transition-all">
                <div className="flex-1">
                    <AnimatePresence mode="wait">
                        {editing ? (
                            <motion.div
                                key="dropdown"
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                transition={{ duration: 0.2 }}
                                className="relative"
                            >
                                <button
                                    onClick={() => setDropdownOpen(!dropdownOpen)}
                                    className="w-full flex items-center justify-between border border-gray-300 rounded-md px-3 py-2 text-sm shadow-sm focus:ring-2 focus:ring-blue-300"
                                >
                                    <span>{agent?.name || "Select Agent"}</span>
                                    <ChevronDownIcon size={16} />
                                </button>

                                <AnimatePresence>
                                    {dropdownOpen && (
                                        <motion.ul
                                            initial={{ opacity: 0, y: -5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -5 }}
                                            transition={{ duration: 0.15 }}
                                            className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto"
                                        >
                                            {salesagents.map((sa) => (
                                                <li
                                                    key={sa.id}
                                                    onClick={() => handleSelect(sa)}
                                                    className={`px-4 py-2 text-sm cursor-pointer hover:bg-blue-50 flex justify-between items-center ${agent?.id === sa.id ? "bg-blue-100" : ""
                                                        }`}
                                                >
                                                    {sa.name}
                                                    {agent?.id === sa.id && <CheckIcon size={16} />}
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
                                className="text-gray-800 font-semibold text-xl"
                            >
                                {processing ? (
                                    <LoaderCircleIcon className="animate-spin text-blue-500" />
                                ) : (
                                    agent?.name || "No Agent Assigned"
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {can('edit-lead') && can('assign-lead') &&!editing && (
                    <div
                        className="ml-4 rounded-full p-2 transition-all hover:bg-gray-200 cursor-pointer hidden group-hover:block"
                        onClick={handleEditClick}
                    >
                        <PenIcon size={18} className="text-gray-600" />
                    </div>
                )}
            </div>
        </div>
    );
};