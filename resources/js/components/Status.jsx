export default function Status({ status }) {
    return (
        Boolean(status) ? (
            <div className="w-20 border border-green-500 text-green-500 text-center px-2 py-1 rounded-full text-xs">
                Active
            </div>
        ) : (
            <div className="w-20 border border-red-500 text-red-500 text-center px-2 py-1 rounded-full text-xs">
                Inactive
            </div>
        )
    );
}