'use client';

import { useEffect, useRef, useState, type CSSProperties, type Ref } from 'react';
import styled, { useTheme } from 'styled-components';

// Симуляція iPhone 16 для студії: екран 393 × 852 (точки iOS), Dynamic Island, статус-бар (9:41, мережа, Wi-Fi, батарея)
// і індикатор Home у безпечній зоні знизу. Екран продукту — у кадрі між статус-баром і цією зоною, гортається всередині, як у Safari на телефоні.
// Це оформлення студії, не компонент бібліотеки: кольори — з теми, розміри пристрою — з Apple (iPhone 16).
// Статус-бар і безпечна зона знизу — кольору сторінки під ними (як у Safari на телефоні): тло читаємо з кадру, верхній і нижній край;
// значки й час — світлі на темному тлі й темні на світлому.

/** Розміри iPhone 16 у точках: екран, статус-бар, безпечна зона знизу (з індикатором Home), рамка, заокруглення екрана. */
export const IPHONE = { width: 393, height: 852, statusBar: 54, homeArea: 34, bezel: 12, radius: 55 } as const;

/** Повний розмір пристрою з рамкою — для розрахунку масштабу. */
export const DEVICE = { width: IPHONE.width + IPHONE.bezel * 2, height: IPHONE.height + IPHONE.bezel * 2 } as const;

const Body = styled.div<{ $scale: number }>`
  flex: none;
  box-sizing: border-box;
  width: ${DEVICE.width}px;
  height: ${DEVICE.height}px;
  padding: ${IPHONE.bezel}px;
  border-radius: ${IPHONE.radius + IPHONE.bezel}px;
  background: ${({ theme }) => theme.bg.action['sunken-5']};
  box-shadow:
    0 0 0 1px ${({ theme }) => theme.border.usual['w-raised-2']},
    inset 0 0 0 2px ${({ theme }) => theme.border.usual['w-base']};
  transform: scale(${({ $scale }) => $scale});
  transform-origin: 0 0;
`;

/** Місце під зменшений пристрій, щоб сусіди бачили його справжній розмір. */
const Slot = styled.div<{ $scale: number }>`
  flex: none;
  width: ${({ $scale }) => DEVICE.width * $scale}px;
  height: ${({ $scale }) => DEVICE.height * $scale}px;
`;

const Screen = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  width: ${IPHONE.width}px;
  height: ${IPHONE.height}px;
  overflow: hidden;
  border-radius: ${IPHONE.radius}px;
  background: ${({ theme }) => theme.bg.surface['sunken-2']};

  iframe {
    display: block;
    flex: 1;
    width: 100%;
    border: 0;
    background: ${({ theme }) => theme.bg.surface['sunken-2']};
  }
`;

/** Статус-бар iOS: час ліворуч, Dynamic Island по центру, мережа, Wi-Fi і батарея праворуч. */
const StatusBar = styled.div`
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  height: ${IPHONE.statusBar}px;
  padding: 0 ${({ theme }) => theme.size['32']} 0 calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['12']});
  background: var(--phone-top, ${({ theme }) => theme.bg.action['sunken-5']});
  color: var(--phone-ink, ${({ theme }) => theme.content.usual.accent});

  time {
    font: ${({ theme }) => theme.typography.text['l-16-strong']};
    letter-spacing: -0.02em;
  }

  svg {
    display: block;
    fill: currentColor;
  }
`;

const Island = styled.span`
  position: absolute;
  top: 11px;
  left: 50%;
  width: 126px;
  height: 37px;
  border-radius: 20px;
  background: ${({ theme }) => theme.bg.action['sunken-5']};
  box-shadow: 0 0 0 1px ${({ theme }) => theme.border.usual['w-base']};
  transform: translateX(-50%);
`;

const Indicators = styled.span`
  display: flex;
  align-items: center;
  gap: 6px;
`;

/** Безпечна зона знизу (34 pt): у кадрі env(safe-area-inset-bottom) — 0, тож зону малює пристрій, вміст і Tab bar — над нею. */
const HomeArea = styled.div`
  position: relative;
  flex: none;
  height: ${IPHONE.homeArea}px;
  background: var(--phone-bottom, ${({ theme }) => theme.bg.surface['sunken-2']});
`;

/** Індикатор Home — посередині безпечної зони. */
const HomeIndicator = styled.span`
  position: absolute;
  bottom: 8px;
  left: 50%;
  width: 139px;
  height: 5px;
  border-radius: 3px;
  background: var(--phone-ink-bottom, ${({ theme }) => theme.content.usual.accent});
  transform: translateX(-50%);
  pointer-events: none;
