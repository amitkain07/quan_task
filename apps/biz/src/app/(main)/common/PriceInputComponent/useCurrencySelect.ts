import { useCallback, useEffect, useMemo, useState } from 'react';
import { currencyCodes } from './CurrencyList';

type Props = {
  currencyCodes: typeof currencyCodes
  value: string;
  onChange?: (value: string) => void
};

export const useCurrencySelect = ({ value, currencyCodes, onChange }: Props) => {
  const [selected, setSelected] = useState(value);

  useEffect(() => {
    setSelected(value);
  }, [value]);

  const handleSelect = useCallback(
    (currency: string) => {
      setSelected(currency);
      onChange?.(currency);
    },
    [onChange]
  );

  const selectedCurrency = useMemo(
    () => currencyCodes.find(currency => currency === selected),
    [currencyCodes, selected]
  );

  return { selected, selectedCurrency, handleSelect };
};
