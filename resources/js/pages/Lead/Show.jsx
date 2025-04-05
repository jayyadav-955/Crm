import Modal from '@/components/Modal';
import { AppContext } from '@/context/ContextProvider';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Check, Mail, MapPin, Phone } from 'lucide-react';
import { useContext, useState } from 'react';
import NoteForm from '../Notes/Form';
import Agent from './components/Agent';
import Note from './components/Note';
import Stage from './components/Stage';

export default function Show({ lead, model_type }) {
    // console.log(lead.notes);
    // console.log(lead.notes[0].title);

    const [activeTab, setActiveTab] = useState('general');
    const [note, setNote] = useState(null);
    const { setOpenModal } = useContext(AppContext);

    const addNote = () => {
        setNote(null);
        setOpenModal(true);
    };

    const editNote = (note) => {
        setNote(note);
        setOpenModal(true);
    };

    const tabs = {
        general: 'General Info',
        notes: 'Notes',
    };

    return (
        <AppLayout
            headData={{
                title: lead.title,
            }}
        >
            <Head title={lead.title} />
            <Modal title="Note">
                <NoteForm note={note} model_type={model_type} model_id={lead.id} />
            </Modal>

            <div className="flex flex-col gap-4 lg:flex-row">
                <div className="flex-1 space-y-4">
                    {/* company details */}

                    <div className="rounded bg-white shadow">
                        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                            <div className="md:flex md:items-center md:justify-between">
                                <div className="min-w-0 flex-1">
                                    <h1 className="text-2xl leading-7 font-bold text-gray-900 sm:truncate sm:text-3xl">
                                        {lead.company.company_name}
                                    </h1>
                                    <div className="mt-1 flex flex-col sm:mt-0 sm:flex-row sm:flex-wrap sm:space-x-6">
                                        <div className="mt-2 flex items-center space-x-2 text-sm text-gray-500">
                                            <MapPin size={16} />
                                            <span>{lead.company.city_state?.district}</span>
                                        </div>
                                        <div className="mt-2 flex items-center text-sm text-gray-500">
                                            <span className="inline-flex rounded-full bg-green-100 px-2 text-xs leading-5 font-semibold text-green-800">
                                                Hot Lead
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-5 flex lg:mt-0 lg:ml-4">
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
                                </div>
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
                            <div className="grid grid-cols-1 border-b py-4 md:grid-cols-3">
                                <div className="font-medium text-gray-700">Title</div>
                                <div className="col-span-2 text-gray-800">{lead.title}</div>
                            </div>
                            <div className="grid grid-cols-1 border-b py-4 md:grid-cols-3">
                                <div className="font-medium text-gray-700">Contact Person</div>
                                <div className="col-span-2 text-gray-800">{lead.company.cp_name}</div>
                            </div>

                            <div className="grid grid-cols-1 border-b py-4 md:grid-cols-3">
                                <div className="font-medium text-gray-700">Email</div>
                                <div className="col-span-2 text-gray-800">{lead.company.email}</div>
                            </div>

                            <div className="grid grid-cols-1 border-b py-4 md:grid-cols-3">
                                <div className="font-medium text-gray-700">Phone</div>
                                <div className="col-span-2 text-gray-800">{lead.company.phone}</div>
                            </div>

                            <div className="grid grid-cols-1 border-b py-4 md:grid-cols-3">
                                <div className="font-medium text-gray-700">Source</div>
                                <div className="col-span-2 text-gray-800">{lead.source?.title}</div>
                            </div>

                            <div className="grid grid-cols-1 border-b py-4 md:grid-cols-3">
                                <div className="font-medium text-gray-700">Description</div>
                                <div className="col-span-2 text-gray-800">
                                    <p>{lead.description}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 py-4 md:grid-cols-3">
                                <div className="font-medium text-gray-700">Services</div>
                                {/* add map here based on  */}

                                <div className="col-span-2 space-y-4">
                                    <div className="space-y-3">
                                        {lead.categories.map((item, index) => (
                                            <div className="rounded bg-gray-50 p-3" key={index}>
                                                <span className="text-gray-800">{item.title}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* lead details closed */}

                    {/* open notes */}
                    <Note notes={lead.notes} />
                    {/* close notes */}
                </div>

                {/* stage details */}

                <div className="w-full max-w-xs">
                    <div className="space-y-4 lg:col-span-1">
                        <Agent agent={lead.agent} />
                        <Stage/>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
