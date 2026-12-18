import type { DetailedHTMLProps, HTMLAttributes } from 'react';

interface IconifyIconAttributes extends HTMLAttributes<HTMLElement> {
  icon: string;
  width?: string | number;
  height?: string | number;
  inline?: boolean;
  rotate?: string | number;
  flip?: string;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'iconify-icon': DetailedHTMLProps<IconifyIconAttributes, HTMLElement>;
    }
  }
}
