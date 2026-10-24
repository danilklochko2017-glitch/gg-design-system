'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import styled from 'styled-components';
import { ChevronLeftIcon, ChevronRightIcon } from '../../icons/icons.generated';
import { Button } from '../Button/Button';

export interface PaginationProps extends HTMLAttributes<HTMLElement> {
  /** Діапазон показаних записів: «1–10» чи «1–10 з 230». */
  label: ReactNode;
  onPrev?: () => void;
  onNext?: () => void;
  /** Немає попередньої / наступної сторінки — кнопка недоступна. */
  hasPrev?: boolean;
  hasNext?: boolean;
  prevLabel?: string;
  nextLabel?: string;
}

// Figma: підпис M-14 сірий і дві стрілки з відступом 16; стрілки — бібліотечні Button tertiary md.
const Root = styled.nav`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.size['16']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
`;

const Arrows = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.size['8']};
`;

/** Перемикач сторінок під таблицею чи списком: діапазон записів і «назад / далі». */
export function Pagination({
  label,
  onPrev,
  onNext,
  hasPrev = true,
  hasNext = true,
  prevLabel = 'Попередня сторінка',
  nextLabel = 'Наступна сторінка',
  ...rest
}: PaginationProps) {
  return (
    <Root aria-label="Сторінки" {...rest}>
      <span aria-live="polite">{label}</span>
      <Arrows>
        <Button variant="tertiary" size="md" icon={<ChevronLeftIcon />} aria-label={prevLabel} disabled={!hasPrev} onClick={onPrev} />
        <Button variant="tertiary" size="md" icon={<ChevronRightIcon />} aria-label={nextLabel} disabled={!hasNext} onClick={onNext} />
      </Arrows>
    </Root>
  );
}
