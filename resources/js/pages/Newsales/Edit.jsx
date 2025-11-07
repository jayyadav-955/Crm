import React from 'react'
 const Edit = ({props}) => {

    
  return (
        <>
            <form onSubmit={submit}>
                 <div className="w-full bg-white shadow-md p-4 rounded-sm border">
                 <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-2">
                    <TextInput
                        type="text"
                        label="Comapny Name"
                        variable="company"
                        value={data.company}
                        error={errors.company}
                        conditions={conditions.company}
                        onChange={(e) => setData('company', e.target.value)}
                    />
                    <TextInput
                        type="text"
                        label="Name"
                        value={data.name}
                        variable="name"
                        error={errors.name}
                        conditions={conditions.name}
                        onChange={(e) => setData('name', e.target.value)}
                    />
                    <TextInput
                        type="text"
                        label="Designation"
                        variable="designation"
                        value={data.designation}
                        error={errors.designation}
                        conditions={conditions.designation}
                        onChange={(e) => setData('designation', e.target.value)}
                    />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                    <TextInput
                        type="number"
                        label="Phone"
                        variable="phone"
                        value={data.phone}
                        error={errors.phone}
                        conditions={conditions.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                    />
                    <TextInput
                        type="email"
                        label="Email Id"
                        variable="email"
                        value={data.email}
                        error={errors.email}
                        conditions={conditions.email}
                        onChange={(e) => setData('email', e.target.value)}
                    />
                   
                    <TextInput
                        type="text"
                        label="Address"
                        variable="address"
                        value={data.address}
                        error={errors.address}
                        conditions={conditions.address}
                        onChange={(e) => setData('address', e.target.value)}
                    />
                       </div>
                  <div className="grid grid-cols-3 gap-2">
                    <TextInput
                        type="text"
                        label="Revenue"
                        variable="revenue"
                        value={data.revenue}
                        error={errors.revenue}
                        conditions={conditions.revenue}
                        onChange={(e) => setData('revenue', e.target.value)}
                    />
                    <TextareaInput
                        label="Description"
                        value={data.description}
                        error={errors.description}
                        conditions={conditions.description}
                        onChange={(e) => setData('description', e.target.value)}
                    />
                    
                   <TextInput
                        type="text"
                        label="Product"
                        variable="product"
                        value={data.product}
                        error={errors.product}
                        conditions={conditions.product}
                        onChange={(e) => setData('product', e.target.value)}
                    />

                    {/* <DialogFooter> */}
                        {/* <DialogClose asChild> */}
                            <Button type="button" variant="outline" onClick={() => setOpenModal(false)}>
                                Close
                            </Button>
                        {/* </DialogClose> */}
                        <Button type="submit" >
                            Submit
                        </Button>
                    {/* </DialogFooter> */}
                    </div>
                    </div>
                </div>

            </form>
        </>
    )
}
export default Edit