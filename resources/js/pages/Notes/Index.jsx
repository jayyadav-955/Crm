import DataTable from '@/components/DataTable';
import { Button } from '@/components/ui/button';
import { AppContext } from '@/context/ContextProvider';
import AppLayout from '@/layouts/app-layout';
import useRolePermissions from '@/lib/permissionutils';
import { headbuttonclass } from '@/lib/utils';
import { Head, Link } from '@inertiajs/react';
import { useContext, useState } from 'react';
import NoteForm from './Form';
import Modal from '@/components/Modal';

export default function Index() {
    const { can } = useRolePermissions();
    const { setOpenModal } = useContext(AppContext);

    const { setOpenAlertWarn, setAwData } = useContext(AppContext);

    const [note, setNote] = useState('');

    const addNote = () => {
        setNote('');
        setOpenModal(true);
    };

    const editNote = (note) => { 

        setNote(note);
        setOpenModal(true);
    };

    const deleteCompany = (id) => {
        setAwData({
            path: route('note.destroy', id),
            action: 'explode',
        });
        setOpenAlertWarn(true);
    };

    return (
        <AppLayout
            headData={{
                title: 'Notes',
                button: (
                    <Button className={headbuttonclass} onClick={() => addNote()}>
                        Add New
                    </Button>
                ),
            }}
        >
            <Head title="Company" />
            <Modal title={note ? 'Edit Note' : 'Add Note'}>
                <NoteForm note={note} />
            </Modal>
            <DataTable
                dataurl={route('note.fetch')}
                tableid="company_table"
                columns={['Title','Descrption',]}
                rows={[
                    { accessorKey: 'Title', cell: (note) =>note.title },
                    { accessorKey: 'Descrption', cell: (note) => note.description },
                ]}
                action={{
                    edit: (note) => { editNote(note) },
                    delete: (note) => { deleteCompany(note) },
                }}
            />
        </AppLayout>
    );
}
