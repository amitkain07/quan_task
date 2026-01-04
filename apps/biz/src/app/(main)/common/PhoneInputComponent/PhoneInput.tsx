import { ChangeEvent, FC, useCallback } from 'react';
import { format } from '@react-input/mask';
import { useMask } from './useMask';
import { Input } from '@spmfrontend/ui-components';

export type Props = {
  /**
   * Provide an id for the input
   */
  id: string;
  /**
   * Set input mask template. _ character is replaced by phone number digits
   * @example
   * mask = '(___) ___-__-__'
   */
  mask?: any;
  /**
   * Capture phone number changes
   */
  onChange: (value: string) => void;
  /**
   * Set input value
   */
  value: string;
};

export const PhoneNumberInput: FC<Props> = ({
  id,
  mask = '______________',
  onChange,
  value: valueProp,
}) => {
  const { options, hasEmptyMask, inputRef } = useMask({ mask });

  const value = format(valueProp, options);

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange(format(event.target.value, options));
    },
    [onChange, options]
  );
  return (
    <Input
      placeholder={hasEmptyMask ? 'Phone number' : mask}
      ref={inputRef}
      id={id}
      className={`rounded-s-[0px] w-full`}
      type="tel"
      onChange={handleChange}
      value={value}
    />
  );
};