import SelectInput from '@/components/SelectInput';
import Status from '@/components/Status';
import TableCard from '@/components/TableCard';
import TextInput from '@/components/TextInput';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const Form = ({ service,selectedPlatforms, setOpenServiceModal }) => {
    const hdata = usePage().props;

    const platforms = hdata.platforms;

    const categories = hdata.categories;

    const [filteredPlatforms, setFilteredPlatforms] = useState([]);

    const { data, setData, post, processing, errors } = useForm({
        company_id: hdata.company.id,
        category_id: service?.category_id || '',
        platform_id: service?.platform_id || '',
        username: service?.username || '',
        status: service?.status ?? true,
    });

    useEffect(() => {
        if (data.category_id) {
            let categoryPlatforms = platforms.filter((platform) => platform.category_id == data.category_id);

            if (!service) {
                categoryPlatforms = categoryPlatforms.filter((platform) => !selectedPlatforms.includes(platform.id));
            }

            setFilteredPlatforms(categoryPlatforms);
        }
    }, [data.category_id, platforms, selectedPlatforms, service]);

    const submit = (e) => {
        e.preventDefault();
        post(route('company.service.save'), {
            onSuccess: (page) => {
                if (page.props.flash.success) {
                    setOpenServiceModal(false);
                }
            },
        });
    };

    return (
        <form onSubmit={submit}>
            <div className="space-y-3">
                <SelectInput
                    label="Service Category"
                    placeholder="Select Service Category"
                    options={categories}
                    keys={{ valuekey: 'id', titlekey: 'title' }}
                    value={data.category_id?.toString()}
                    error={errors.category_id}
                    onValueChange={(value) => setData('category_id', value)}
                    disabled={service}
                />
                <SelectInput
                    label="Service Platform"
                    placeholder="Select Platform"
                    options={filteredPlatforms}
                    keys={{ valuekey: 'id', titlekey: 'link' }}
                    value={data.platform_id?.toString()}
                    error={errors.platform_id}
                    onValueChange={(value) => setData('platform_id', value)}
                    disabled={service}
                />
                <TextInput
                    type="text"
                    label="Username"
                    variable="username"
                    value={data.username}
                    error={errors.username}
                    conditions={{ required: true, maxLength: 100 }}
                    onChange={(e) => setData('username', e.target.value)}
                />
                <div className="flex items-center space-x-2">
                    <Label htmlFor="status">Status</Label>
                    <Switch id="status" checked={data.status} onCheckedChange={() => setData('status', !data.status)} />
                </div>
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

export default function ServiceForm({ company, selectedPlatforms }) {
    const [openServiceModal, setOpenServiceModal] = useState(false);

    const [service, setService] = useState(null);

    const addService = () => {
        setService(null);
        setOpenServiceModal(true);
    };

    const editService = (service) => {
        setService(service);
        setOpenServiceModal(true);
    };

    return (
        <div className="rounded-md bg-white shadow">
            <div className="flex justify-between border-b border-gray-200 px-6 py-4">
                <h3 className="text-xl font-bold text-gray-800">Services</h3>
                <Button size="sm" onClick={() => addService()}>
                    Add
                </Button>
            </div>
            <Dialog open={openServiceModal} onOpenChange={setOpenServiceModal}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>{service ? 'Edit Service' : 'Add Service'}</DialogTitle>
                        <DialogDescription className="hidden"></DialogDescription>
                    </DialogHeader>
                    <Form service={service} selectedPlatforms={selectedPlatforms} setOpenServiceModal={setOpenServiceModal}/>
                </DialogContent>
            </Dialog>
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
                    edit: (service) => {
                        editService(service);
                    },
                    delete: true,
                }}
            />
        </div>
    );
}
