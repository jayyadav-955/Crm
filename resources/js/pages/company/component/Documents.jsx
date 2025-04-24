import Modal from '@/components/Modal';
import SelectInput from '@/components/SelectInput';
import TableCard from '@/components/TableCard';
import TextInput from '@/components/TextInput';
import { Button } from '@/components/ui/button';
import { DialogClose, DialogFooter } from '@/components/ui/dialog';
import { AppContext } from '@/context/ContextProvider';
import { document_types } from '@/lib/utils';
import { useForm } from '@inertiajs/react';
import { File } from 'lucide-react';
import { useContext, useState } from 'react';

const Form = ({ company_id, doc }) => {
    const { setOpenModal } = useContext(AppContext);

    const { data, setData, post, processing, errors, setError } = useForm({
        id: doc?.id,
        company_id: company_id,
        document_id: doc?.document_id || '',
        document_file: '',
        document_type: doc?.document_type || '',
    });

    const lengthRules = {
        aadhar: 12,
        pan: 10,
        gst: 15,
        dlt: 8,
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        const maxSize = 2 * 1024 * 1024; // 2MB
        let allowedTypes = ['application/pdf', 'image/png', 'image/jpg', 'image/jpeg'];

        if (file) {
            if (file.size > maxSize) {
                setError('document_file', 'File size exceeds the 2MB limit.');
                setData('document_file', '');
                return;
            }

            if (!allowedTypes.includes(file.type)) {
                setError('document_file', 'Only .pdf, .png, .jpg, .jpeg files are allowed.');
                setData('document_file', '');
                return;
            }

            setData('document_file', file);
            return;
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('company.document.save'), {
            onSuccess: (page) => {
                if (page.props.flash.success) {
                    setOpenModal(false);
                }
            },
        });
    };

    return (
        <form onSubmit={submit}>
            <div className="space-y-3">
                <SelectInput
                    label="Document Type"
                    placeholder="Select Document Type"
                    options={document_types}
                    keys={{ valuekey: 'value', titlekey: 'label' }}
                    value={data.document_type}
                    error={errors.document_type}
                    onValueChange={(value) => setData('document_type', value)}
                />
                <TextInput
                    label="Document ID."
                    value={data.document_id}
                    error={errors.document_id}
                    conditions={{ minLength: lengthRules[data.document_type], maxLength: lengthRules[data.document_type] }}
                    onChange={(e) => setData('document_id', e.target.value)}
                />
                <TextInput
                    type="file"
                    label="File"
                    error={errors.document_file}
                    onChange={(e) => handleFileChange(e)}
                    accept="application/pdf, image/png, image/jpg, image/jpeg"
                />
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline">
                            Close
                        </Button>
                    </DialogClose>
                    <Button type="submit" disabled={processing}>
                        Submit
                    </Button>
                </DialogFooter>
            </div>
        </form>
    );
};

export default function Documents({ company }) {
    const { setOpenModal } = useContext(AppContext);

    const [doc, setDoc] = useState('');

    const addDocument = () => {
        console.log(6755)
        setDoc('');
        setOpenModal(true);
    };

    const editDocument = (doc) => {
        setDoc(doc);
        setOpenModal(true);
    };

    return (
        <div className="rounded-md bg-white shadow">
            {/* <div className="mb-2 flex justify-between">
                <h3 className="text-lg font-bold">Documents</h3>
                <Button size="sm" onClick={() => addDocument()}>
                    Add
                </Button>
            </div> */}

            <div className="flex justify-between border-b border-gray-200 px-6 py-4">
                <h3 className="text-xl font-bold text-gray-800">Documents</h3>
                <Button size="sm" onClick={() => addDocument()}>
                    Add
                </Button>
            </div>

            <Modal title="Document">
                <Form company_id={company.id} doc={doc}/>
            </Modal>

            <TableCard
                columns={['Name', 'Document ID', 'File']}
                data={company.documents}
                path="company.document"
                rows={[
                    { cell: (document) => document_types.find((t) => t.value === document.document_type)?.label },
                    { cell: (document) => document.document_id },
                    {
                        cell: (document) =>
                            document.attachment?.url && (
                                <a href={document.attachment?.url} target="_blank" className="text-primary">
                                    <File />
                                </a>
                            ),
                    },
                ]}
                action={{
                    edit: (document) => {
                        editDocument(document);
                    },
                    delete: true,
                }}
            />
        </div>
    );
}
