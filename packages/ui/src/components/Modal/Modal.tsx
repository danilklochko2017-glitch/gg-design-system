'use client';

import { createContext, useEffect, useId, useRef, useState, type HTMLAttributes, type MouseEvent, type PointerEvent, type ReactNode, type SyntheticEvent } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { ArrowMiniLeftIcon, CloseIcon } from '../../icons/icons.generated';
import { Button } from '../Button/Button';

export type ModalSize = 'sm' | 'lg';

/** Вкладений екран у тому ж вікні: заголовок і вміст; «назад» повертає основний вміст. */
export interface ModalDetails {
  title?: ReactNode;
  content: ReactNode;
}

/**
 * Відкрити вкладений екран у вікні, де стоїть елемент. Модалку з модалки не відкриваємо — Tooltip на mobile
 * показує підказку тут, замість окремого bottom sheet. Поза вікном — null.
 */
export const ModalDetailsContext = createContext<((details: ModalDetails) => void) | null>(null);
export type ModalHeaderAlign = 'leading' | 'centered';
export type ModalMediaSize = 'default' | 'large';

export interface ModalProps extends Omit<HTMLAttributes<HTMLDialogElement>, 'title'> {
  open: boolean;
  /** Закриття: кнопка ✕, Escape або клік поза вікном. */
  onClose: () => void;
  /** Figma: title у _bottomsheet-header. Без заголовка шапки немає (Figma: `👀 header` = off, type=custom). */
  title?: ReactNode;
  /** Figma: `👀 subtitle`. */
  subtitle?: ReactNode;
  /** Figma: _bottomsheet-header type — leading (заголовок ліворуч) або centered. */
  headerAlign?: ModalHeaderAlign;
  /** Figma: leading-button — кнопка «назад» ліворуч у шапці. З'являється, коли передано обробник. */
  onBack?: () => void;
  /** Зображення над шапкою. Figma: type=image (slot--img-default, 120px) або type=large-image (slot--img default, 328px). */
  media?: ReactNode;
  /** Figma: type=image — default, type=large-image — large: велике зображення на градієнтному фоні, заголовок по центру. */
  mediaSize?: ModalMediaSize;
  /**
   * Слот зображення за висотою вмісту, а не фіксований 120 / 328: для ілюстрації, меншої за слот
   * (подарунок 200 у large-image), — без порожніх смуг над і під нею. Зверху 24 — місце під ✕.
   */
  mediaHug?: boolean;
  /** Вміст. Figma: content slot — прокручується, якщо не вміщається. */
  children?: ReactNode;
  /** Figma: action-group — кнопки внизу, зазвичай <ActionGroup />. */
  actions?: ReactNode;
  /** Figma: size desk-S (430px) або desk-L (760px). На мобільному вікно завжди на всю ширину, притиснуте до низу. */
  size?: ModalSize;
  /** Figma: fullscreen=on — на мобільному на весь екран. */
  fullscreen?: boolean;
  closeLabel?: string;
  backLabel?: string;
}

const fadeIn = keyframes`
  from { opacity: 0; }
`;

const slideUp = keyframes`
  from { transform: translateY(100%); }
`;

const scaleIn = keyframes`
  from { opacity: 0; transform: scale(0.96); }
`;

/**
 * Нативний <dialog> у модальному режимі: фокус лишається всередині, решта сторінки недоступна, Escape закриває.
 * Сам dialog — на весь екран і прозорий, видиме вікно — Body всередині; клік по dialog поза Body — клік по затемненню.
 */
const Dialog = styled.dialog<{ $sheet: boolean }>`
  position: fixed;
  inset: 0;
  width: 100%;
  max-width: none;
  height: 100%;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  overflow: hidden;

  &[open] {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
  }

  &::backdrop {
    background: ${({ theme }) => theme.layout.scrim};
    animation: ${fadeIn} 0.2s ease-out;
  }

  /* Шторка лишається внизу на будь-якій ширині; модалка з md — по центру. */
  ${({ $sheet, theme }) =>
    !$sheet &&
    css`
      ${theme.media.md} {
        &[open] {
          align-items: center;
          justify-content: center;
          padding: ${theme.size['24']};
        }
      }
    `}

  @media (prefers-reduced-motion: reduce) {
    &::backdrop {
      animation: none;
    }
  }
`;

