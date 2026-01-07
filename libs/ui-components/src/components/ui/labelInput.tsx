import { Field, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";

const LabelInput = ({
    onChange,
    onBlur,
    value,
    disabled = false,
    inputClassName,
    fieldClassName,
    labelClassName,
    id = "label-input",
    placeholder = "Enter text here",
    inputLabel = "Label Input",
    showDescription = false,
    inputDescription = "",
    isOptional = false,
    type = "text",
    isRequired = false,
    ...props
}: {
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
    value?: string;
    disabled?: boolean;
    inputClassName?: string;
    fieldClassName?: string;
    labelClassName?: string;
    id?: string;
    placeholder?: string;
    inputLabel?: string;
    showDescription?: boolean;
    inputDescription?: string;
    isOptional?: boolean;
    type?: string;
    isRequired?: boolean;
    props?: React.InputHTMLAttributes<HTMLInputElement>;
}) => (
  <div className="w-full">
    <Field className={`${fieldClassName} flex flex-col gap-1`}>
      <FieldLabel className={labelClassName} htmlFor={id}>{inputLabel}
        {isOptional && <span className="text-gray-500 font-normal text-sm"> (Optional)</span>}
        {isRequired && <span className="text-red-500 font-normal text-sm">*</span>}
        </FieldLabel>
      {showDescription && <span className="text-gray-500 font-normal text-sm mb-1">{inputDescription}</span>}
      <Input
        id={id}
        disabled={disabled}
        className={`${inputClassName} rounded-[10px] focus-visible:outline-none md:text-sm focus-visible:border-[#4D4DFF] focus-visible:shadow-[0px_0px_0px_4px_#4D4DFF33] disabled:bg-[#F6F8FA]`}
        placeholder={placeholder}
        type={type}
        value={value}
        onChange={onChange ? (e) => onChange(e) : undefined}
        onBlur={onBlur ? (e) => onBlur(e) : undefined}
        {...props}
      />
    </Field>
  </div>
);

export { LabelInput };