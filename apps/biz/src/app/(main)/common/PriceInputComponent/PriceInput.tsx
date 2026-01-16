import { FC, ChangeEvent, useCallback } from 'react';
import { Input } from '@spmfrontend/ui-components';

export type Props = {
    id: string;
    value: string;
    onChange: (value: string) => void;
};

export const PriceInput: FC<Props> = ({
    id,
    value,
    onChange,
}) => {

    const handleChange = useCallback(
        (e: ChangeEvent<HTMLInputElement>) => {
            onChange(e.target.value);
        },
        [onChange]
    );


    return (
        <div className="relative w-full">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                $
            </span>

            <Input
                id={id}
                type="number"
                className="pl-7 rounded-e-none w-full"
                placeholder="0.00"
                value={value}
                onChange={handleChange}
            />
        </div>
    );
};
