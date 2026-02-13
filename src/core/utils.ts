import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  const safeAmount = Number(amount) || 0;
  // Change locale to en-US for English digits, keep SAR currency symbol
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'SAR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeAmount);
}

export function formatNumberDisplay(value: number): string {
  const safeValue = Number(value) || 0;
  // Format non-currency numbers to English digits
  return new Intl.NumberFormat('en-US').format(safeValue);
}