import { FC } from 'react';
import { Field } from '@spmfrontend/ui-components';
import { PriceInput } from './PriceInput';
import { CurrencySelectInput } from './CurrencySelectInput';

export type Props = {
    id: string;
    label?: string;
    currency: string;
    showCode?: boolean;
    onCurrencyChange: (value: string) => void;
    price: string;
    onPriceChange: (value: string) => void;
};

export const PriceWithCountryCodeInput: FC<Props> = ({
    id,
    label = 'Price Amount',
    currency,
    showCode = true,
    onCurrencyChange,
    price,
    onPriceChange,
}) => {

    return (
        <Field className="flex flex-col gap-1">
            <div className="flex w-full">
                <PriceInput
                    id={id}
                    value={price}
                    onChange={onPriceChange}
                />
                {showCode && <CurrencySelectInput
                    value={currency}
                    onChange={onCurrencyChange}
                />}
            </div>
        </Field>
    );
};
