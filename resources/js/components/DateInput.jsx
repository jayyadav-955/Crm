import { Label } from './ui/label';
import InputError from './input-error';
import { cn } from '@/lib/utils';

export default function DateInput({
    variable,
    error,
    conditions,
    placeholder,
    className,
    ...rest
}) {
    return (
        <div className="space-y-1">
            <div
                className={cn(
                    "flex items-center h-9 w-full min-w-0 rounded-md border border-input bg-background px-2 text-base transition-colors focus-within:border-ring focus-within:ring-1 focus-within:ring-ring/20 md:text-sm",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    "aria-invalid:ring-destructive/20 aria-invalid:border-destructive",
                    className
                )}
            >
                <span className="text-muted-foreground whitespace-nowrap text-xs mr-2">
                    {placeholder}
                </span>
                <input
                    type="date"
                    data-slot="input"
                    className="flex-1 bg-transparent text-foreground outline-none border-none p-0 h-full"
                    {...rest}
                />
            </div>
            <InputError message={error} />
        </div>
    );
}
