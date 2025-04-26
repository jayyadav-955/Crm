import { useState } from 'react';

import Modal from '@/components/Modal';
import TextInput from '@/components/TextInput';
import { Button } from '@/components/ui/button';
import { DialogClose, DialogFooter } from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
// const { hasAnyPermission } = useRolePermissions();

const EditPayment = ({ order }) => {
    const [step, setStep] = useState(1);
    const { data, setData, post, processing, errors } = useForm({
        platform_url: order?.platform_url.link || '',
        service: order.service.title || '',
        order_items: order.order_items || {},
        charge_tax: order.company.charge_tax,
        payment_type: order.payment_type,
    });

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

        // setData('order_items', {
        //     ...data.order_items,
        //     [serviceId]: {
        //         ...(data.order_items[serviceId] || {}),
        //         [field]: newValue,
        //     },
        // });

        const updatedItems = data.order_items.map((item) => {
            if (item.service_id === serviceId) {
                return {
                    ...item,
                    [field]: newValue,
                };
            }

            return item;
        });

        setData('order_items', updatedItems);
    };

    const calculateSubtotal = () => {
        let subtotal = 0;
        let gstSubtotal = 0;
        Object.values(data.order_items).forEach((service) => {
            const unit_price = parseFloat(service.unit_price) || 0;
            const quantity = parseFloat(service.quantity) || 0;
            const gstAmt = service.tax_percent ? unit_price * quantity * 0.18 : 0;

            subtotal += unit_price * quantity;
            gstSubtotal += gstAmt;
        });

        return {
            subtotal: subtotal.toFixed(2),
            gstSubtotal: gstSubtotal.toFixed(2),
            grandTotal: (subtotal + gstSubtotal).toFixed(2),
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

        post(route('payment.update', order.id));
    };

    return (
        <AppLayout
            headData={{
                title: 'Credit Request Form',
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

            <div className="w-full rounded-lg bg-white p-2 lg:w-3/4">
                {/* Stepper Navigation */}
                <div className="mb-4 flex items-center gap-2 border-b pb-4">
                    <Button onClick={() => setStep(1)} variant={step === 1 ? 'default' : 'outline'}>
                        Step 1: Service
                    </Button>
                </div>
                <form onSubmit={submit} className="space-y-4">
                    {/* Step 1: Service Selection */}
                    {step === 1 && (
                        <>
                            <div className="grid grid-cols-2 gap-2">
                                <TextInput label="Service" placeholder="Select Service" value={data.service} readOnly />
                                <TextInput label="Platform" placeholder="Select Platform" value={data.platform_url} readOnly />
                            </div>

                            <div className="grid grid-cols-6 gap-2 font-bold">
                                <p>Message Type</p>
                                <p>Per Message</p>
                                <p>Quantity</p>
                                <p>GST Amt</p>
                                <p>Total</p>
                                <p>Extra Quantity</p>
                            </div>

                            {data.order_items?.map((service) => {
                                const values = { quantity: service.quantity, unit_price: service.unit_price, extra_quantity: service.extra_quantity };
                                const gstAmt = service.tax_percent ? (values.unit_price * values.quantity * 0.18).toFixed(2) : '-';
                                const total = service.tax_percent
                                    ? (parseFloat(values.unit_price) * parseFloat(values.quantity) + parseFloat(gstAmt)).toFixed(2)
                                    : (parseFloat(values.unit_price) * parseFloat(values.quantity)).toFixed(2);

                                return (
                                    <div key={service.service_id} className="grid grid-cols-6 gap-2">
                                        <TextInput value={service.service_name} readOnly />
                                        <TextInput
                                            type="number"
                                            value={values.unit_price}
                                            onChange={(e) => handleServiceChange(service.service_id, 'unit_price', e.target.value)}
                                            readOnly
                                        />
                                        <TextInput
                                            type="number"
                                            value={values.quantity}
                                            step="1"
                                            onChange={(e) => handleServiceChange(service.service_id, 'quantity', e.target.value)}
                                        />
                                        <TextInput value={gstAmt} readOnly />
                                        <TextInput value={total} readOnly />
                                        <TextInput
                                            type="number"
                                            value={values.extra_quantity}
                                            onChange={(e) => handleServiceChange(service.service_id, 'extra_quantity', e.target.value)}
                                        />
                                    </div>
                                );
                            })}

                            {/* Display GST and Grand Total */}
                            <div className="mt-4 grid grid-cols-6 gap-2 border-t pt-4 font-bold">
                                <p>Subtotal</p>
                                <p></p>
                                <p></p>
                                <p>{order.company.charge_tax ? gstSubtotal : '-'}</p>
                                <p>{grandTotal}</p>
                                <p></p>
                            </div>

                            <div className="flex justify-end">
                                <div className="col-span-2 flex justify-end">
                                    <Button disabled={processing}>Submit</Button>
                                </div>
                            </div>
                        </>
                    )}
                </form>
            </div>
        </AppLayout>
    );
};

export default EditPayment;
