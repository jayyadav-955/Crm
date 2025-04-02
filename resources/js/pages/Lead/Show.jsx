import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { useContext, useState } from 'react';
import Modal from '@/components/Modal';
import { AppContext } from '@/context/ContextProvider';

export default function Show({ lead }) {
console.log(lead)
    const [activeTab, setActiveTab] = useState('general');
    const [service, setService] = useState(null)
    const { setOpenModal } = useContext(AppContext)

    const addService = () => {
        setService(null)
        setOpenModal(true)
    }

    const editService = (service) => {
        setService(service)
        setOpenModal(true)
    }

    const tabs = {
        general: 'General Info',
        contact: 'Contact Info',
        services: 'Services'
    };

    return (
        <AppLayout
            headData={{
                title: lead.title
            }}
        >
            <Head title={lead.title} />
            {/* <Modal title='Service'>
                <ServiceForm service={service} />
            </Modal> */}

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

                        {/* {activeTab === 'contact' && (
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <h2 className="text-lg font-semibold">Phone:</h2>
                                <p>{company.phone}</p>
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">Alternate Phone:</h2>
                                <p>{company.a_phone}</p>
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">Email:</h2>
                                <p>{company.email}</p>
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">Alternate Email:</h2>
                                <p>{company.a_email}</p>
                            </div>
                        </div>
                    )} */}

                        {/* {activeTab === 'services' && (
                        <div>
                            <div className="flex justify-between mb-2">
                                <h3 className="text-lg font-bold">Services</h3>
                                <Button onClick={() => addService()}>Add</Button>
                            </div>
                            <TableCard
                                columns={['Name', 'Platform', 'Username', 'Status']}
                                data={company.services}
                                path="company.service"
                                rows={[
                                    { cell: (service) => service.category?.title },
                                    { cell: (service) => service.platform?.link },
                                    { cell: (service) => service.username },
                                    { cell: (service) => <Status status={service.status} /> },
                                ]}
                                action={{
                                    edit: (service) => { editService(service) },
                                    delete: true,
                                }}
                            />
                        </div>
                    )} */}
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
