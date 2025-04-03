import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { useContext, useState } from 'react';
import { AppContext } from '@/context/ContextProvider';
import { Button } from '@/components/ui/button';
import NoteForm from '../Notes/Form';
import Modal from '@/components/Modal';
import TableCard from '@/components/TableCard';

export default function Show({ lead, model_type }) {
    const [activeTab, setActiveTab] = useState('general');
    const [note, setNote] = useState(null)
    const { setOpenModal } = useContext(AppContext)

    const addNote = () => {
        setNote(null)
        setOpenModal(true)
    }

    const editNote = (note) => {
        setNote(note)
        setOpenModal(true)
    }

    const tabs = {
        general: 'General Info',
        notes: 'Notes'
    };

    return (
        <AppLayout
            headData={{
                title: lead.title
            }}
        >
            <Head title={lead.title} />
            <Modal title='Note'>
                <NoteForm note={note} model_type={model_type} model_id={lead.id} />
            </Modal>

            <div className="flex flex-col space-y-2 space-x-2 lg:flex-row">
                <div className="flex-1 rounded-lg shadow-md">
                    {/* Tab Buttons */}
                    <div className="flex border-b">
                        {Object.entries(tabs).map(([key, label]) => (
                            <button
                                key={key}
                                onClick={() => setActiveTab(key)}
                                className={`py-2 px-4 rounded-t-lg ${activeTab === key ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'
                                    }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    <div className="p-3">
                        {activeTab === 'general' && (
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <h2 className="text-lg font-semibold">Pipeline</h2>
                                    <p>{lead.pipeline?.title}</p>
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold">Source</h2>
                                    <p>{lead.source?.title}</p>
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold">Agent</h2>
                                    <p>{lead.agent?.name}</p>
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold">Stage</h2>
                                    <p>{lead.stage?.title}</p>
                                </div>
                            </div>
                        )}

                        {activeTab === 'notes' && (
                            <div>
                                <div className="flex justify-between mb-2">
                                    <h3 className="text-lg font-bold">Notes</h3>
                                    <Button size="sm" onClick={() => addNote()}>Add</Button>
                                </div>
                                <TableCard
                                    columns={['Title', 'Description', 'Date']}
                                    data={lead.notes}
                                    path="note"
                                    rows={[
                                        { cell: (note) => note.title },
                                        { cell: (note) => <pre style={{ whiteSpace: 'pre-wrap' }}>{note.description}</pre> },
                                        { cell: (note) => new Date(note.created_at).toLocaleString() }
                                    ]}
                                    action={{
                                        edit: (note) => { editNote(note) },
                                        delete: true,
                                    }}
                                />
                            </div>
                        )}
                    </div>
                </div>
                <div className="w-full rounded-lg max-w-xs shadow-md p-4 bg-white">
                    <h2 className="text-xl font-bold mb-2">Company Info</h2>
                    <p><strong>Name: </strong> {lead.company.company_name}</p>
                    <p><strong>Phone: </strong> {lead.company.phone}</p>
                    <p><strong>Email: </strong> {lead.company.email}</p>
                    <p><strong>City: </strong> {lead.company.city_state?.district}</p>
                </div>
            </div>
        </AppLayout>
    );
}
