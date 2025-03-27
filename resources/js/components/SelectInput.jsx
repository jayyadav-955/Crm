import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from './ui/label';
import InputError from './input-error';

export default function SelectInput({ label, placeholder, options, keys = {}, error, triggerClasses, ...rest }) {
    const { valuekey, titlekey } = keys
    return (
        <div className="space-y-1">
            {label && <Label>{label}</Label>}
            <div>
                <Select
                    {...rest}
                >
                    <SelectTrigger className={`w-full ${triggerClasses}`}>
                        <SelectValue placeholder={placeholder} />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            {options && options.map((option, index) => {
                                return valuekey && titlekey ? (
                                    <SelectItem key={index} value={option[valuekey].toString()} disabled={option.disabled}>
                                        {option[titlekey]}
                                    </SelectItem>
                                ) : (
                                    <SelectItem key={index} value={option}>
                                        {option}
                                    </SelectItem>
                                );
                            })}
                        </SelectGroup>
                    </SelectContent>
                </Select>
                <InputError message={error} />
            </div>
        </div>
    );
}