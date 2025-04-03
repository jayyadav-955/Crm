import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { useContext, useState } from 'react';
import { File } from 'lucide-react';
import Modal from '@/components/Modal';
import { Button } from '@/components/ui/button';
import { AppContext } from '@/context/ContextProvider';
import ServiceForm from './ServiceForm';
import TableCard from '@/components/TableCard';
import Status from '@/components/Status';

export default function Show({ company }) {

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
        documents: 'Documents',
        services: 'Services'
    };

    return (
        <AppLayout
            headData={{
                title: company.company_name,
            }}
        >
            <Head title="Company Details" />
            <Modal title='Service'>
                <ServiceForm service={service} />
            </Modal>
            <div className="rounded-lg shadow-md">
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
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <h2 className="text-lg font-semibold">Company Name:</h2>
                                <p>{company.company_name}</p>
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">Business Type:</h2>
                                <p>{company.business_type?.title}</p>
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">Client Type:</h2>
                                <p>{company.client_type}</p>
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">Account Manager:</h2>
                                <p>{company.account_manager?.name}</p>
                            </div>
                            <div className="col-span-2">
                                <h2 className="text-lg font-semibold">Address:</h2>
                                <p>{company.address_line}</p>
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">City:</h2>
                                <p>{company.city_state?.district}</p>
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">State:</h2>
                                <p>{company.city_state?.state}</p>
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">Pincode:</h2>
                                <p>{company.pincode}</p>
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">Country:</h2>
                                <p>{company.country}</p>
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">Website:</h2>
                                <a
                                    href={company.website}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-primary hover:underline"
                                >
                                    {company.website}
                                </a>
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">Contact Person:</h2>
                                <p>{company.cp_name}</p>
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">Credit Limit:</h2>
                                <p>₹ {company.credit_limit}/-</p>
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">Credit Days:</h2>
                                <p>{company.credit_days}</p>
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">Created At:</h2>
                                <p>{new Date(company.created_at).toLocaleString()}</p>
                            </div>
                        </div>
                    )}

                    {activeTab === 'contact' && (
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
                    )}

                    {activeTab === 'documents' && (

                        // <div>
                        //     <div className="flex justify-between mb-2">
                        //         <h3 className="text-lg font-bold">Documents</h3>
                        //         <Button onClick={() => addService()}>Add</Button>
                        //     </div>
                        //     <TableCard
                        //         columns={['Title', 'Document Id', 'Document File']}
                        //         data={company.services}
                        //         path="company.service"
                        //         rows={[
                        //             { cell: (service) => service.category?.title },
                        //             { cell: (service) => service.platform?.link },
                        //             { cell: (service) => service.username }
                        //         ]}
                        //         action={{
                        //             edit: (service) => { editService(service) }
                        //         }}
                        //     />
                        // </div>
                        <div className="grid grid-cols-2 gap-4 items-center">
                            <div>
                                <h2 className="text-lg font-semibold">GST No:</h2>
                                <p>{company.gst_no}</p>
                            </div>
                            <div>
                                {company.attachments?.gst_certificates?.url && <a href={company.attachments?.gst_certificates?.url} target='_blank' className="text-primary"><File /></a>}
                            </div>

                            <div>
                                <h2 className="text-lg font-semibold">Aadhar No:</h2>
                                <p>{company.aadhar_no}</p>
                            </div>
                            <div>
                                {company.attachments?.aadhar_cards?.url && <a href={company.attachments?.aadhar_cards?.url} target='_blank' className="text-primary"><File /></a>}
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">PAN No:</h2>
                                <p>{company.pan_no}</p>
                            </div>
                            <div>
                                {company.attachments?.pan_cards?.url && <a href={company.attachments?.pan_cards?.url} target='_blank' className="text-primary"><File /></a>}
                            </div>
                        </div>
                    )}

                    {activeTab === 'services' && (
                        <div>
                            <div className="flex justify-between mb-2">
                                <h3 className="text-lg font-bold">Services</h3>
                                <Button size="sm" onClick={() => addService()}>Add</Button>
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
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
