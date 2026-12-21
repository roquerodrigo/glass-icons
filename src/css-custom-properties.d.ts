import 'react';

declare module 'react' {
  interface CSSProperties {
    '--ambient-bottom'?: string;
    '--ambient-top'?: string;
    '--icon-size'?: string;
  }
}
