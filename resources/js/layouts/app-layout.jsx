import { Alert } from '@/components/Alert';
import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';

export default ({ children, headData, ...props }) => {

    const { title, button } = headData || {};
    
    return (
        <AppLayoutTemplate {...props}>
            <Alert />
            {title && <div className="flex justify-between items-center bg-[#ff522c] p-3 rounded-2xl">
                <span className="text-xl text-white font-semibold">
                    {title}
                </span>
                {button && button}
            </div>}
            <div className="py-6 px-2">
                {children}
            </div>
        </AppLayoutTemplate>
    )
};
