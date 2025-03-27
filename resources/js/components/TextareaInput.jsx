import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import InputError from './input-error';

export default function TextareaInput({ label, error, conditions, ...rest }) {
    const { minLength, maxLength, required = false } = conditions ?? {};
    return (
        <div className="space-y-1">
            {label && <Label>{label}</Label>}
            <Textarea
                minLength={minLength}
                maxLength={maxLength}
                required={required}
                {...rest}
            />
            <InputError message={error} />
        </div>
    );
}