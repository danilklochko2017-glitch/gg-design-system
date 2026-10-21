import type { SVGProps } from 'react';

// Иконки из Figma «🧩 Components» → ❖ System icons. Цвет — currentColor, размер задаёт родитель.
// Полный набор (~400) выгружается отдельным пакетом; здесь только те, что нужны компонентам.

type IconProps = SVGProps<SVGSVGElement>;

/** Figma: icon/core/controls/close-icon-2 (23:1581). */
export function CloseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M11.9993 10.2854L17.1424 5.1423L18.857 6.8569L13.7139 12L18.857 17.1431L17.1424 18.8577L11.9993 13.7146L6.85693 18.857L5.14233 17.1424L10.2847 12L5.14233 6.85759L6.85693 5.14299L11.9993 10.2854Z" />
    </svg>
  );
}

/** Figma: icon/core/feedback/check-mark-icon (4119:143). */
export function CheckMarkIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M17.0971 6.42856L10.4522 13.1462L6.90301 9.55814L4.71436 11.7707L10.4522 17.5714L19.2858 8.64117L17.0971 6.42856Z"
      />
    </svg>
  );
}
