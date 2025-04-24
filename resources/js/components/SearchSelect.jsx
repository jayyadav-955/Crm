import { cn } from "@/lib/utils"
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandItem,
    CommandList,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

import { useState } from "react";
import axios from 'axios';
import { useEffect } from "react";
import { CheckIcon, ChevronsUpDown, Search } from "lucide-react";
import InputError from "./input-error";

export default function SearchSelect({ label, keys, path, datavalue, setdata, setResultData, selectedData, error, disabled }) {
    const [openselect, setOpenselect] = useState(false);
    const [query, setQuery] = useState('');
    const [results, setResult] = useState([]);
    
    const handleInputChange = async (e) => {
        const { value } = e.target;
        setQuery(value);

        if (value.length > 2) {
            try {
                const response = await axios.get(path, { params: { query: value } });
                setResult(response.data);
            } catch (error) {
                console.error('Error fetching search results:', error);
            }
        } else {
            setResult(selectedData);
        }
    };

    const handleSelect = (result) => {
        if (setResultData) {
            setResultData(result)
        } else {
            setdata(result[valuekey]);
        }
        setOpenselect(false);
    };

    useEffect(() => {
        selectedData && setResult(selectedData)
    }, [selectedData])

    const { valuekey, titlekey } = keys

    return (
        <div className="space-y-1">
            <Label>
                {label}
            </Label>
            <Popover open={openselect} onOpenChange={setOpenselect}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={openselect}
                        className="justify-between -font-medium w-full"
                        disabled={disabled}
                    >
                        {datavalue && results ? (
                            results.find((result) => result[valuekey] === datavalue)?.[titlekey]
                        ) : (
                            <p className="text-gray-500">{`Search ${label}...`}</p>
                        )}
                        <ChevronsUpDown className="ml-2  shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="p-0">
                    <Command>
                        <div className="flex items-center border-b px-3" cmdk-input-wrapper="">
                            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                            <input
                                className={cn(
                                    "flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
                                )}
                                value={query}
                                onChange={handleInputChange}
                            />
                        </div>
                        <CommandList>
                            <CommandEmpty>No {label} found.</CommandEmpty>
                            <CommandGroup>
                                {results && results.map((result) => (
                                    <CommandItem
                                        key={result[valuekey]}
                                        value={result[valuekey]}
                                        onSelect={() => handleSelect(result)}
                                    >
                                        <CheckIcon
                                            className={cn(
                                                "mr-2 h-6 w-6",
                                                datavalue === result[valuekey] ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                        {result[titlekey]}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>

            <InputError message={error} />
        </div>
    );
}