import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import TextInput from '@/components/TextInput';
import AppLayout from '@/layouts/app-layout';
import SelectInput from '@/components/SelectInput';
import TextareaInput from '@/components/TextareaInput';
import { useContext, useEffect, useState } from 'react';
import { payment_methods, payment_types } from '@/lib/utils';
import Modal from '@/components/Modal';
import { AppContext } from '@/context/ContextProvider';
import { DialogClose, DialogFooter } from '@/components/ui/dialog';

const CompanyForm = ({ company, services, banks, pendingCredits }) => {

    const { setOpenModal } = useContext(AppContext)

    const [step, setStep] = useState(1);
    const [servicelist, setServicelist] = useState([]);
    const [platformlist, setPlatformlist] = useState([]);

    const { data, setData, post, processing, errors } = useForm({
        category_id: '',
        platform_id: '',
        service_values: {},
        payment_type: '',
        payment_method: '',
        transaction_id: '',
        bank_id: '',
        remark: '',
        amount_paid: 0,
        p_screenshot: '',
        payment_date: ''
    });

    useEffect(() => {
        if (data.category_id) {
            const filteredServices = services?.filter(service => service.category_id == data.category_id);
            setServicelist(filteredServices);
            setPlatformlist(company.services?.filter(service => service.category_id == data.category_id));

            setData('platform_id', '');

            const initialValues = filteredServices.reduce((acc, service) => {
                acc[service.id] = { quantity: 0, unit_price: service.price, extra_quantity: 0 };
                return acc;
            }, {});
            setData('service_values', initialValues);
        }
    }, [data.category_id]);

    const handleServiceChange = (serviceId, field, value) => {
        let newValue = value.trim();

        // Prevent empty values
        if (newValue === '') {
            newValue = '0';
        }

        // Prevent negative values
        else if (/^-/.test(newValue)) {
            newValue = '0';
        }

        // For 'extra_quantity' and 'quantity' fields: disallow fractions
        else if ((field === 'extra_quantity' || field === 'quantity') && /\./.test(newValue)) {
            newValue = Math.floor(parseFloat(newValue)).toString();
        }

        // Preserve valid decimal values for other fields
        else if (/^0\.\d+$/.test(newValue)) {
            newValue = newValue;
        }

        // Remove leading zeros from whole numbers
        else {
            newValue = newValue.replace(/^0+/, '') || '0';
        }

        setData('service_values', {
            ...data.service_values,
            [serviceId]: {
                ...(data.service_values[serviceId] || {}),
                [field]: newValue
            }
        });
    };

    const calculateSubtotal = () => {
        let subtotal = 0;
        let gstSubtotal = 0;

        Object.values(data.service_values).forEach(service => {
            const unit_price = parseFloat(service.unit_price) || 0;
            const quantity = parseFloat(service.quantity) || 0;
            const gstAmt = company.charge_tax ? (unit_price * quantity * 0.18) : 0;

            subtotal += (unit_price * quantity);
            gstSubtotal += gstAmt;
        });

        return {
            subtotal: subtotal.toFixed(2),
            gstSubtotal: gstSubtotal.toFixed(2),
            grandTotal: (subtotal + gstSubtotal).toFixed(2)
        };
    };

    const { subtotal, gstSubtotal, grandTotal } = calculateSubtotal();

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        const maxSize = 2 * 1024 * 1024;
        const allowedTypes = ['application/pdf', 'image/png', 'image/jpg', 'image/jpeg'];

        if (file) {
            if (file.size > maxSize) {
                alert('File size exceeds the 2MB limit.');
                setData('p_screenshot', '');
                return;
            }

            if (!allowedTypes.includes(file.type)) {
                alert('Only .pdf, .png, .jpg, .jpeg files are allowed.');
                setData('p_screenshot', '');
                return;
            }

            setData('p_screenshot', file);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        if (
            data.payment_type !== 'prepaid' &&
            company.credit_limit > 0 &&
            (grandTotal - data.amount_paid) > pendingCredits
        ) {
            setOpenModal(true);
            return;
        }
        post(route('payment.store', company.id));
    };

    const nextStep = () => {
        if (grandTotal > 0) {
            setStep(2);
        }
    };

    return (
        <AppLayout
            headData={{
                title: 'Credit Request Form'
            }}
        >
            <Head title="Credit Request Form" />

            <Modal title="Permission Denied">
                Company does not have enough pending credits.
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline">
                            Close
                        </Button>
                    </DialogClose>
                </DialogFooter>
            </Modal>

            <div className="w-full lg:w-3/4 bg-white p-2 rounded-lg">
                {/* Stepper Navigation */}
                <div className="flex items-center border-b pb-4 gap-2 mb-4">
                    <Button onClick={() => setStep(1)} variant={step === 1 ? 'default' : 'outline'}>
                        Step 1: Service
                    </Button>
                    <Button
                        onClick={nextStep}
                        variant={step === 2 ? 'default' : 'outline'}
                        disabled={grandTotal <= 0 || !data.platform_id}>
                        Step 2: Payment Info
                    </Button>
                </div>
                <form onSubmit={submit} className="space-y-4">
                    {/* Step 1: Service Selection */}
                    {step === 1 && (
                        <>
                            <div className="grid grid-cols-2 gap-2">
                                <SelectInput
                                    label="Service"
                                    placeholder="Select Service"
                                    options={Array.from(company.services?.reduce((map, item) => map.set(item.category_id, item), new Map()).values())}
                                    keys={{ valuekey: 'category_id', titlekey: 'category_name' }}
                                    value={data.category_id.toString()}
                                    error={errors.category_id}
                                    onValueChange={(value) => setData('category_id', value)}
                                />
                                <SelectInput
                                    label="Platform"
                                    placeholder="Select Platform"
                                    options={platformlist}
                                    keys={{ valuekey: 'platform_id', titlekey: 'platform_link' }}
                                    value={data.platform_id.toString()}
                                    error={errors.platform_id}
                                    onValueChange={(value) => setData('platform_id', value)}
                                />
                            </div>

                            <div className="grid grid-cols-6 gap-2 font-bold">
                                <p>Message Type</p>
                                <p>Per Message</p>
                                <p>Quantity</p>
                                <p>GST Amt</p>
                                <p>Total</p>
                                <p>Extra Quantity</p>
                            </div>

                            {servicelist?.map((service) => {
                                const values = data.service_values[service.id] || { quantity: 0, unit_price: 0, extra_quantity: 0 };
                                const gstAmt = company.charge_tax ? (values.unit_price * values.quantity * 0.18).toFixed(2) : '-';
                                const total = company.charge_tax
                                    ? (parseFloat(values.unit_price) * parseFloat(values.quantity) + parseFloat(gstAmt)).toFixed(2)
                                    : (parseFloat(values.unit_price) * parseFloat(values.quantity)).toFixed(2);

                                return (
                                    <div key={service.id} className="grid grid-cols-6 gap-2">
                                        <TextInput value={service.title} readOnly />
                                        <TextInput
                                            type="number"
                                            value={values.unit_price}
                                            onChange={(e) => handleServiceChange(service.id, 'unit_price', e.target.value)}
                                        />
                                        <TextInput
                                            type="number"
                                            value={values.quantity}
                                            step="1"
                                            onChange={(e) => handleServiceChange(service.id, 'quantity', e.target.value)}
                                        />
                                        <TextInput value={gstAmt} readOnly />
                                        <TextInput value={total} readOnly />
                                        <TextInput
                                            type="number"
                                            value={values.extra_quantity}
                                            onChange={(e) => handleServiceChange(service.id, 'extra_quantity', e.target.value)}
                                        />
                                    </div>
                                );
                            })}

                            {/* Display GST and Grand Total */}
                            <div className="grid grid-cols-6 gap-2 font-bold mt-4 border-t pt-4">
                                <p>Subtotal</p>
                                <p></p>
                                <p></p>
                                <p>{company.charge_tax ? gstSubtotal : '-'}</p>
                                <p>{grandTotal}</p>
                                <p></p>
                            </div>

                            <div className="flex justify-end">
                                <Button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        nextStep();
                                    }}
                                    disabled={grandTotal <= 0 || !data.platform_id}
                                >
                                    Next
                                </Button>
                            </div>
                        </>
                    )}

                    {/* Step 2: Payment Information */}
                    {step === 2 && (
                        <div className="grid grid-cols-2 gap-2">
                            <SelectInput
                                label="Payment Type"
                                placeholder="Select Payment Type"
                                options={company.credit_limit === 0 ? payment_types.filter(option => option.value === 'prepaid') : payment_types}
                                keys={{ titlekey: 'label', valuekey: 'value' }}
                                value={data.payment_type}
                                error={errors.payment_type}
                                onValueChange={(value) => setData('payment_type', value)}
                            />

                            {(data.payment_type === 'prepaid' || data.payment_type === 'partial_paid') && (
                                <>
                                    <SelectInput
                                        label="Transaction Type"
                                        placeholder="Select Transaction Type"
                                        options={payment_methods}
                                        keys={{ titlekey: 'label', valuekey: 'value' }}
                                        value={data.payment_method}
                                        error={errors.payment_method}
                                        onValueChange={(value) => setData('payment_method', value)}
                                        disabled={data.payment_type === 'postpaid'}
                                    />
                                    <SelectInput
                                        label="Bank"
                                        placeholder="Select Bank"
                                        options={banks}
                                        keys={{ titlekey: 'bank_name', valuekey: 'id' }}
                                        value={data.bank_id.toString()}
                                        error={errors.bank_id}
                                        onValueChange={(value) => setData('bank_id', value)}
                                        disabled={data.payment_type === 'postpaid'}
                                    />
                                    <TextInput
                                        label="Transaction Id"
                                        value={data.transaction_id}
                                        error={errors.transaction_id}
                                        onChange={(e) => setData('transaction_id', e.target.value)}
                                        disabled={data.payment_type === 'postpaid'}
                                    />
                                    <TextInput
                                        type="file"
                                        label="Payment Screenshot"
                                        error={errors.p_screenshot}
                                        onChange={(e) => handleFileChange(e)}
                                        accept="application/pdf, image/png, image/jpg, image/jpeg"
                                    />
                                    <TextInput
                                        type="date"
                                        label="Payment Date"
                                        value={data.payment_date}
                                        min={data.payment_type !== 'postpaid' 
                                            ? new Date(Date.now() - 86400000).toISOString().split('T')[0] 
                                            : undefined}
                                        max={new Date().toISOString().split('T')[0]} // today
                                        error={errors.payment_date}
                                        onChange={(e) => setData('payment_date', e.target.value)}
                                    />
                                </>
                            )}

                            {data.payment_type === 'partial_paid' && (
                                <>
                                    <TextInput
                                        label="Amount Paid"
                                        type="number"
                                        value={data.amount_paid}
                                        onChange={(e) => {
                                            const value = parseFloat(e.target.value) || 0;
                                            const maxValue = grandTotal > 0 ? grandTotal - 1 : 0;
                                            setData('amount_paid', Math.min(Math.max(0, value), maxValue));
                                        }}
                                    />
                                    <TextInput
                                        label="Amount Pending"
                                        type="number"
                                        value={(grandTotal - data.amount_paid).toFixed(2)}
                                        readOnly
                                    />
                                </>
                            )}

                            <div className="col-span-2">
                                <TextareaInput
                                    label="Remark"
                                    value={data.remark}
                                    onChange={(e) => setData('remark', e.target.value)}
                                    maxLength={255}
                                    required
                                />
                            </div>

                            <div className="col-span-2 flex justify-end">
                                <Button disabled={processing}>Submit</Button>
                            </div>
                        </div>
                    )}
                </form>
            </div>
        </AppLayout>
    );
};

export default CompanyForm;
