import clsx, { type ClassValue } from "clsx";

export const cn = (...v: ClassValue[]) => clsx(v);

const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});
export const formatPeso = (n: number) => peso.format(n);

export const EASE = [0.22, 1, 0.36, 1] as const;
