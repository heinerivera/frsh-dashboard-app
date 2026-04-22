// FX rate + pure math live in shared/fx.ts so the server can use them
// without pulling in browser-only formatters.
export { DEFAULT_EUR_USD, eurToUsd, usdToEur } from "@shared/fx";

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

export const formatPct = (value: number, digits = 1) => `${value.toFixed(digits)}%`;
