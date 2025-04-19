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
import { cn, headbuttonclass, task_status } from '@/lib/utils';
import { Head } from '@inertiajs/react';
import { Separator } from '@radix-ui/react-dropdown-menu';
import axios from 'axios';
import { FileEditIcon } from 'lucide-react';
import { useContext, useEffect, useState } from 'react';
import TaskForm from './Form';
import DateInput from '@/components/DateInput';

const NewIndex = () => {
    const [taskdata, setTaskdata] = useState([]);
    const [loading, setLoading] = useState(false);

    const { can } = useRolePermissions();
    const { setOpenModal } = useContext(AppContext);

    const { setOpenAlertWarn, setAwData } = useContext(AppContext);

    const [task, setTask] = useState('');

    const addTask = () => {
        setTask('');
        setOpenModal(true);
    };

    const editTask = (task) => {
        setTask(task);
        setOpenModal(true);
    };

    // const deleteTask = (id) => {
    //     setAwData({
    //         path: route('task.destroy', id),
    //         action: 'explode',
    //     });
    //     setOpenAlertWarn(true);
    // };

    const [parameters, setParameters] = useState({
        page: 1,
        perpage: 12,
        filter: {
            search: '',
            task_view: 'assignedtome',
            from: '',
            to: ''
        }
    });

    const handleFilterChange = (key, value) => {
        setParameters(prev => ({
            ...prev,
            filter: {
                ...prev.filter,
                [key]: value
            },
            page: 1 // reset to page 1 on filter change
        }));
    };

    useEffect(() => {
        fetchdata();
    }, [parameters]);

    const fetchdata = async (e) => {
        setLoading(true);
        try {
            const response = await axios.get(route('task.fetch'), {
                params: parameters, // Set per_page to 12
            });
            setTaskdata(response.data);
        } catch (error) {
            console.error('Error fetching Tasks:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColorAndLabel = (status) => {
        const statusObj = task_status.find((item) => item.value === status);
        return statusObj ? { color: statusObj.color, label: statusObj.label } : { color: 'bg-gray-500', label: 'Unknown' };
    };

    const taskViews = [
        {
            title: 'Assigned By Me',
            value: 'assignedbyme',
        },
        {
            title: 'Assigined To Me',
            value: 'assignedtome',
        }
    ];

    const getTitleByValue = (value) => {
        const view = taskViews.find((item) => item.value === value);
        return view ? view.title : 'Unknown';
    };

    return (
        <AppLayout
            headData={{
                title: 'New Tasks',
                button: (
                    <Button className={headbuttonclass} onClick={() => addTask()}>
                        Add New Task
                    </Button>
                ),
            }}
        >
            <Head title="New Task" />
            <Modal title={task ? 'Edit Task' : 'Add Task'}>
                <TaskForm task={task} fetchTasks={fetchdata} />
            </Modal>
            {/* New div for displaying task filters */}
            <div className="flex flex-col space-y-8 lg:flex-row lg:space-y-0 lg:space-x-2">
                <div className="cols-1 space-y-2 rounded-xl border border-gray-200 bg-white p-4 shadow-md">
                    <aside className="w-full max-w-xl lg:w-40">
                        <nav className="flex flex-col space-y-1 space-x-0">
                            {taskViews.map((item) => (
                                <Button
                                    key={item.value}
                                    size="sm"
                                    variant="ghost"
                                    className={cn('w-full justify-start hover:bg-gray-300', {
                                        'bg-gray-300': parameters.filter.task_view === item.value,
                                    })}
                                    onClick={() => setParameters(prev => ({
                                        ...prev,
                                        filter: {
                                            ...prev.filter,
                                            task_view: item.value
                                        }
                                    }))}
                                >
                                    {item.title}
                                </Button>
                            ))}
                        </nav>
                    </aside>
                </div>

                <Separator className="my-6 md:hidden" />

                <div className="flex-1 gap-2">
                    <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-md">
                        <section className="space-y-2">
                            <div className="mb-6 flex items-center justify-between">
                                <h1 className="text-2xl font-bold">{getTitleByValue(parameters.filter.task_view)}</h1>
                                {/* <div className="flex gap-2">
                                    <DateInput
                                        placeholder="From"
                                        value={parameters.filter.from}
                                        onChange={(e) => handleFilterChange('from', e.target.value)}
                                        className="w-auto h-7 bg-[#f3f5f7] bg-gradient-to-b from-[#ffffff]"
                                    />
                                    <DateInput
                                        placeholder="To"
                                        value={parameters.filter.to}
                                        onChange={(e) => handleFilterChange('to', e.target.value)}
                                        className="w-auto h-7 bg-[#f3f5f7] bg-gradient-to-b from-[#ffffff]"
                                    />
                                </div> */}
                            </div>

                            {/* Task List */}
                            <div className="space-y-2">
                                {taskdata?.items?.map((item, index) => {
                                    const { color, label } = getStatusColorAndLabel(item.status);

                                    return (
                                        <div className="group flex items-start justify-between rounded-lg bg-white p-4 shadow" key={index}>
                                            <div>
                                                <h3 className="text-lg font-semibold">{item.title}</h3>
                                                <div className="mt-1 text-sm text-gray-500">
                                                    <span className={`${color} w-20 rounded-full px-2 py-1 text-center text-xs text-white`}>
                                                        {label}
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-gray-600">{item.description}</p>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                {/* <a href="#" className="text-gray-400 hover:text-gray-600">
                                                    <i className="fas fa-link"></i>
                                                </a> */}
                                                <button className="text-gray-400 hover:text-gray-600 hidden group-hover:inline-block">
                                                    <FileEditIcon
                                                        onClick={() => {
                                                            editTask(item);
                                                        }}
                                                    />
                                                </button>
                                                {/* <button className="text-red-500 hover:text-red-700">
                                                    <i className="fas fa-trash"></i>
                                                </button> */}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    </div>
                </div>
            </div>
            {taskdata?.pagination && (
                <div className="flex items-center justify-end space-x-2">
                    <div className="text-muted-foreground flex-1 text-sm">
                        Showing {taskdata.pagination.from} to {taskdata.pagination.to} of {taskdata.pagination.total}
                    </div>
                    <SelectInput
                        variable="pageno"
                        options={Array.from({ length: taskdata.pagination.total_pages }, (_, index) => index + 1)}
                        value={parameters.page}
                        onValueChange={(value) => {
                            setParameters({ ...parameters, page: value });
                        }}
                    />
                    <div>
                        <Pagination>
                            <PaginationContent>
                                {taskdata.pagination.prev_page && (
                                    <PaginationItem>
                                        <PaginationPrevious
                                            className="cursor-pointer"
                                            onClick={() => setParameters({ ...parameters, page: taskdata.pagination.prev_page })}
                                        />
                                    </PaginationItem>
                                )}

                                {taskdata.pagination.prev_page && (
                                    <PaginationItem>
                                        <PaginationEllipsis />
                                    </PaginationItem>
                                )}

                                {taskdata.pagination.prev_page && (
                                    <PaginationItem>
                                        <PaginationLink
                                            className="cursor-pointer"
                                            onClick={() => setParameters({ ...parameters, page: taskdata.pagination.prev_page })}
                                        >
                                            {taskdata.pagination.prev_page}
                                        </PaginationLink>
                                    </PaginationItem>
                                )}

                                {taskdata.pagination.current_page && (
                                    <PaginationItem>
                                        <PaginationLink
                                            isActive
                                            className="rounded-sm border-[#cfd7df] bg-[#f3f5f7] bg-gradient-to-b from-[#ffffff] to-[#f3f5f7]"
                                        >
                                            {taskdata.pagination.current_page}
                                        </PaginationLink>
                                    </PaginationItem>
                                )}

                                {taskdata.pagination.next_page && (
                                    <PaginationItem>
                                        <PaginationLink
                                            className="cursor-pointer"
                                            onClick={() => setParameters({ ...parameters, page: taskdata.pagination.next_page })}
                                        >
                                            {taskdata.pagination.next_page}
                                        </PaginationLink>
                                    </PaginationItem>
                                )}

                                {taskdata.pagination.has_more_pages && (
                                    <PaginationItem>
                                        <PaginationEllipsis />
                                    </PaginationItem>
                                )}

                                {taskdata.pagination.next_page && (
                                    <PaginationItem>
                                        <PaginationNext
                                            className="cursor-pointer"
                                            onClick={() => setParameters({ ...parameters, page: taskdata.pagination.next_page })}
                                        />
                                    </PaginationItem>
                                )}
                            </PaginationContent>
                        </Pagination>
                    </div>
                </div>
            )}
        </AppLayout>
    );
};

export default NewIndex;
