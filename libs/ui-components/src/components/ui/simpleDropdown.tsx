import { Field, FieldLabel } from "./field";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "./select";

const SimpleDropdown = ({
    dropdownLabel,
    showLabel = true,
    placeholder = "Select an option",
    options,
    emptyMessage = "No options found.",
    handleDropdownChange
}: {
    dropdownLabel?: any;
    showLabel?: boolean;
    placeholder?: any;
    options: any;
    emptyMessage?: any;
    handleDropdownChange: any
}) => {
    return (
        <div className="w-full max-w-md">
            <Field>
                {showLabel && <FieldLabel>{dropdownLabel}</FieldLabel>}
                <Select>
                    <SelectTrigger className="bg-background">
                        <SelectValue placeholder={placeholder} />
                    </SelectTrigger>
                    <SelectContent>
                        {options?.length > 0 ? options.map((option: any, index: any) => (
                            <SelectItem onClick={() => handleDropdownChange(option)} key={`option_${option.value}_${index}`} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))
                        : 
                            <SelectItem value={"No options found."}>
                                {emptyMessage}
                            </SelectItem>
                        }
                    </SelectContent>
                </Select>
            </Field>
        </div>
    )
};

export { SimpleDropdown };