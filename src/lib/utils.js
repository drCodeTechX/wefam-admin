import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatDate(date) {
  if (!(date instanceof Date)) {
    date = new Date(date);
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function getTodayDate() {
  return formatDate(new Date());
}

export function getLevelLabel(levelValue) {
  const labels = {
    '4': 'Level 4',
    '5': 'Level 5',
    '6': 'Level 6',
    '7_0': 'Level 7.0',
    '7_1': 'Level 7.1',
    '7_2': 'Level 7.2',
    '8': 'Level 8',
  };
  return labels[levelValue] || levelValue;
}
