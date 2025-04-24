import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import Documents from './component/Documents';
import ServiceForm from './component/ServiceForm';

export default function Show({ company }) {
    console.log(company);
    return (
        <AppLayout
            headData={{
                title: company.company_name,
            }}
        >
            <Head title="Company Details" />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Company Info and Contact Info (Left Side) */}
                <div className="grid grid-cols-1 gap-6 lg:col-span-1">
                    {/* Company Info Card */}
                    <div className="rounded-md bg-white shadow">
                        <div className="border-b px-6 py-4">
                             <h2 className="text-xl font-bold text-gray-800">Company Information</h2>
                        </div>
                        <div className="px-6 py-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                                    <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                                        {company.website}
                                    </a>
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold">Contact Person:</h2>
                                    <p>{company.cp_name}</p>
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold">Charge Tax?</h2>
                                    <p>{company.charge_tax ? 'Yes' : 'No'}</p>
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
                        </div>
                    </div>
                </div>

                {/* Services and Documents (Right Side) */}
                <div className="space-y-6 lg:col-span-2">
                    {/* Contact Info Card */}
                    <div className="rounded-md bg-white shadow">
                        <div className="border-b border-gray-200 px-6 py-4">
                            <h3 className="text-xl font-bold text-gray-800">Contact Information</h3>
                        </div>
                        <div className="px-6 py-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                                <div className="col-span-full">
                                    <h2 className="text-lg font-semibold">Address:</h2>
                                    <p>{company.full_address}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <Documents company={company} />

                    <ServiceForm company={company} selectedPlatforms={company.services.map((service) => service.platform_id)} />
                </div>
            </div>
        </AppLayout>
    );
}
