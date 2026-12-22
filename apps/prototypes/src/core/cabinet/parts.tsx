'use client';

import { Button, Icons, Modal, PageHeader, Tooltip } from '@gg/ui';

const { CloseIcon, InfoIcon } = Icons;
import { useEffect, useState, type ReactNode } from 'react';
import styled, { useTheme } from 'styled-components';

// Спільна розкладка сторінок кабінету: шапка сторінки, картки-секції, сітка полів.

/**
 * Шапка сторінки кабінету. Desktop — PageHeader desktop, праворуч — закриття ✕ (Button secondary md).
 * Mobile (вужче 48.75em, де є Tab bar) — навбар як у Figma: «назад», назва по центру, праворуч — info (якщо передано).
 * info — підказка про сторінку: на mobile тап по «i» відкриває bottom sheet (Modal) із заголовком і текстом, без кнопок унизу.
 */
export function CabinetTitle({
  title,
  onBack,
  action,
  info,
}: {
  title: ReactNode;
  onBack?: () => void;
  action?: ReactNode;
  /** label — aria-label кнопки «i»; title — заголовок bottom sheet (типово label). */
  info?: { label: string; title?: string; content: ReactNode };
}) {
  const [infoOpen, setInfoOpen] = useState(false);
  return (
    <>
      <DesktopOnly>
        <PageHeader
          title={title}
          layout="desktop"
          onBack={onBack}
          backLabel="Back"
          action={
            <HeaderActions>
              {action}
              <Button variant="secondary" size="md" icon={<CloseIcon />} aria-label="Close" />
            </HeaderActions>
          }
        />
      </DesktopOnly>
      <MobileNavbar>
        <PageHeader
          as="h2"
          title={title}
          layout="center"
          onBack={onBack ?? (() => {})}
          backLabel="Back"
          action={info && <Button variant="tertiary" size="md" icon={<InfoIcon />} aria-label={info.label} aria-haspopup="dialog" onClick={() => setInfoOpen(true)} />}
        />
      </MobileNavbar>
      {/* Figma 5828:31062: bottom sheet лише із заголовком, ✕ і текстом — без кнопок унизу (тому Modal, а не Tooltip з «Close»). */}
      {info && (
        <Modal open={infoOpen} onClose={() => setInfoOpen(false)} title={info.title ?? info.label} closeLabel="Close">
          <InfoText>{info.content}</InfoText>
        </Modal>
      )}
    </>
  );
}

const InfoText = styled.div`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  color: ${({ theme }) => theme.content.usual.regular};
`;

/** Ширина від md — desktop (як у Tooltip @gg/ui); до гідрації — desktop. */
export function useDesktopWidth() {
  const theme = useTheme();
  const [desktop, setDesktop] = useState(true);
  useEffect(() => {
    const list = window.matchMedia(`(min-width: ${theme.breakpoint.md})`);
    const update = () => setDesktop(list.matches);
    update();
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, [theme.breakpoint.md]);
  return desktop;
}

/**
 * Підказка «i» біля заголовка секції. Desktop — Tooltip @gg/ui; mobile — bottom sheet (Modal) із заголовком title,
 * ✕ і текстом, без кнопки «Close» унизу (Figma tooltip 9208:61483).
 */
export function InfoHint({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  const desktop = useDesktopWidth();
  const [open, setOpen] = useState(false);
  if (desktop)
    return (
      <Tooltip closeLabel="Close" title={title} content={children} side="bottom" align="start">
        <Button variant="tertiary" size="md" icon={<InfoIcon />} aria-label={label} />
      </Tooltip>
    );
  return (
    <>
      <Button variant="tertiary" size="md" icon={<InfoIcon />} aria-label={label} aria-haspopup="dialog" onClick={() => setOpen(true)} />
      <Modal open={open} onClose={() => setOpen(false)} title={title} closeLabel="Close">
        <InfoText>{children}</InfoText>
      </Modal>
    </>
  );
}

/** Ширина, з якої в кабінеті є Tab bar (CabinetLayout: вужче 48.75em). */
const MOBILE = '(max-width: 48.74em)';

const DesktopOnly = styled.div`
  @media ${MOBILE} {
    display: none;
  }
`;

/** Навбар mobile — на всю ширину вмісту (поля сторінки 16 — назовні). */
const MobileNavbar = styled.div`
  display: none;

  @media ${MOBILE} {
    display: block;
    margin-inline: calc(-1 * ${({ theme }) => theme.size['16']});
  }
`;

/** Дії праворуч у заголовку сторінки: власні кнопки й «Закрити». */
const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['24']};
`;

/**
 * Картка-секція: sunken-1, rounded M; розділи всередині — через лінію w-base.
 * $split — розділи окремими плашками через 2px без ліній (крізь зазор видно тло сторінки), як картка балансу.
 */
export const Panel = styled.section<{ $split?: boolean }>`
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
  ${({ theme, $split }) =>
    $split
      ? `
    gap: ${theme.size['2']};

    & > * {
      background: ${theme.bg.surface['sunken-1']};
    }
  `
      : `
    background: ${theme.bg.surface['sunken-1']};

    & > * + * {
      box-shadow: inset 0 1px 0 ${theme.border.usual['w-base']};
    }
  `}
`;

export const Block = styled.div<{ $gap?: '8' | '12' | '16' | '24' }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme, $gap = '16' }) => theme.size[$gap]};
  padding: ${({ theme }) => theme.size['16']};
`;

/**
 * Сітка полів: дві колонки, на вузькому — одна. $byColumn — чотири поля заповнюють колонки згори вниз (два рядки):
 * порядок у DOM — порядок на mobile, на desktop перша пара ліворуч, друга праворуч.
 */
export const Fields = styled.div<{ $cols?: 2 | 3; $byColumn?: boolean }>`
  display: grid;
  grid-template-columns: repeat(${({ $cols = 2 }) => $cols}, minmax(0, 1fr));
  ${({ $byColumn }) => $byColumn && 'grid-template-rows: repeat(2, auto); grid-auto-flow: column;'}
  gap: ${({ theme }) => theme.size['16']};

  @media (max-width: 47.99em) {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: none;
    grid-auto-flow: row;
  }
`;

export const Row = styled.div<{ $justify?: 'start' | 'end' | 'between' }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: ${({ $justify = 'start' }) => ({ start: 'flex-start', end: 'flex-end', between: 'space-between' })[$justify]};
  gap: ${({ theme }) => theme.size['8']};
`;

export const Lead = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
`;

export const Caption = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
`;

export const Label = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['m-14-strong']};
`;
