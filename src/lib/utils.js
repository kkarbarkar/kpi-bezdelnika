import { clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// tailwind-merge должен знать токены DESIGN.md из src/index.css, иначе он не уберёт
// конфликтующий базовый класс shadcn (например, rounded-lg при переданном rounded-card).
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ['field', 'tile', 'card', 'shell'],
      shadow: ['dialog', 'hover'],
      font: ['display'],
    },
  },
});

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