const Body = styled.div<{ $sheet: boolean; $fullscreen: boolean; $size: ModalSize }>`
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-height: 100%;
  overflow: hidden;
  /* Figma size=mobile: притиснуто до низу, заокруглено лише зверху. */
  border-radius: ${({ theme }) => `${theme.rounded.xl} ${theme.rounded.xl} 0 0`};
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  animation: ${slideUp} 0.25s ease-out;
  ${({ $fullscreen }) =>
    $fullscreen &&
    css`
      height: 100%;
    `}

  ${({ $sheet, $size, theme }) =>
    !$sheet &&
    css`
      ${theme.media.md} {
        /* Figma: desk-S — 430px, desk-L — 760px, заокруглення з усіх боків. */
        width: ${$size === 'lg' ? `calc(${theme.size['40']} * 19)` : `calc(${theme.size['40']} * 10 + ${theme.size['28']} + ${theme.size['2']})`};
        max-width: 100%;
        height: auto;
        border-radius: ${theme.rounded.xl};
        animation: ${scaleIn} 0.2s ease-out;
      }
    `}

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Media = styled.div<{ $large: boolean; $hug: boolean }>`
  position: relative;
  flex-shrink: 0;
  /* Figma: type=image — 120px; type=large-image — 328px. mediaHug — за вмістом, 24 зверху під ✕. */
  height: ${({ $large, $hug, theme }) => ($hug ? 'auto' : $large ? `calc(${theme.size['40']} * 8 + ${theme.size['8']})` : `calc(${theme.size['40']} * 3)`)};
  padding-top: ${({ $hug, theme }) => ($hug ? theme.size['24'] : 0)};
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

/**
 * Figma type=large-image: header-block — фон-градієнт від брендового до base (шар 20%) під зображенням і шапкою,
 * між зображенням і шапкою 8px.
 */
const LargeBlock = styled.div`
  position: relative;
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    /* У Figma градієнт починається вище краю вікна (−110px з 520), тому брендовий колір уже трохи розбавлений. */
    background: linear-gradient(180deg, ${({ theme }) => theme.bg.action.brand} -27%, ${({ theme }) => theme.bg.surface.base} 100%);
    opacity: 0.2;
    pointer-events: none;
  }
`;

/**
 * Figma: _modal/bottomsheet_neue/Drag handle — смужка 80×4 за 8px від верху, поверх вмісту.
 * Зона захоплення більша за смужку, щоб її було легко потягнути пальцем.
 */
const DragHandle = styled.div`
  position: absolute;
  top: 0;
  left: 50%;
  z-index: 2;
  display: flex;
  justify-content: center;
  width: calc(${({ theme }) => theme.size['40']} * 3.2);
  padding-top: ${({ theme }) => theme.size['8']};
  padding-bottom: ${({ theme }) => theme.size['8']};
  transform: translateX(-50%);
  touch-action: none;
  cursor: grab;

  &::before {
    content: '';
    width: calc(${({ theme }) => theme.size['40']} * 2);
    height: ${({ theme }) => theme.size['4']};
    border-radius: ${({ theme }) => theme.size['2']};
    background: ${({ theme }) => theme.bg.action.base};
  }
`;

// Скільки пікселів треба протягнути шторку вниз, щоб вона закрилася.
const SWIPE_CLOSE = 80;

/** Кнопка ✕ поверх зображення. Figma: другий _bottomsheet-header, абсолютно вгорі, без заголовка. */
const MediaClose = styled.div`
  position: absolute;
  top: ${({ theme }) => theme.size['12']};
  right: ${({ theme }) => theme.size['16']};
  z-index: 1;
`;

const Header = styled.header<{ $align: ModalHeaderAlign; $overImage?: boolean }>`
  position: relative;
  display: flex;
  flex-shrink: 0;
  align-items: ${({ $align }) => ($align === 'centered' ? 'flex-start' : 'center')};
  gap: ${({ theme }) => theme.size['8']};
  padding: ${({ theme }) => `${theme.size['12']} ${theme.size['16']}`};
  border-bottom: 1px solid ${({ theme }) => theme.border.usual['w-base']};
  /* Figma: _bottomsheet-header type=centered-bg — шапка над великим зображенням з переходом у фон вікна. */
  ${({ $overImage, theme }) =>
    $overImage &&
    css`
      background: linear-gradient(
        180deg,
        transparent 0%,
        color-mix(in srgb, ${theme.bg.surface['sunken-2']} 40%, transparent) 27%,
        color-mix(in srgb, ${theme.bg.surface['sunken-2']} 79%, transparent) 64%,
        ${theme.bg.surface['sunken-2']} 100%
      );
    `}
`;

