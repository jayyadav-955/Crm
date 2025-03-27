import AlertWarn from '@/components/AlertWarn';
import { createContext, useState, useMemo } from 'react';

// Create a single context
export const AppContext = createContext();

// AppProvider component
export const ContextProvider = ({ children }) => {
    const [openAlertWarn, setOpenAlertWarn] = useState(false);
    const [openModal, setOpenModal] = useState(false);
    const [reloadDT, setReloadDT] = useState(false);

    const [awData, setAwData] = useState({
        path: null,
        action: null,
    });

    const contextValue = useMemo(() => ({
        openAlertWarn,
        setOpenAlertWarn,
        openModal,
        setOpenModal,
        awData,
        setAwData,
        reloadDT,
        setReloadDT
    }), [
        openAlertWarn,
        setOpenAlertWarn,
        openModal,
        setOpenModal,
        awData,
        setAwData,
        reloadDT,
        setReloadDT
    ]);

    return (
        <AppContext.Provider value={contextValue}>
            <AlertWarn />
            {children}
        </AppContext.Provider>
    );
};