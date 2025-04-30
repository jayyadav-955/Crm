import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { PenIcon, TrashIcon } from "lucide-react"
import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import { AppContext } from "@/context/ContextProvider";
import { useContext } from "react";

export default function TableCard({ columns, data, rows, path, action }) {
    const { setOpenAlertWarn, setAwData } = useContext(AppContext)

    const destroy = (id) => {
        setOpenAlertWarn(true)
        setAwData({
            path: route(`${path}.destroy`, id),
            action: 'explode'
        })
    };

    return (
        <div className="overflow-x-auto border rounded-sm p-2">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[100px]">Sr.No</TableHead>
                        {columns.map((column, index) => (
                            <TableHead key={index}>{column}</TableHead>
                        ))}
                        {action && <TableHead className="text-right">Action</TableHead>}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data && data.length > 0 ? data.map((rowdata, rowIndex) => (
                        <TableRow key={rowIndex}>
                            <TableCell className="font-medium">{rowIndex + 1}</TableCell>
                            {rows.map((datakey, cellIndex) => (
                                <TableCell key={cellIndex}>
                                    {datakey.cell(rowdata)}
                                </TableCell>
                            ))}
                            {action && (
                                <TableCell className="text-right py-0">
                                    <div className="flex gap-2 justify-end">
                                        {action.edit && <Button className="w-7 h-7 p-1 rounded-sm bg-blue-500 text-white" onClick={() => { action.edit(rowdata) }}>
                                            <PenIcon size={13} />
                                        </Button>}
                                        {action.editlink && <Button className="w-7 h-7 p-1 rounded-sm bg-blue-500 text-white" variant="primary" asChild><Link href={action.editlink(rowdata.id)}>
                                            <PenIcon size={13} />
                                        </Link></Button>}
                                        {action.delete && <Button className="w-7 h-7 p-1 rounded-sm" variant="destructive" onClick={() => { destroy(rowdata.id) }}>
                                            <TrashIcon size={18} />
                                        </Button>}
                                    </div>
                                </TableCell>
                            )}
                        </TableRow>
                    )) : <TableRow>
                        <TableCell colSpan={columns.length + (action ? 2 : 1)}>
                            <div className="flex flex-col items-center">
                                <span className="text-md font-semibold text-gray-500">No Records found</span>
                            </div>
                        </TableCell>
                    </TableRow>}
                </TableBody>
            </Table>
        </div>
    );
}