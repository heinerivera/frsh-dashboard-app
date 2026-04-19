export const DEFAULT_EUR_USD = 1.08;

export const formatUSD = (value: number, showCents = false) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: showCents ? 2 : 0,
    maximumFractionDigits: showCents ? 2 : 0,
  }).format(value);

export const formatEUR = (value: number, showCents = true) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: showCents ? 2 : 0,
    maximumFractionDigits: showCents ? 2 : 0,
  }).format(value);

export const eurToUsd = (eur: number, fx = DEFAULT_EUR_USD) => eur * fx;
export const usdToEur = (usd: number, fx = DEFAULT_EUR_USD) => usd / fx;
export const formatPct = (value: number, digits = 1) => `${value.toFixed(digits)}%`;
