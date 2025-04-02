import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "./ui/label"
import { Badge } from "./ui/badge"
import { ChevronsUpDown } from "lucide-react"
import InputError from "./input-error"
import { ScrollArea } from "./ui/scroll-area"

export default function MultiSelectInput({ label, placeholder, keys, options, values = [], setdata, error, selectClassName, disabled = false }) {
    const { valuekey, titlekey } = keys

    const handleSelect = (selectedId) => {
        const newSelectedData = values.includes(selectedId)
            ? values.filter(id => id !== selectedId)
            : [...values, selectedId];
        setdata(newSelectedData);
    };

    const valuesname = <div className="flex flex-wrap gap-1">{values.map(id => {
        const result = options.find(option => option.id === id);
        return result ? <Badge key={id}>{result[titlekey]}</Badge> : null;
    })}</div>

    return (
        <div className="grid gap-1">
            <Label>{label}</Label>
            <div>
                <DropdownMenu>
                    <DropdownMenuTrigger disabled={disabled} className="flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1">
                        {values.length > 0 ? valuesname : <p className="text-gray-500">{placeholder}</p>}
                        <ChevronsUpDown className="h-4 w-4 opacity-50" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className={`w-56 ${selectClassName}`}>
                        <ScrollArea className="flex max-h-72 flex-col overflow-y-auto">
                            {options && options.map((option, index) => (
                                <DropdownMenuCheckboxItem
                                    key={index}
                                    checked={values.includes(option.id)}
                                    onCheckedChange={() => handleSelect(option.id)}
                                >
                                    {option[titlekey]}
                                </DropdownMenuCheckboxItem>
                            ))}
                        </ScrollArea>
                    </DropdownMenuContent>
                </DropdownMenu>
                <InputError message={error} />
            </div>
        </div>
    )
}