`;

function Signal() {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden>
      <rect x="0" y="8" width="3" height="4" rx="1" />
      <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
      <rect x="10" y="3" width="3" height="9" rx="1" />
      <rect x="15" y="0" width="3" height="12" rx="1" />
    </svg>
  );
}

function Wifi() {
  return (
    <svg width="17" height="12" viewBox="0 0 17 12" aria-hidden>
      <path d="M8.5 2.3c2.3 0 4.4.9 6 2.4l1.2-1.2A10.2 10.2 0 0 0 8.5.6 10.2 10.2 0 0 0 1.3 3.5l1.2 1.2a8.5 8.5 0 0 1 6-2.4Z" />
      <path d="M8.5 5.6c1.4 0 2.6.5 3.6 1.4l1.2-1.2a6.8 6.8 0 0 0-9.6 0L4.9 7c1-.9 2.2-1.4 3.6-1.4Z" />
      <path d="M8.5 8.9c.5 0 1 .2 1.3.5L8.5 10.8 7.2 9.4c.3-.3.8-.5 1.3-.5Z" />
    </svg>
  );
}

function Battery() {
  return (
    <svg width="27" height="13" viewBox="0 0 27 13" aria-hidden>
      <rect x="0.5" y="0.5" width="22" height="12" rx="3.5" fill="none" stroke="currentColor" opacity="0.4" />
      <rect x="2" y="2" width="19" height="9" rx="2" />
      <path d="M24 4.5v4c.8-.3 1.5-1.1 1.5-2s-.7-1.7-1.5-2Z" opacity="0.4" />
    </svg>
  );
}

/**
 * Тло краю кадру. Під точкою краю — закріплений елемент (липка шапка, Tab bar): його тло. Інакше під краєм гортається вміст —
 * беремо тло сторінки (найзовнішнє непрозоре), щоб колір статус-бару не блимав при прокрутці. Кадр з іншого походження — null.
 */
function backgroundAt(frame: HTMLIFrameElement, y: 'top' | 'bottom'): string | null {
  try {
    const doc = frame.contentDocument;
    const win = frame.contentWindow;
    if (!doc || !win) return null;
    let el: Element | null = doc.elementFromPoint(win.innerWidth / 2, y === 'top' ? 1 : win.innerHeight - 1);
    let nearest: string | null = null;
    let outermost: string | null = null;
    // html і body — лише запасний варіант: тло сторінки задає її каркас (екран застосунку, кабінет).
    while (el && el !== doc.body && el !== doc.documentElement) {
      const style = win.getComputedStyle(el);
      const color = style.backgroundColor;
      if (color && color !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(color)) {
        nearest ??= color;
        outermost = color;
      }
      if ((style.position === 'sticky' || style.position === 'fixed') && nearest) return nearest;
      el = el.parentElement;
    }
    const body = win.getComputedStyle(doc.body).backgroundColor;
    return outermost ?? (body && !/rgba\(.*,\s*0\)$/.test(body) ? body : win.getComputedStyle(doc.documentElement).backgroundColor || null);
  } catch {
    return null;
  }
}

/** Світле тло — темні значки (відносна яркість за sRGB). */
function isLight(color: string): boolean {
  const [r = 0, g = 0, b = 0] = (color.match(/[\d.]+/g) ?? []).map(Number);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 140;
}

/** Кольори країв сторінки в кадрі екрана: оновлюються, поки кадр живий (кроки флоу змінюють сторінку без перезавантаження). */
function useEdgeColors(screen: { current: HTMLDivElement | null }) {
  const [edges, setEdges] = useState<{ top: string | null; bottom: string | null }>({ top: null, bottom: null });
  useEffect(() => {
    const read = () => {
      const node = screen.current?.querySelector('iframe');
      if (!node) return;
      const top = backgroundAt(node, 'top');
      const bottom = backgroundAt(node, 'bottom');
      setEdges((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }));
    };
    read();
    const timer = window.setInterval(read, 500);
    return () => window.clearInterval(timer);
  }, [screen]);
  return edges;
}

/**
 * iPhone 16 з екраном продукту. scale — масштаб усього пристрою (студія вписує його у висоту полотна, дошка — мініатюра).
 * Мініатюра не інтерактивна: кадр без фокуса й кліків.
 */
export function IPhone16({ src, title, scale = 1, frameRef, thumb = false }: { src: string; title: string; scale?: number; frameRef?: Ref<HTMLIFrameElement>; thumb?: boolean }) {
  const theme = useTheme();
  const screen = useRef<HTMLDivElement | null>(null);
  const edges = useEdgeColors(screen);
  const dark = theme.content.usual['on-light'];
  const vars = {
    ...(edges.top && { '--phone-top': edges.top, ...(isLight(edges.top) && { '--phone-ink': dark }) }),
    ...(edges.bottom && { '--phone-bottom': edges.bottom, ...(isLight(edges.bottom) && { '--phone-ink-bottom': dark }) }),
  } as CSSProperties;
  return (
    <Slot $scale={scale}>
      <Body $scale={scale}>
        <Screen ref={screen} style={vars}>
          <StatusBar aria-hidden>
            <time>9:41</time>
            <Island />
            <Indicators>
              <Signal />
              <Wifi />
              <Battery />
            </Indicators>
          </StatusBar>
          <iframe
            ref={frameRef}
            src={src}
            title={title}
            loading={thumb ? 'lazy' : undefined}
            tabIndex={thumb ? -1 : undefined}
            aria-hidden={thumb || undefined}
            style={thumb ? { pointerEvents: 'none' } : undefined}
          />
          <HomeArea aria-hidden>
            <HomeIndicator />
          </HomeArea>
        </Screen>
      </Body>
    </Slot>
  );
}
