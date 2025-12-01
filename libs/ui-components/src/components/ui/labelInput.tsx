import { Field, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";

const LabelInput = ({
    onChange,
    value,
    disabled = false,
    inputClassName,
    fieldClassName,
    labelClassName,
    id = "label-input",
    placeholder = "Enter text here",
    inputLabel = "Label Input",
    isOptional = false,
    type = "text",
    ...props
}: {
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    value?: string;
    disabled?: boolean;
    inputClassName?: string;
    fieldClassName?: string;
    labelClassName?: string;
    id?: string;
    placeholder?: string;
    inputLabel?: string;
    isOptional?: boolean;
    type?: string;
    props?: React.InputHTMLAttributes<HTMLInputElement>;
}) => (
  <div className="w-full">
    <Field className={`${fieldClassName} flex flex-col gap-1`}>
      <FieldLabel className={labelClassName} htmlFor={id}>{inputLabel}{isOptional && <span className="text-gray-500 font-normal"> (Optional)</span>}</FieldLabel>
      <Input
        id={id}
        disabled={disabled}
        className={`${inputClassName} border-[#E2E4E9] rounded-[10px] focus-visible:border-[#0A0D14] focus-visible:outline-[#E4E5E7] disabled:bg-[#F6F8FA]`}
        placeholder={placeholder}
        type={type}
        value={value}
        onChange={onChange ? (e) => onChange(e) : undefined}
        {...props}
      />
    </Field>
  </div>
);

export { LabelInput };