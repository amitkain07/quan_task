import { FC } from 'react';
import { Field } from '@spmfrontend/ui-components';
import { CountryCodeInput } from './CountryCodeInput';
import { countryList } from './CountryList';
import { PhoneNumberInput } from './PhoneInput';

export type Props = {
  id: string;
  label?: string;
  countryCode: string;
  handleCodeChange: any;
  phoneNumber: any;
  handlePhoneChange: any;
};

export const PhoneNumberCodeInput: FC<Props> = ({
  id,
  label = 'Phone number',
  countryCode,
  handleCodeChange,
  phoneNumber,
  handlePhoneChange
}) => {

  const mask = countryList.find(({ code }) => code === countryCode)?.mask;

  return (
    <Field className="flex flex-col gap-1">
      <label className="cursor-pointer text-[13px] font-medium" htmlFor={id}>
        {label}
      </label>
      <div className="flex w-full">
        <CountryCodeInput
          value={countryCode}
          onChange={handleCodeChange}
        />
        <PhoneNumberInput
          id={id}
          mask={mask}
          onChange={handlePhoneChange}
          value={phoneNumber}
        />
      </div>
    </Field>
  );
};
