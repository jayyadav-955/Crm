export default function AuthSimpleLayout({ children, title, description }) {
    return (
        <div className="bg-background flex min-h-svh flex-col items-center justify-center p-2 md:p-10 bg-[url('https://admin.pixelstrap.net/yuri/assets/images/login/login_bg.jpg')]">
            <div className="w-full max-w-sm space-y-3">
                <div className="flex flex-col items-center">
                    <img src="/assets/logo.png" alt="" srcSet="" className="h-20" />
                </div>
                <div className="bg-white sm:p-6 p-3 rounded-lg shadow-md dark:bg-gray-800 space-y-3">
                    <div className='text-2xl font-bold text-center'>
                        {title}
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
