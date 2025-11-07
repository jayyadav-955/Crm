import { useContext } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { AppContext } from "@/context/ContextProvider";

export default function Modal({ title, children, propclass }) {
    const { openModal, setOpenModal } = useContext(AppContext);

    return (
        <Dialog open={openModal} onOpenChange={setOpenModal}>
            <DialogContent className={propclass ?? "sm:max-w-[500px]"} onInteractOutside={(e) => e.preventDefault()} >
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription className="hidden"></DialogDescription>
                </DialogHeader>
                {children}
            </DialogContent>
        </Dialog>
    );
}