export const DEFAULT_EUR_USD = 1.08;

export const eurToUsd = (eur: number, fx = DEFAULT_EUR_USD) => eur * fx;
export const usdToEur = (usd: number, fx = DEFAULT_EUR_USD) => usd / fx;
