'use client';

import { arrow, autoUpdate, flip, offset, shift, useFloating, type Placement } from '@floating-ui/react-dom';
import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';

export type TooltipSide = 'top' | 'bottom' | 'left' | 'right';
export type TooltipAlign = 'start' | 'center' | 'end';

export interface TooltipProps {
  /** Figma: text. Рядок або абзаци <p> і список <ul>. */
  content: ReactNode;
  /** Елемент, до якого прив'язана підказка. Має бути фокусованим (кнопка, посилання), щоб підказку бачили з клавіатури. */
  children: ReactElement<{ 'aria-describedby'?: string }>;
  /** З якого боку від елемента. Figma: друга частина position (…-top / …-bottom), left / right. */
  side?: TooltipSide;
  /** Вирівнювання вздовж елемента. Figma: перша частина position (left- / center- / right-). Для side left / right — лише center. */
  align?: TooltipAlign;
  /** Figma: `👀 icon` — іконка 16px перед текстом (у макеті — warning-icon). */
  icon?: ReactNode;
  /** Керований стан. Без нього підказка відкривається наведенням і фокусом. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

// Figma: стрілка 12×8, від краю підказки — 16px. Центр стрілки — 22px від краю.
const ARROW_EDGE = 16;
const ARROW_CENTER = 22;
// Між стрілкою і елементом — 4px; сама стрілка 8px.
const GAP = 4;
const ARROW_HEIGHT = 8;
// Затримка закриття: курсор встигає перейти з елемента на підказку (WCAG 1.4.13 — вміст під наведенням не зникає).
const CLOSE_DELAY = 100;

const Body = styled.div`
  position: fixed;
  z-index: 1000;
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.size['8']};
  /* Figma: ширина 248px. */
  max-width: calc(${({ theme }) => theme.size['40']} * 6 + ${({ theme }) => theme.size['8']});
  padding: ${({ theme }) => theme.size['8']};
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.action['raised-4']};
  box-shadow: ${({ theme }) => theme.shadow.floating};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Icon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  width: ${({ theme }) => theme.size['16']};
  height: ${({ theme }) => theme.size['16']};

  svg {
    width: 100%;
    height: 100%;
  }
`;

/** Вміст: рядок або абзаци й список (Figma: рядки з маркерами — UNORDERED), без зовнішніх відступів. */
const Content = styled.div`
  p,
  ul {
    margin: 0;
  }

  ul {
    padding-inline-start: ${({ theme }) => theme.size['16']};
  }
`;

const Arrow = styled.svg`
  position: absolute;
  width: ${({ theme }) => theme.size['12']};
  height: ${({ theme }) => theme.size['8']};
  fill: ${({ theme }) => theme.bg.action['raised-4']};
`;

// Стрілка намальована вістрям донизу (підказка над елементом); для інших боків — поворот.
const arrowSide = {
  top: { edge: 'top', rotate: 0 },
  bottom: { edge: 'bottom', rotate: 180 },
  left: { edge: 'left', rotate: -90 },
  right: { edge: 'right', rotate: 90 },
} as const;

/**
 * Підказка. Figma: «🧩 Components» → tooltip (9850:17).
 * Відкривається наведенням і фокусом, закривається Escape; текст пов'язаний з елементом через aria-describedby.
 * Позиціювання — @floating-ui: біля краю екрана підказка перевертається на інший бік і зсувається, щоб не обрізатися.
 */
export function Tooltip({ content, children, side = 'top', align = 'center', icon, open: openProp, onOpenChange }: TooltipProps) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const id = useId();
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const effectiveAlign = side === 'left' || side === 'right' ? 'center' : align;
  const placement = (effectiveAlign === 'center' ? side : `${side}-${effectiveAlign}`) as Placement;

  // Елементи — у стані, а не в refs із хука: так React Compiler бачить, що під час рендеру refs не читаються.
  const [reference, setReference] = useState<HTMLSpanElement | null>(null);
  const [floating, setFloating] = useState<HTMLDivElement | null>(null);
  const [arrowEl, setArrowEl] = useState<SVGSVGElement | null>(null);
  const { floatingStyles, placement: finalPlacement, middlewareData } = useFloating({
    open,
    elements: { reference, floating },
    placement,
    strategy: 'fixed',
    whileElementsMounted: autoUpdate,
    middleware: [
      // При вирівнюванні по краю стрілка стоїть, як у Figma, за 16px від краю, і підказка зсувається так, щоб вістря дивилося в центр елемента.
      offset(({ rects }) => ({
        mainAxis: ARROW_HEIGHT + GAP,
        alignmentAxis: effectiveAlign === 'center' ? 0 : rects.reference.width / 2 - ARROW_CENTER,
      })),
      flip(),
      shift({ padding: 8 }),
      arrow({ element: arrowEl, padding: ARROW_EDGE }),
    ],
  });

  const setOpen = (next: boolean) => {
    clearTimeout(closeTimer.current);
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  };
  const show = () => setOpen(true);
  const hideSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY);
  };

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  const placedSide = finalPlacement.split('-')[0] as TooltipSide;
  const { edge, rotate } = arrowSide[placedSide];
  const arrowData = middlewareData.arrow;

  return (
    <>
      <span
        ref={setReference}
        style={{ display: 'inline-flex' }}
        onPointerEnter={show}
        onPointerLeave={hideSoon}
        onFocus={show}
        onBlur={hideSoon}
      >
        {cloneElement(children, { 'aria-describedby': open ? id : children.props['aria-describedby'] })}
      </span>
      {open &&
        createPortal(
          <Body ref={setFloating} id={id} role="tooltip" style={floatingStyles} onPointerEnter={show} onPointerLeave={hideSoon}>
            {icon && <Icon aria-hidden>{icon}</Icon>}
            <Content>{content}</Content>
            <Arrow
              ref={setArrowEl}
              viewBox="0 0 12 8"
              aria-hidden
              style={{
                left: arrowData?.x,
                top: arrowData?.y,
                // Стрілка виходить за край підказки на свою висоту; для бічних — ще й повернута, тому зсув на половину різниці сторін.
                [edge === 'top' ? 'bottom' : edge === 'bottom' ? 'top' : edge === 'left' ? 'right' : 'left']:
                  edge === 'top' || edge === 'bottom' ? -ARROW_HEIGHT : -(ARROW_HEIGHT + (12 - ARROW_HEIGHT) / 2),
                transform: `rotate(${rotate}deg)`,
              }}
            >
              <path d="M0 0H12L6 8Z" />
            </Arrow>
          </Body>,
          // У модалці (<dialog> у верхньому шарі) — всередину неї, інакше підказка опиниться під вікном.
          reference?.closest('dialog') ?? document.body,
        )}
    </>
  );
}
