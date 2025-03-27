import { Label } from './ui/label';
import { Input } from './ui/input';
import InputError from './input-error';

export default function TextInput({ label, variable, error, conditions, ...rest }) {
    const { minLength, maxLength, required = false } = conditions ?? {};
    return (
        <div className="space-y-1">
            {label && <Label htmlFor={variable}>{label}</Label>}
            <Input
                name={variable}
                minLength={minLength}
                maxLength={maxLength}
                required={required}
                {...rest}
            />
            <InputError message={error} />
        </div>
    );
}