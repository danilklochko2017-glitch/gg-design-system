'use client';

import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';
import styled from 'styled-components';
import { CloseIcon, MoreVerticalIcon, RetryIcon, ShieldIcon, TimerIcon, VerifiedShieldIcon } from '../../icons/icons.generated';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { ContextMenu, type ContextMenuItem } from '../ContextMenu/ContextMenu';

/** Figma: states — verify-card / verifyng / try-again / rejected / approved. */
export type PaymentMethodStatus = 'verify' | 'verifying' | 'try-again' | 'rejected' | 'approved';

export interface PaymentMethodCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma: payment-methods — логотип методу 48×24 (Visa, Mastercard, Apple Pay, Google Pay, IBAN). */
  logo: ReactNode;
  /** Назва методу для скринрідера, коли логотип — картинка: «Visa». */
  methodName: string;
  /** Замаскований номер картки чи рахунку: «1234 **** **** 5678». Повний номер не показуємо ніколи. */
  number: ReactNode;
  /** Figma: states. */
  status?: PaymentMethodStatus;
  /** Figma: `👀 placeholder-text` — підпис праворуч від логотипа (назва картки, банк). */
  label?: ReactNode;
  /** Figma: `👀 description-text` — коли й на яку суму використано метод. */
  description?: ReactNode;
  /** Дія «Підтвердити метод» / «Підтвердити знову» (стани verify і try-again). */
  onVerify?: () => void;
  /** Figma: kebab — меню ⋯ з пунктами: відкривається бібліотечний ContextMenu («Чому ми просимо документи?», «Немає доступу до картки?»). */
  menuItems?: ContextMenuItem[];
  /** Або свій обробник кнопки ⋯ — коли меню відкриває застосунок. */
  onMenuClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  menuLabel?: string;
  /** Тексти дій і статусів — для перекладу. */
  labels?: Partial<Record<PaymentMethodStatus, string>>;
}

const LABELS: Record<PaymentMethodStatus, string> = {
  verify: 'Підтвердити метод',
  'try-again': 'Підтвердити знову',
  verifying: 'Перевіряється…',
  rejected: 'Відхилено',
  approved: 'Підтверджено',
};

const STATUS_BADGE = {
  verifying: { variant: 'warning', icon: <TimerIcon /> },
  rejected: { variant: 'error', icon: <CloseIcon /> },
  approved: { variant: 'success', icon: <VerifiedShieldIcon /> },
} as const;

// Figma: 285×186, градієнт raised-3 → base → sunken-2 під кутом 123°, обводка w-base, rounded M, відступ 8.
// 186 = 24 × 7 + 18: висоти немає в шкалі, тому рахується від токена.
const Root = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  min-height: calc(${({ theme }) => theme.size['24']} * 7 + ${({ theme }) => theme.size['18']});
  padding: ${({ theme }) => theme.size['8']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: linear-gradient(
    123deg,
    ${({ theme }) => theme.bg.surface['raised-3']} 0%,
    ${({ theme }) => theme.bg.surface.base} 49.86%,
    ${({ theme }) => theme.bg.surface['sunken-2']} 98.74%
  );
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.border.usual['w-base']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Top = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  width: 100%;
`;

const Logo = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  width: calc(${({ theme }) => theme.size['24']} * 2);
  height: ${({ theme }) => theme.size['24']};

  img,
  svg {
    width: 100%;
    height: 100%;
  }
`;

const Label = styled.span`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  text-align: right;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

// Меню ⋯ — бібліотечна Button tertiary md (32): у макеті самостійна кнопка 24, приведено до бібліотеки.
const Kebab = styled(Button)`
  flex-shrink: 0;
`;

// Меню ⋯ завжди біля правого краю — і з ContextMenu (обгортка), і без нього.
const MenuSlot = styled.div`
  display: flex;
  flex-shrink: 0;
  margin-left: auto;
`;

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
  width: 100%;
  text-align: center;
`;

const CardNumber = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
`;

const Description = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
`;

const Action = styled(Button)`
  width: 100%;
`;

/**
 * Картка платіжного методу в кабінеті: логотип, замаскований номер і стан верифікації.
 * Figma: «Верифікація» → Components iter.2 → cards (11037:47107). Поки не в «🧩 Components».
 */
export function PaymentMethodCard({
  logo,
  methodName,
  number,
  status = 'verify',
  label,
  description,
  onVerify,
  menuItems,
  onMenuClick,
  menuLabel = 'Дії з методом',
  labels,
  ...rest
}: PaymentMethodCardProps) {
  const text = { ...LABELS, ...labels };
  const badge = status === 'verify' || status === 'try-again' ? null : STATUS_BADGE[status];

  return (
    <Root role="group" aria-label={methodName} {...rest}>
      <Top>
        <Logo aria-hidden>{logo}</Logo>
        {label && <Label>{label}</Label>}
        {(menuItems?.length || onMenuClick) && (
          <MenuSlot>
            {menuItems?.length ? (
              <ContextMenu items={menuItems} placement="bottom-end" width="max-content" aria-label={menuLabel}>
                <Kebab variant="tertiary" size="md" icon={<MoreVerticalIcon />} aria-label={menuLabel} />
              </ContextMenu>
            ) : (
              <Kebab variant="tertiary" size="md" icon={<MoreVerticalIcon />} aria-label={menuLabel} aria-haspopup="menu" onClick={onMenuClick} />
            )}
          </MenuSlot>
        )}
      </Top>
      <Body>
        <CardNumber>{number}</CardNumber>
        {description && <Description>{description}</Description>}
      </Body>
      {badge ? (
        <Badge variant={badge.variant} lowContrast leadingIcon={badge.icon}>
          {text[status]}
        </Badge>
      ) : (
        <Action variant="primary" size="md" leadingIcon={status === 'try-again' ? <RetryIcon /> : <ShieldIcon />} onClick={onVerify}>
          {text[status]}
        </Action>
      )}
    </Root>
  );
}
