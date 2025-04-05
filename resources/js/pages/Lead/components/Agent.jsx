import { PenIcon } from "lucide-react";

const Agent = (agent) => {
    return (
        <>
            <div className="overflow-hidden bg-white shadow sm:rounded-lg">
                <div className="group flex items-center justify-between px-4 py-5 sm:p-6">
                    <div>{agent.agent?.name}</div>
                    <div className="hidden group-hover:block">
                        <PenIcon size={20} />
                    </div>
                </div>
            </div>
        </>
    );
};

export default Agent;
