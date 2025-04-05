import { usePage } from "@inertiajs/react";

export default function Stage() {

    const { stages } = usePage().props

    return (
        <>
            <div className="overflow-hidden bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    {/* <div className="mb-4 text-center">
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800">Opportunity</span>
                        <p className="mt-2 text-sm text-gray-600">Updated: April 2, 2025</p>
                    </div>

                    <div className="mt-6">
                        <div className="mb-2 flex items-center justify-between">
                            <span className="text-xs font-medium text-blue-600">Lead Progress</span>
                            <span className="text-xs font-medium text-blue-600">65%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-gray-200">
                            <div className="h-2 rounded-full bg-blue-600"></div>
                        </div>
                    </div> */}

                    {/* <ol className="relative mt-6 border-l border-gray-200">
                        <li className="mb-6 ml-4">
                            <div className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border border-white bg-green-500"></div>
                            <div className="flex items-center">
                                <time className="mb-1 text-xs leading-none font-normal text-gray-400">Mar 25, 2025</time>
                                <div className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Completed</div>
                            </div>
                            <h3 className="text-sm font-semibold text-gray-900">New Lead</h3>
                            <p className="mb-4 text-xs font-normal text-gray-500">Lead created from webinar registration</p>
                        </li>
                        <li className="mb-6 ml-4">
                            <div className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border border-white bg-green-500"></div>
                            <div className="flex items-center">
                                <time className="mb-1 text-xs leading-none font-normal text-gray-400">Mar 28, 2025</time>
                                <div className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Completed</div>
                            </div>
                            <h3 className="text-sm font-semibold text-gray-900">Qualified</h3>
                            <p className="mb-4 text-xs font-normal text-gray-500">Initial discovery call completed</p>
                        </li>
                        <li className="mb-6 ml-4">
                            <div className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border border-white bg-blue-500"></div>
                            <div className="flex items-center">
                                <time className="mb-1 text-xs leading-none font-normal text-gray-400">Current</time>
                                <div className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">In Progress</div>
                            </div>
                            <h3 className="text-sm font-semibold text-gray-900">Opportunity</h3>
                            <p className="mb-4 text-xs font-normal text-gray-500">Actively discussing requirements</p>
                        </li>
                        <li className="mb-6 ml-4">
                            <div className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border border-white bg-gray-200"></div>
                            <div className="flex items-center">
                                <div className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">Pending</div>
                            </div>
                            <h3 className="text-sm font-semibold text-gray-500">Proposal</h3>
                        </li>
                        <li className="ml-4">
                            <div className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border border-white bg-gray-200"></div>
                            <div className="flex items-center">
                                <div className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">Pending</div>
                            </div>
                            <h3 className="text-sm font-semibold text-gray-500">Closed Won/Lost</h3>
                        </li>
                    </ol> */}

                    {/* green for completed , blue for current, gray for pending */}

                    <ol className="relative mt-6 border-l border-gray-200">
                        {stages.map((stage, index) => (
                            <li key={index} className="mb-6 ml-4">
                                <div className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border border-white bg-green-500"></div>
                                <div className="flex items-center">
                                    <time className="mb-1 text-xs leading-none font-normal text-gray-400">Mar 25, 2025</time>
                                    <div className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Completed</div>
                                </div>
                                <h3 className="text-sm font-semibold text-gray-900">{stage.title}</h3>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </>
    );
};