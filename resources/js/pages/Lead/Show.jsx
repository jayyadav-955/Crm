import Modal from '@/components/Modal';
import { AppContext } from '@/context/ContextProvider';
import AppLayout from '@/layouts/app-layout';
import useRolePermissions from '@/lib/permissionutils';
import { Head, Link, router, WhenVisible } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, PenIcon } from 'lucide-react';
import { useContext, useState } from 'react';
import Agent from './components/Agent';
import Note from './components/Note';
import Stage from './components/Stage';
import LeadEdit from './Edit';

export default function Show({ lead, leadsources, categories, can_edit }) {
    const { setOpenModal } = useContext(AppContext);

    const { can, hasAnyPermission } = useRolePermissions();

    const editLead = () => {
        setOpenModal(true);
    };

    const [expanded, setExpanded] = useState(false);

    const typeOptions = [
        { value: 'Hot', color: 'bg-red-100 text-red-800' },
        { value: 'Warm', color: 'bg-yellow-100 text-yellow-800' },
        { value: 'Cold', color: 'bg-blue-100 text-blue-800' },
    ];

    const currentType = typeOptions.find((opt) => opt.value === lead.type);
    const otherTypes = typeOptions.filter((opt) => opt.value !== lead.type);

    const handleSelect = (type) => {
        if (type != lead.type) {
            // setProcessing(true)
            router.visit(route('lead.typeupdate', lead.id), {
                method: 'patch',
                data: {
                    type: type,
                },
                only: ['lead', 'flash'],
                preserveState: true,
                preserveScroll: true,
                onFinish: () => {
                    setExpanded(false);
                },
            });
        }
    };

    return (
        <AppLayout
            headData={{
                title: lead.title,
            }}
        >
            <Head title={lead.title} />

            <Modal title="Edit Lead">
                <WhenVisible data={['leadsources', 'categories']} buffer={500} fallback={<div>Loading...</div>}>
                    <LeadEdit lead={lead} />
                </WhenVisible>
            </Modal>

            <div className="flex flex-col gap-4 lg:flex-row">
                <div className="flex-1 space-y-4">
                    {/* company details */}
                    <div className="rounded bg-white shadow">
                        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                            <div className="md:flex md:items-center md:justify-between">
                                <div className="min-w-0 flex-1">
                                    <h1 className="text-2xl leading-7 font-bold text-gray-900 sm:truncate">{lead.company.company_name}</h1>
                                    <div className="mt-1 flex flex-col sm:mt-0 sm:flex-row sm:flex-wrap sm:space-x-6">
                                        <div className="mt-2 flex items-center space-x-2 text-sm text-gray-500">
                                            <MapPin size={16} />
                                            <span>{lead.company.city_state?.district}</span>
                                        </div>
                                        <div className="relative mt-2 w-40 text-sm">
                                            <div className="flex items-center space-x-2">
                                                <motion.button
                                                    layout
                                                    onClick={() => setExpanded((prev) => !prev)}
                                                    className={`rounded-full border px-2 py-1 text-xs font-semibold ${currentType?.color} cursor-pointer border-transparent`}
                                                >
                                                    {currentType?.value}
                                                </motion.button>
                                            </div>

                                            <AnimatePresence>
                                                {expanded && (
                                                    <motion.div
                                                        key="options"
                                                        initial={{ opacity: 0, x: 20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        exit={{ opacity: 0, x: 20 }}
                                                        transition={{ duration: 0.2 }}
                                                        className="absolute top-10 left-0 z-10 flex space-x-2 rounded-lg bg-white p-2 shadow"
                                                    >
                                                        {otherTypes.map((opt) => (
                                                            <button
                                                                key={opt.value}
                                                                onClick={() => handleSelect(opt.value)}
                                                                className={`rounded-full border px-3 py-1 text-xs font-semibold ${opt.color} border-transparent transition hover:brightness-90`}
                                                            >
                                                                {opt.value}
                                                            </button>
                                                        ))}
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    </div>
                                </div>
                                {/* <div className="mt-5 flex lg:mt-0 lg:ml-4">
                                    <span className="ml-3 hidden sm:block">
                                        <button
                                            type="button"
                                            className="inline-flex items-center space-x-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
                                        >
                                            <Mail size={16} />
                                            <span>Email</span>
                                        </button>
                                    </span>
                                    <span className="ml-3 hidden sm:block">
                                        <button
                                            type="button"
                                            className="inline-flex items-center space-x-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
                                        >
                                            <Phone size={16} />
                                            <span>Call</span>
                                        </button>
                                    </span>
                                    <span className="sm:ml-3">
                                        <button
                                            type="button"
                                            className="inline-flex items-center space-x-2 rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
                                        >
                                            <Check size={20} />
                                            <span>Convert to Deal</span>
                                        </button>
                                    </span>
                                </div> */}
                                {can_edit && (
                                    <button onClick={editLead} className="text-blue-500">
                                        <PenIcon size={18} />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                    {/* company details */}

                    {/* lead details opened */}
                    <div className="rounded-md bg-white shadow">
                        <div className="border-b px-6 py-4">
                            <h2 className="text-xl font-bold text-gray-800">Lead Information</h2>
                        </div>

                        <div className="px-6 py-2">
                            {[
                                { Title: lead.title },
                                { 'Contact Person': lead.company.cp_name },
                                { Email: lead.company.email },
                                { Phone: lead.company.phone },
                                { Source: lead.source?.title },
                                { Description: <p>{lead.description}</p> },
                                {
                                    Services: (
                                        <div className="gap-2">
                                            {lead.categories.map((item, index) => (
                                                <div key={index} className="flex items-center justify-between gap-4 py-2">
                                                    <div className="rounded bg-gray-100 px-2 py-0.5">{item.title}</div>

                                                    <Link
                                                        href={route('ticket.lead')}
                                                        method="get"
                                                        data={{ lead: lead.id, service: item.id }}
                                                        className="text-sm text-blue-500 hover:underline"
                                                    >
                                                        Create Ticket
                                                    </Link>
                                                </div>
                                            ))}
                                        </div>
                                    ),
                                },
                            ].map((item, index) => {
                                const key = Object.keys(item)[0];
                                const value = item[key];
                                return (
                                    <div key={index} className="flex justify-between py-2">
                                        <div className="font-medium text-gray-700">{key}</div>
                                        <div className="text-gray-800">{value}</div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    {/* lead details closed */}

                    <WhenVisible data="notes" lazy>
                        <Note notes={lead.notes} />
                    </WhenVisible>
                </div>

                {/* stage details */}

                <div className="w-full max-w-xs">
                    <div className="space-y-4 lg:col-span-1">
                        <Agent />
                        <Stage />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
