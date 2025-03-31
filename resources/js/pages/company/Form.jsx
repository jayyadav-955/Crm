import { Head, useForm, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import TextInput from '@/components/TextInput';
import AppLayout from '@/layouts/app-layout';
import TextareaInput from '@/components/TextareaInput';
import { useEffect } from 'react';
import axios from 'axios';
import SelectInput from '@/components/SelectInput';
import { credit_days, headbuttonclass, tnumber } from '@/lib/utils';
import useRolePermissions from '@/lib/permissionutils';

const CompanyForm = ({ company, businesstypes }) => {

    const { can } = useRolePermissions()

    const { data, setData, post, put, processing, errors, setError } = useForm({
        company_name: '',
        business_type: '',
        client_type: '',
        email: '',
        a_email: '',
        phone: '',
        a_phone: '',
        address_line: '',
        pincode: '',
        city: '',
        state: '',
        country: 'India',
        gst_no: '',
        aadhar_no: '',
        pan_no: '',

        gst_file: '',
        aadhar_file: '',
        pan_file: '',

        website: '',
        cp_name: '',

        credit_limit: '0',
        credit_days: 0,

        ...company
    });

    const conditions = {
        company_name: { required: true, maxLength: 100 },
        email: { required: false, maxLength: 100 },
        a_email: { required: false, maxLength: 100 },

        phone: { required: true, minLength: 10, maxLength: 10 },
        a_phone: { required: false, minLength: 10, maxLength: 10 },

        address_line: { maxLength: 255 },
        pincode: { required: true, maxLength: 6 },
        country: { required: true, maxLength: 50 },

        gst_no: { minLength: 15, maxLength: 15 },
        aadhar_no: { minLength: 12, maxLength: 12 },
        pan_no: { minLength: 10, maxLength: 10 },

        website: { maxLength: 100 },
        cp_name: { maxLength: 100 }
    };

    const fetchPostalData = async (pincode) => {
        if (pincode?.length === 6 && data.country === "India") {

            setData(prevState => ({
                ...prevState,
                state: 'Loading...',
                city: 'Loading...'
            }));

            try {
                const response = await axios.get(route('pincode.search', pincode));
                if (response.data && response.data.status === "success") {
                    const pincodedata = response.data.data;
                    if (pincodedata) {
                        setData(prevState => ({
                            ...prevState,
                            state: pincodedata.state,
                            city: pincodedata.district
                        }));
                        setError({
                            ...errors,
                            ['pincode']: '',
                        });
                    } else {
                        setData(prevState => ({
                            ...prevState,
                            state: '',
                            city: ''
                        }));
                        setError({
                            ...errors,
                            ['pincode']: 'Pincode not found!',
                        });
                    }
                }
            } catch (error) {
                setData(prevState => ({
                    ...prevState,
                    state: '',
                    city: ''
                }));
                setError({
                    ...errors,
                    ['pincode']: 'Something went wrong!',
                });
            }
        }
    };

    useEffect(() => {
        fetchPostalData(data.pincode);
    }, [data.pincode]);

    const handleFileChange = (e, fieldName) => {
        const file = e.target.files[0];
        const maxSize = 2 * 1024 * 1024; // 2MB
        let allowedTypes = ['application/pdf', 'image/png', 'image/jpg', 'image/jpeg'];

        if (file) {
            if (file.size > maxSize) {
                setError(fieldName, 'File size exceeds the 2MB limit.');
                setData(fieldName, '');
                return;
            }

            if (!allowedTypes.includes(file.type)) {
                setError(fieldName, 'Only .pdf, .png, .jpg, .jpeg files are allowed.');
                setData(fieldName, '');
                return;
            }

            setData(fieldName, file);
            return
        }
    };

    const submit = (e) => {
        e.preventDefault();
        if (company) {
            put(route('company.update', company.id));
        } else {
            post(route('company.store'));
        }
    };

    return (
        <AppLayout
            headData={{
                title: company ? "Edit Company" : "Create Company",
                button: <Button className={headbuttonclass} type="submit" form="companyForm" disabled={processing}>Save</Button>,
            }}
        >
            <Head title="Create Company" />
            <div className="w-full lg:w-3/4 bg-white shadow-md p-4 rounded-sm border">
                <form onSubmit={submit} id="companyForm" className="space-y-4">
                    <div className="grid grid-cols-3 gap-2">
                        <TextInput
                            label="Company Name"
                            value={data.company_name}
                            error={errors.company_name}
                            conditions={conditions.company_name}
                            onChange={(e) => setData('company_name', e.target.value)}
                        />
                        <SelectInput
                            label="Business Type"
                            placeholder="Select Business Type"
                            options={businesstypes}
                            keys={{ valuekey: 'id', titlekey: 'title' }}
                            value={data.business_type.toString()}
                            error={errors.business_type}
                            onValueChange={(value) => setData('business_type', value)}
                        />
                        <SelectInput
                            label="Client Type"
                            placeholder="Select Client Type"
                            options={['Admin', 'Reseller', 'User']}
                            value={data.client_type}
                            error={errors.client_type}
                            onValueChange={(value) => setData('client_type', value)}
                        />
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                        <TextInput
                            type="email"
                            label="Email"
                            value={data.email}
                            error={errors.email}
                            conditions={conditions.email}
                            onChange={(e) => setData('email', e.target.value)}
                        />
                        <TextInput
                            type="email"
                            label="Alternate Email"
                            value={data.a_email}
                            error={errors.a_email}
                            conditions={conditions.a_email}
                            onChange={(e) => setData('a_email', e.target.value)}
                        />
                        <TextInput
                            label="Phone"
                            value={tnumber(data.phone)}
                            error={errors.phone}
                            conditions={conditions.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                        />
                        <TextInput
                            label="Alternate Phone"
                            value={tnumber(data.a_phone)}
                            error={errors.a_phone}
                            conditions={conditions.a_phone}
                            onChange={(e) => setData('a_phone', e.target.value)}
                        />
                    </div>

                    <TextareaInput
                        label="Address"
                        value={data.address_line}
                        error={errors.address_line}
                        conditions={conditions.address_line}
                        onChange={(e) => setData('address_line', e.target.value)}
                    />

                    <div className="grid grid-cols-4 gap-2">
                        <TextInput
                            type="text"
                            label="Pincode"
                            value={tnumber(data.pincode)}
                            error={errors.pincode}
                            conditions={conditions.pincode}
                            onChange={(e) => setData('pincode', e.target.value)}
                        />
                        <TextInput
                            label="City"
                            value={data.city}
                            // onChange={(e) => setData('city', e.target.value)}
                            readOnly
                        />
                        <TextInput
                            label="State"
                            value={data.state}
                            // onChange={(e) => setData('state', e.target.value)}
                            readOnly
                        />
                        <TextInput
                            label="Country"
                            value={data.country}
                            error={errors.country}
                            conditions={conditions.country}
                            onChange={(e) => setData('country', e.target.value)}
                        />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                        <TextInput
                            label="GST No."
                            value={data.gst_no}
                            error={errors.gst_no}
                            conditions={conditions.gst_no}
                            onChange={(e) => setData('gst_no', e.target.value)}
                        />
                        <TextInput
                            label="Aadhar No."
                            value={data.aadhar_no}
                            error={errors.aadhar_no}
                            conditions={conditions.aadhar_no}
                            onChange={(e) => setData('aadhar_no', e.target.value)}
                        />
                        <TextInput
                            label="PAN No."
                            value={data.pan_no}
                            error={errors.pan_no}
                            conditions={conditions.pan_no}
                            onChange={(e) => setData('pan_no', e.target.value)}
                        />
                    </div>

                    {!company && <div className="grid grid-cols-3 gap-2">
                        <TextInput
                            type="file"
                            label="GST Certificate."
                            // value={data.gst_file}
                            error={errors.gst_file}
                            onChange={(e) => handleFileChange(e, 'gst_file')}
                            accept="application/pdf, image/png, image/jpg, image/jpeg"
                        />
                        <TextInput
                            type="file"
                            label="Aadhar Card"
                            // value={data.aadhar_file}
                            error={errors.aadhar_file}
                            onChange={(e) => handleFileChange(e, 'aadhar_file')}
                            accept="application/pdf, image/png, image/jpg, image/jpeg"
                        />
                        <TextInput
                            type="file"
                            label="PAN Card."
                            // data={data.pan_file}
                            error={errors.pan_file}
                            onChange={(e) => handleFileChange(e, 'pan_file')}
                            accept="application/pdf, image/png, image/jpg, image/jpeg"
                        />
                    </div>}

                    <div className="grid grid-cols-2 gap-2">
                        <TextInput
                            type="url"
                            label="Website"
                            value={data.website}
                            error={errors.website}
                            conditions={conditions.website}
                            onChange={(e) => setData('website', e.target.value)}
                        />

                        <TextInput
                            type="text"
                            label="Contact Person Name"
                            value={data.cp_name}
                            error={errors.cp_name}
                            conditions={conditions.cp_name}
                            onChange={(e) => setData('cp_name', e.target.value)}
                        />
                    </div>

                    {can('company-finance') &&
                        <div className="grid grid-cols-2 gap-2">
                            <TextInput
                                type="text"
                                label="Credit Limit"
                                value={tnumber(data.credit_limit)}
                                onChange={(e) => setData('credit_limit', e.target.value)}
                            />

                            <SelectInput
                                label="Credit Days"
                                placeholder="Select Credit Days"
                                options={credit_days}
                                keys={{ valuekey: 'value', titlekey: 'label' }}
                                value={data.credit_days.toString()}
                                error={errors.credit_days}
                                onValueChange={(value) => setData('credit_days', value)}
                            />
                        </div>}
                </form>
            </div>
        </AppLayout>

    );
};

export default CompanyForm;