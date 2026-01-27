import { useCallback, useEffect, useState } from 'react';

export const useCurrencyFilter = (currencyCodes: string[]) => {
  const [filter, setFilter] = useState('');
  const [filteredList, setFilteredList] = useState<string[]>(currencyCodes);

  useEffect(() => {
    setFilteredList(currencyCodes);
  }, [currencyCodes]);

  const handleFilterChange = useCallback(
    (value: string) => {
      setFilter(value);

      if (!value) {
        setFilteredList(currencyCodes);
        return;
      }

      const nextCurrency = currencyCodes.filter(currency =>
        currency.toLowerCase().includes(value.toLowerCase())
      );

      setFilteredList(nextCurrency);
    },
    [currencyCodes]
  );

  return {
    filter,
    setFilter: handleFilterChange,
    filteredList,
  };
};
