import axios from 'axios';
import React, { useEffect, useState } from 'react'
import Tablenote from './Tablenote';
import { IconButton } from '@material-tailwind/react';
import { EyeIcon } from 'lucide-react';

const Tabledatagrid = () => {
    const [leaddata, setLeaddata] = useState([]);
    const [tableRows, setTableRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [parameters, setParameters] = useState({}); // Adjust as per your params
    const [currentPage, setCurrentPage] = useState(1);
    const rowsPerPage = 5;
    // Function to format date (assuming you have this defined)
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString(); // Customize as needed
    };
    const [selectedRow, setSelectedRow] = useState(null);

    const handleEyeClick = (row) => {
        setSelectedRow(row); // Set the clicked row data
    };
    const fetchdata = async () => {
        setLoading(true);
        try {
            const response = await axios.get(route('newsales.fetch'), { params: parameters });
            setLeaddata(response.data.items);
            console.log(response.data.items);

            const rows = response.data.items.map((item) => ({
                id: item.id,
                company: item.company,
                name: item.name,
                description: item.description,
                revenue: item.revenue,
                product: item.product,
                status: item.status,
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
    const indexOfLastRow = currentPage * rowsPerPage;
    const indexOfFirstRow = indexOfLastRow - rowsPerPage;
    const currentRows = tableRows.slice(indexOfFirstRow, indexOfLastRow);
    const totalPages = Math.ceil(tableRows.length / rowsPerPage);

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    const handlePrevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    // Fetch data on component mount
    useEffect(() => {
        fetchdata();
    }, [parameters]);
    const classes = "p-2 border-b border-blue-gray-50";

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
            {/* First Card: Table with Pagination */}
            <div className="shadow-lg rounded-3xl bg-white border border-gray-200 hover:shadow-xl transition-shadow">
                <div className="p-6">
                    <h2 className="text-lg font-semibold mb-4">Lead Data</h2>
                    {loading ? (
                        <p className="text-gray-500">Loading...</p>
                    ) : tableRows.length === 0 ? (
                        <p className="text-gray-500">No data available</p>
                    ) : (
                        <div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full bg-white border border-gray-200 rounded-lg">
                                    <thead>
                                        <tr className="bg-gray-100">
                                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Name</th>
                                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Company</th>
                                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Date</th>
                                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Status</th>
                                            <td className="px-4 py-2 text-sm">Show Notes</td>
                                        </tr>
                                    </thead>
                                    <tbody>

                                        
                                        {currentRows.map((row) => (
                                            <tr key={row.id} className="border-t hover:bg-gray-50">

                                                <td className="px-4 py-2 text-sm text-gray-900">{row.name}</td>
                                                <td className="px-4 py-2 text-sm text-gray-900">{row.company}</td>
                                                <td className="px-4 py-2 text-sm text-gray-900">{row.date}</td>
                                                <td className={classes}>
                                                    <span
                                                        className={`px-3 py-1 rounded-full text-white text-xs font-semibold ${row.status === "completed"
                                                            ? "bg-green-500"
                                                            : row.status === "in_progress"
                                                                ? "bg-yellow-500"
                                                                : row.status === "Interested"
                                                                    ? "bg-blue-500 text-black"
                                                                    : row.status === "dropped"
                                                                        ? "bg-red-500"
                                                                        : "bg-gray-300 text-black"
                                                            }`}
                                                    >
                                                        {row.status ?? "Unknown"}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-2 text-sm">
                                                    <button
                                                        onClick={() => handleEyeClick(row)}
                                                        className="text-blue-600 hover:text-blue-800"
                                                        title="View Notes"
                                                    >
                                                        {/* Replace with your preferred icon library, e.g., FontAwesome */}
                                                        <IconButton variant="text">
                                                            <EyeIcon className="h-4 w-4 text-green-600 hover:text-green-800" />
                                                        </IconButton>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {/* Pagination Controls */}
                            <div className="flex justify-between items-center mt-4">
                                <button
                                    onClick={handlePrevPage}
                                    disabled={currentPage === 1}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium ${currentPage === 1
                                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                        : 'bg-blue-500 text-white hover:bg-blue-600'
                                        }`}
                                >
                                    Previous
                                </button>
                                <span className="text-sm text-gray-700">
                                    Page {currentPage} of {totalPages}
                                </span>
                                <button
                                    onClick={handleNextPage}
                                    disabled={currentPage === totalPages}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium ${currentPage === totalPages
                                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                        : 'bg-blue-500 text-white hover:bg-blue-600'
                                        }`}
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>


            <Tablenote
                companydata={selectedRow}
            // Optional: Allow closing the Tablenote
            />

        </div>
    )
}


export default Tabledatagrid;