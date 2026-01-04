import { useCallback, useState, useEffect } from 'react';

import { CountryConfig } from './CountryList';

export const useCountryFilter = (countryList: CountryConfig[]) => {
  const [filteredList, setFilteredList] = useState(countryList);

  useEffect(() => {
    setFilteredList(countryList);
  }, [countryList]);

  const [filter, setFilterState] = useState('');

  const setFilter = useCallback(
    (event: any) => {
      setFilterState(event);
      const nextCountries = countryList.filter(({ name }) =>
        name.toLowerCase().includes(event.toLowerCase())
      );
      if (event !== '') {
        setFilteredList(nextCountries);
      } else {
        setFilteredList(countryList);
      }
    },
    [countryList]
  );

  return { filter, setFilter, filteredList };
};