import { createContext, useContext, useState } from 'react';

const CurrencyContext = createContext();

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within CurrencyProvider');
  }
  return context;
};

// Fixed TRY prices
const priceMap = {
  basic: 500,
  deluxe: 850,
  ultimate: 1250,
};

export const CurrencyProvider = ({ children }) => {
  const getPrice = (packageType) => {
    return priceMap[packageType];
  };

  const getCurrencySymbol = () => {
    return '₺';
  };

  return (
    <CurrencyContext.Provider
      value={{
        getPrice,
        getCurrencySymbol,
        priceMap,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};