const HeaderText = styled.div<{ $align: ModalHeaderAlign }>`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['2']};
  min-width: 0;
  text-align: ${({ $align }) => ($align === 'centered' ? 'center' : 'left')};
`;

const Title = styled.h2`
  margin: 0;
  font: ${({ theme }) => theme.typography.headline.h3};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Subtitle = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  color: ${({ theme }) => theme.content.usual.regular};
`;

/** Місце під кнопку в шапці: у centered обидва боки однакової ширини, щоб заголовок стояв точно по центру. */
const HeaderSide = styled.div<{ $align: ModalHeaderAlign }>`
  display: flex;
  flex-shrink: 0;
  gap: ${({ theme }) => theme.size['8']};
  ${({ $align, theme }) =>
    $align === 'centered' &&
    css`
      width: ${theme.size['32']};
    `}
`;

const Content = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: ${({ theme }) => `${theme.size['12']} ${theme.size['16']}`};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  color: ${({ theme }) => theme.content.usual.regular};
  /* Figma: scroll — смужка 4px кольору w-active. */
  scrollbar-width: thin;
  scrollbar-color: ${({ theme }) => `${theme.bg.action['w-active']} transparent`};
  overscroll-behavior: contain;
`;

function Window({
  open,
  onClose,
  title,
  subtitle,
  headerAlign = 'leading',
  onBack,
  media,
  mediaSize = 'default',
  mediaHug = false,
  children,
  actions,
  size = 'sm',
  fullscreen = false,
  closeLabel = 'Закрити',
  backLabel = 'Назад',
  sheet,
  dragHandle,
  ...rest
}: ModalProps & { sheet: boolean; dragHandle: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [drag, setDrag] = useState<{ start: number; offset: number } | null>(null);
  // Вкладений екран (підказка з Tooltip на mobile): шапка з «назад», замість вмісту й дій — текст підказки.
  const [details, setDetails] = useState<ModalDetails | null>(null);
  const back = details ? () => setDetails(null) : onBack;
  const shownTitle = details ? (details.title ?? title) : title;

  const onDragStart = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ start: e.clientY, offset: 0 });
  };
  const onDragMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag) setDrag({ ...drag, offset: Math.max(0, e.clientY - drag.start) });
  };
  const onDragEnd = () => {
    if (drag && drag.offset > SWIPE_CLOSE) onClose();
    setDrag(null);
  };

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      // jsdom і старі браузери без showModal — просто показуємо.
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
    if (!open) return;
    // Анімація появи (slideUp, scaleIn) стартує в тому ж кадрі, коли dialog потрапляє в top layer, і в Chrome її не видно —
    // шторка з'являлася одразу на місці. Перезапускаємо її наступним кадром, коли вікно вже показане.
    const frame = requestAnimationFrame(() => {
      const el = body.current;
      if (!el) return;
      el.style.animation = 'none';
      void el.offsetHeight;
      el.style.animation = '';
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  // Закрили вікно — наступного разу воно відкривається з основного вмісту (скидаємо під час рендеру, без ефекту).
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (!open) setDetails(null);
  }

  // Поки вікно відкрите, сторінка під ним не прокручується. Якщо смуга прокрутки зникла — на скільки сторінка стала ширшою,
  // стільки віддаємо відступом праворуч, інакше вона смикається вправо. Зі scrollbar-gutter: stable місце під смугу лишається — тоді 0.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    // Осі окремо, не скороченням overflow: сторінка могла мати свій overflow-y (напр. scroll) — після закриття він повертається.
    const previous = { overflowX: root.style.overflowX, overflowY: root.style.overflowY, paddingRight: root.style.paddingRight };
    const before = root.clientWidth;
    root.style.overflowX = 'hidden';
    root.style.overflowY = 'hidden';
    const grown = root.clientWidth - before;
    if (grown > 0) root.style.paddingRight = `${grown}px`;
    return () => {
      root.style.overflowX = previous.overflowX;
      root.style.overflowY = previous.overflowY;
      root.style.paddingRight = previous.paddingRight;
    };
  }, [open]);

  // Шапка: з зображенням кнопка ✕ стоїть поверх нього, тож у шапці її немає (як у Figma type=image / large-image).
  const header = (align: ModalHeaderAlign, overImage: boolean) => (
    <Header $align={align} $overImage={overImage}>
      {!overImage && (back || align === 'centered') && (
        <HeaderSide $align={align}>
          {back && <Button variant="tertiary" size="md" icon={<ArrowMiniLeftIcon />} aria-label={backLabel} onClick={back} />}
        </HeaderSide>
      )}
      <HeaderText $align={align}>
        <Title id={titleId}>{shownTitle}</Title>
        {subtitle && <Subtitle>{subtitle}</Subtitle>}
      </HeaderText>
      {(!media || details) && (
        <HeaderSide $align={align}>
          {/* Figma: trailing-button-primary — secondary з фоном, іконка close-icon. */}
          <Button variant="secondary" size="md" icon={<CloseIcon />} aria-label={closeLabel} onClick={onClose} />
        </HeaderSide>
      )}
      {media && !details && align === 'centered' && !overImage && <HeaderSide $align={align} />}
    </Header>
  );

  return (
    <Dialog
      ref={ref}
      $sheet={sheet}
      aria-labelledby={shownTitle ? titleId : undefined}
      // Escape: браузер сам закрив би dialog, але станом керує застосунок — тому скасовуємо і викликаємо onClose.
      onCancel={(e: SyntheticEvent<HTMLDialogElement>) => {
        e.preventDefault();
        if (details) setDetails(null);
        else onClose();
      }}
      onClick={(e: MouseEvent<HTMLDialogElement>) => {
        if (e.target === e.currentTarget) onClose();
      }}
      {...rest}
    >
      {open && (
        <Body ref={body} $sheet={sheet} $fullscreen={fullscreen} $size={size} style={drag ? { transform: `translateY(${drag.offset}px)` } : undefined}>
          {dragHandle && <DragHandle aria-hidden onPointerDown={onDragStart} onPointerMove={onDragMove} onPointerUp={onDragEnd} onPointerCancel={onDragEnd} />}
          {details ? (
            <>
              {header('leading', false)}
              <Content>{details.content}</Content>
            </>
          ) : (
            <>
              {media && (
                <MediaClose>
                  <Button variant="secondary" size="md" icon={<CloseIcon />} aria-label={closeLabel} onClick={onClose} />
                </MediaClose>
              )}
              {media && mediaSize === 'large' ? (
                <LargeBlock>
                  <Media $large $hug={mediaHug}>{media}</Media>
                  {title && header('centered', true)}
                </LargeBlock>
              ) : (
                <>
                  {media && <Media $large={false} $hug={mediaHug}>{media}</Media>}
                  {title && header(headerAlign, false)}
                </>
              )}
              {children !== undefined && (
                <Content>
                  <ModalDetailsContext.Provider value={setDetails}>{children}</ModalDetailsContext.Provider>
                </Content>
              )}
              {actions}
            </>
          )}
        </Body>
      )}
    </Dialog>
  );
}

/**
 * Модальне вікно для вебу. Figma: «🧩 Components» → modal (16403:394).
 * На мобільному вебі (< md) — притиснуте до низу, як size=mobile; з md — по центру екрана.
 */
export function Modal(props: ModalProps) {
  return <Window sheet={false} dragHandle={false} {...props} />;
}

export interface BottomSheetProps extends Omit<ModalProps, 'size'> {
  /** Figma: `👀 drag-handle` — смужка вгорі; її можна потягнути вниз, щоб закрити. */
  dragHandle?: boolean;
}

/**
 * Шторка. Figma: «🧩 Components» → bottom-sheet (14301:6848).
 * Лише для нативних застосунків iOS / Android — у вебі завжди Modal. Тут як еталон: те саме, що Modal у мобільному розмірі,
 * плюс смужка drag-handle, і так на будь-якій ширині екрана.
 */
export function BottomSheet({ dragHandle = true, ...props }: BottomSheetProps) {
  return <Window sheet dragHandle={dragHandle} size="sm" {...props} />;
}
