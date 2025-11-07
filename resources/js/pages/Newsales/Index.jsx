import Modal from '@/components/Modal';
import SelectInput from '@/components/SelectInput';
import { Button } from '@/components/ui/button';
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';
import { AppContext } from '@/context/ContextProvider';
import AppLayout from '@/layouts/app-layout';
import useRolePermissions from '@/lib/permissionutils';
import { useContext, useEffect, useState } from 'react';

import 'primeicons/primeicons.css';

import { Head, Link } from '@inertiajs/react';
import TaskForm from './Form';
import { Show } from './Show';
import axios from 'axios';
import DataTable from '@/components/DataTable';
import { Card, IconButton, Typography } from "@material-tailwind/react";
import { EyeIcon, PencilIcon } from 'lucide-react';
import { status } from '@/lib/utils';

const Index = (props) => {
    const [leadData, setLeaddata] = useState([]);

    const { setOpenModal } = useContext(AppContext);
    const [selectedLead, setSelectedLead] = useState([]);
    const [openSheet, setOpenSheet] = useState(false);
    const [lead, setLead] = useState('');
    const [loading, setLoading] = useState(false);
    const [tableRows, setTableRows] = useState([]);
    const formatDate = (isoDate) => {
        const date = new Date(isoDate);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const year = String(date.getFullYear()).slice(2); // "2025" → "25"
        return `${day}/${month}/${year}`;
    };
    const addTask = () => {
        setSelectedLead('');
        setOpenModal(true);
    };
    const [parameters, setParameters] = useState({
        page: 1,
        perpage: 12,
        filter: {
            search: '',
            task_view: 'assignedtome',
            from: '',
            to: '',
        },
    });


    useEffect(() => {

        fetchdata();
    }, [parameters]);

    const fetchdata = async () => {
        setLoading(true);
        try {
            const response = await axios.get(route('newsales.fetch'), { params: parameters });
            setLeaddata(response.data.items);
            console.log(response.data.items);

            const rows = response.data.items.map(item => ({

                id: item.id,
                company: item.company,
                name: item.name,
                phone: item.phone,
                email: item.email,
                address: item.address,
                description: item.description,
                revenue: item.revenue,
                product: item.product,
                designation: item.designation,
                status: item.status,
                linkedin: item.linkedin,
                website: item.website,
                companyType: item.companyType,


                date: formatDate(item.created_at),

            }));
            setTableRows(rows);
            console.log(rows);

        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 7;
    const filteredRows = tableRows.filter((row) => {
        const values = Object.values(row).join(" ").toLowerCase();
        return values.includes(searchQuery.toLowerCase());
    });

    const totalPages = Math.ceil(filteredRows.length / itemsPerPage);

    const paginatedRows = filteredRows.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );
    const TABLE_HEAD = ["Actions", "Company Name", "Name", "Description", "Date", "Phone", "Email", "Address", "Status"];

    return (
        <>
            <AppLayout
                headData={{
                    title: 'New Sales Lead',
                    button: (
                        <Button className="" onClick={() => addTask()}>
                            Add New
                        </Button>
                    ),
                }}
            >
                <Head title="New Lead" />

                <Modal title={selectedLead ? 'Edit Lead' : 'Add lead'} propclass="sm:max-w-[1000px] ml-[110px]">
                    <TaskForm task={selectedLead} fetchTasks={fetchdata} />
                </Modal>


                <div className="mb-3 flex justify-between items-center">
                    <input
                        type="text"
                        placeholder="Search..."
                        className="border border-gray-300 rounded px-3 py-2 w-1/4"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <Card className="h-full w-full overflow-scroll">
                    <table className="w-full min-w-max table-auto text-left">
                        <thead>
                            <tr>
                                {TABLE_HEAD.map((head) => (
                                    <th key={head} className="border-b border-blue-gray-100 bg-blue-gray-50 p-4">
                                        <Typography
                                            variant="large"
                                            color="#0a76eaff;"
                                            className="font-large leading-none "
                                        >
                                            {head}
                                        </Typography>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedRows.map((row, index) => {
                                const { company, name, phone, email, address, description, date, id, status, } = row;
                                const classes = "p-2 border-b border-blue-gray-50";
                                return (
                                    <tr key={id}>
                                        <td className={`${classes} bg-blue-gray-500`}>
                                            <div className="flex items-center">
                                                <IconButton variant="text">
                                                    <PencilIcon
                                                        className="h-4 w-4 text-blue-500 hover:text-blue-800"
                                                        onClick={() => {
                                                            setSelectedLead(row);
                                                            setOpenModal(true);
                                                        }}
                                                    />
                                                </IconButton>
                                                <Link href={route('Newcompanyoverview.index', row.id)}>
                                                    <IconButton variant="text">
                                                        <EyeIcon className="h-4 w-4 text-green-600 hover:text-green-800" />
                                                    </IconButton>
                                                </Link>

                                            </div>
                                        </td>
                                        <td className={classes}>
                                            <Typography variant="small" color="gray-blue" className="font-medium">
                                                {company}
                                            </Typography>
                                        </td>
                                        <td className={classes}>
                                            <Typography variant="small" color="blue-gray" className="font-medium">
                                                {name}
                                            </Typography>
                                        </td>

                                        <td className={classes}>
                                            <Typography variant="small" color="blue-gray" className="font-medium">
                                                {description}
                                            </Typography>
                                        </td>
                                        <td className={classes}>
                                            <Typography variant="small" color="blue-gray" className="font-medium">
                                                {date}
                                            </Typography>
                                        </td>
                                        <td className={classes}>
                                            <Typography variant="small" color="blue-gray" className="font-medium">
                                                {phone}
                                            </Typography>
                                        </td>
                                        <td className={`${classes}`}>
                                            <Typography variant="small" color="blue-gray" className="font-medium">
                                                {email}
                                            </Typography>
                                        </td>
                                        <td className={classes}>
                                            <Typography variant="small" color="blue-gray" className="font-medium">
                                                {address}
                                            </Typography>
                                        </td>
                                        <td className={classes}>
                                            <span
                                                className={`px-3 py-1 rounded-full text-white text-xs font-semibold ${status === "completed"
                                                    ? "bg-green-500"
                                                    : status === "in_progress"
                                                        ? "bg-yellow-500"
                                                        : status === "Interested"
                                                            ? "bg-blue-500 text-black"
                                                            : status === "dropped"
                                                                ? "bg-red-500"
                                                                : "bg-gray-300 text-black"
                                                    }`}
                                            >
                                                {status ?? "Unknown"}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    <div className="flex justify-end items-center gap-2 mt-4">
                        <button
                            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className="px-3 py-1 bg-blue-500 text-white rounded disabled:bg-gray-300"
                        >
                            Prev
                        </button>
                        <span className="text-sm">
                            Page {currentPage} of {totalPages}
                        </span>
                        <button
                            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                            className="px-3 py-1 bg-blue-500 text-white rounded disabled:bg-gray-300"
                        >
                            Next
                        </button>
                    </div>
                </Card>

            </AppLayout>

        </>

    )
}

export default Index