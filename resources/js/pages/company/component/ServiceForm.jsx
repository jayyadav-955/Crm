import SelectInput from '@/components/SelectInput';
import TextInput from '@/components/TextInput';
import { Button } from '@/components/ui/button';
import { DialogClose, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { AppContext } from '@/context/ContextProvider';
import { useForm, usePage } from '@inertiajs/react';
import { useContext, useEffect, useState } from 'react'

export default function ServiceForm({ service, selectedPlatforms }) {

  const hdata = usePage().props

  const platforms = hdata.platforms
  const categories = hdata.categories

  const { setOpenModal } = useContext(AppContext)

  const [filteredPlatforms, setFilteredPlatforms] = useState([])

  const { data, setData, post, processing, errors } = useForm({
    company_id: hdata.company.id,
    category_id: service?.category_id || '',
    platform_id: service?.platform_id || '',
    username: service?.username || '',
    status: service?.status ?? true
  });

  useEffect(() => {
    if (data.category_id) {
      let categoryPlatforms = platforms.filter(
        platform => platform.category_id == data.category_id
      );

      if (!service) {
        categoryPlatforms = categoryPlatforms.filter(
          platform => !selectedPlatforms.includes(platform.id)
        );
      }

      setFilteredPlatforms(categoryPlatforms);
    }
  }, [data.category_id, platforms, selectedPlatforms]);

  const submit = (e) => {
    e.preventDefault();
    post(route('company.service.save'), {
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
          <Switch id="status" checked={data.status}
            onCheckedChange={() => setData('status', !data.status)}
          />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Close
            </Button>
          </DialogClose>
          <Button type="submit" disabled={processing}>Submit</Button>
        </DialogFooter>
      </div>
    </form>
  )
}
