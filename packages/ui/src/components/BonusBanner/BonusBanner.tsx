'use client';

import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';
import styled from 'styled-components';
import { assets } from '../../assets/assets.generated';
import { CheckMarkIcon, InfoIcon } from '../../icons/icons.generated';
import { Badge } from '../Badge/Badge';
import { Button, type ButtonSize, type ButtonVariant } from '../Button/Button';
import { ProgressBar } from '../Progress/Progress';
import { Tooltip } from '../Tooltip/Tooltip';
import { useDesktop } from '../Tooltip/useDesktop';

export interface BonusBannerAction {
  label: string;
  /** Посилання — коли дія веде на сторінку (умови акції). */
  href?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  /** Дія відкриває модалку з деталями — для скринрідера (aria-haspopup="dialog"). */
  opensDialog?: boolean;
}

/** 3D-подарунок банера (192 px, 4× від 48) — і для інших бонусних місць: попап успіху, порожні стани бонусів. */
export const bonusGiftImage: string = assets['bonus/gift-3d'];

/** Прогрес до мети банера: «72 000 / 100 000 UAH» — смуга під описом і значення праворуч. */
export interface BonusBannerProgress {
  value: number;
  max: number;
  /** Значення праворуч від смуги (і aria-valuetext): «72 000 / 100 000 UAH». */
  label: string;
  /** Назва прогресу для скринрідера: «Progress to Gold». */
  'aria-label': string;
}

/** Умова бонусу: «Phone», «Deposit». */
export interface BonusBannerStep {
  /** Назва умови; виконаної — що зроблено: «Phone confirmed». */
  label: ReactNode;
  done: boolean;
}

export interface BonusBannerButton {
  label: string;
  /** Вид кнопки — будь-який бібліотечний. Типово primary: на теплому градієнті й крапках її видно найкраще. */
  variant?: ButtonVariant;
  /** Розмір на desktop: md-32, lg-40, xl-48. Типово lg. На mobile (вужче md) — завжди md на всю ширину банера. */
  size?: ButtonSize;
  onClick?: () => void;
  /** Кнопка відкриває модалку (підтвердження з кодом) — aria-haspopup="dialog". */
  opensDialog?: boolean;
  loading?: boolean;
}

export interface BonusBannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Заголовок із сумою: «Get 5.00 EUR bonus». */
  title: ReactNode;
  /** Що зробити, щоб отримати бонус. */
  description?: ReactNode;
  /** Текстова дія в кінці опису: «Details» (модалка з деталями) чи посилання на правила. */
  action?: BonusBannerAction;
  /**
   * Кнопка дії банера — Button (типово primary lg): наступна умова бонусу («Confirm phone», «Deposit»). Праворуч від тексту,
   * у вузькому банері — під ним. Головна дія банера; текстова action — для деталей.
   */
  button?: BonusBannerButton;
  /**
   * Деталі бонусу на «i» одразу за заголовком — замість чи разом з action. Desktop — Tooltip (наведення й фокус),
   * mobile (вужче md) — bottom sheet, як у Tooltip. Абзаци <p> і список <ul>.
   */
  info?: ReactNode;
  /** Заголовок bottom sheet на mobile; він же — підпис кнопки «i» для скринрідера. */
  infoTitle?: string;
  /** Кнопка закриття bottom sheet на mobile. */
  closeLabel?: string;
  /**
   * Умови бонусу з прогресом — рядок Badge під описом, по порядку виконання: виконана — success з галочкою («Phone confirmed»),
   * решта — neutral. Гравець одразу бачить, що виконано, а що лишилось; кнопка банера — наступна умова.
   */
  steps?: BonusBannerStep[];
  /**
   * Прогрес до мети — смуга Progress bar під описом і значення праворуч: накопичене до наступного рівня, відіграш.
   * Разом зі steps не ставимо: одна мета — один спосіб показати прогрес.
   */
  progress?: BonusBannerProgress;
  /** Назва списку умов для скринрідера. */
  stepsLabel?: string;
  /** Графіка ліворуч, 48×48. Типово — 3D-подарунок. */
  image?: string;
  /** Крапковий патерн у правому верхньому куті. */
  pattern?: boolean;
}

// Макета в «🧩 Components» немає: стиль розвиває банер зі старого макета «Реєстрація — Логін» (KaEDLcjy4h1YDaVY77UiM6, 5567:6472) —
// теплий брендовий градієнт і 3D-подарунок. Градієнт — той самий, що в bottom-sheet (gradient/bottom-sheet/default).
// Угорі градієнт найпомаранчевіший: сірий текст там дає ~4.4:1 (нижче AA), тому вгорі лише білий заголовок, опис — нижче.
const Root = styled.div<{ $pattern: boolean }>`
  position: relative;
  isolation: isolate;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.size['12']};
  padding: ${({ theme }) => `${theme.size['12']} ${theme.size['16']} ${theme.size['12']} ${theme.size['12']}`};
  overflow: hidden;
  border: 1px solid color-mix(in srgb, ${({ theme }) => theme.border.usual.brand} 40%, transparent);
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => `${theme.gradient['bottom-sheet'].default}, ${theme.bg.surface.base}`};

  /* Крапковий патерн, як на промо-артах GG: у правому верхньому куті, згасає, не заходячи під опис. */
  &::after {
    content: '';
    display: ${({ $pattern }) => ($pattern ? 'block' : 'none')};
    position: absolute;
    inset: 0;
    z-index: -1;
    background-image: radial-gradient(circle, color-mix(in srgb, ${({ theme }) => theme.bg.action.brand} 55%, transparent) 1px, transparent 1.5px);
    background-size: ${({ theme }) => `${theme.size['8']} ${theme.size['8']}`};
    mask-image: radial-gradient(circle at 100% 0, ${({ theme }) => theme.color.black}, transparent 35%);
    pointer-events: none;
  }
`;

/** Графіка й текст — одна група; кнопка банера переноситься під неї, коли тексту лишається менше 240. */
const Main = styled.div`
  display: flex;
  flex: 1 1 calc(${({ theme }) => theme.size['40']} * 6);
  align-items: center;
  gap: ${({ theme }) => theme.size['12']};
  min-width: 0;
`;

/**
 * Підкладка кнопки банера: суцільне тло, щоб крапковий патерн у куті не просвічував крізь прозорі кнопки (tertiary, outline).
 * На mobile ($full) — окремим рядком на всю ширину банера, кнопка розтягнута.
 */
const ButtonSlot = styled.span<{ $full: boolean }>`
  display: inline-flex;
  flex: ${({ $full }) => ($full ? '1 1 100%' : 'none')};
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.surface.base};

  & > button {
    width: ${({ $full }) => ($full ? '100%' : 'auto')};
  }
`;

/** Графіка 48 з брендовим свіченням, трохи нахилена. */
const Art = styled.img`
  flex: none;
  width: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['8']});
  height: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['8']});
  object-fit: contain;
  transform: rotate(-8deg);
  filter: drop-shadow(0 0 ${({ theme }) => theme.size['12']} color-mix(in srgb, ${({ theme }) => theme.bg.action.brand} 50%, transparent));
`;

const Text = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['2']};
  min-width: 0;
`;

const Title = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.headline.h3};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Description = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.regular};
`;

/** Прогрес під описом: смуга на всю ширину тексту, значення праворуч. */
const ProgressRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['12']};
  margin-top: ${({ theme }) => theme.size['8']};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  white-space: nowrap;

  & > :first-child {
    flex: 1;
    min-width: 0;
  }
`;

/** Умови бонусу: бейджі в рядок під описом, переносяться у вузькому банері. */
const StepList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.size['4']};
  margin: ${({ theme }) => theme.size['8']} 0 0;
  padding: 0;
  list-style: none;
`;

/** Дія — текстом брендового кольору, як посилання в описі Callout. */
const Action = styled.a`
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  color: ${({ theme }) => theme.content.usual.brand};
  text-decoration: none;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

/**
 * Місце для «i» за заголовком: заввишки як рядок h3 і притиснуте до його верху, кнопка 32 — по центру,
 * тож іконка стоїть посередині рядка й не збільшує його висоту (правило «i» в рядку тексту).
 */
const InfoSlot = styled.span`
  display: inline-flex;
  align-items: center;
  height: ${({ theme }) => theme.font['line-height'].h3};
  margin-left: ${({ theme }) => theme.size['2']};
  vertical-align: top;
`;

/** Банер бонусу: графіка, заголовок із сумою (і «i» з деталями), умови, текстова дія «Details» і кнопка банера. */
export function BonusBanner({
  title,
  description,
  action,
  button,
  info,
  infoTitle = 'Деталі бонусу',
  closeLabel = 'Закрити',
  steps,
  progress,
  stepsLabel = 'Умови бонусу',
  image = bonusGiftImage,
  pattern = true,
  ...rest
}: BonusBannerProps) {
  // Mobile (вужче md): кнопка під текстом на всю ширину й найменша (md-32) — щоб не перебивала банер.
  const desktop = useDesktop(Boolean(button));
  const link = action && (
    <Action
      as={action.href ? 'a' : 'button'}
      {...(action.href ? { href: action.href } : { type: 'button' as const })}
      aria-haspopup={action.opensDialog ? 'dialog' : undefined}
      onClick={action.onClick}
    >
      {action.label}
    </Action>
  );
  return (
    <Root $pattern={pattern} {...rest}>
      <Main>
      <Art src={image} alt="" />
      <Text>
        <Title>
          {title}
          {info && (
            <InfoSlot>
              {/* Tooltip сам: desktop — підказка, mobile — bottom sheet (у модалці — вкладений екран). */}
              <Tooltip content={info} side="bottom" align="start" title={infoTitle} closeLabel={closeLabel}>
                <Button variant="tertiary" size="md" icon={<InfoIcon />} aria-label={infoTitle} />
              </Tooltip>
            </InfoSlot>
          )}
        </Title>
        {(description || link) && (
          <Description>
            {description}
            {description && link && ' '}
            {link}
          </Description>
        )}
        {progress && (
          <ProgressRow>
            <ProgressBar value={progress.value} max={progress.max} aria-label={progress['aria-label']} aria-valuetext={progress.label} />
            <span aria-hidden>{progress.label}</span>
          </ProgressRow>
        )}
        {steps && steps.length > 0 && (
          <StepList aria-label={stepsLabel}>
            {steps.map((step, i) => (
              <li key={i}>
                <Badge size="sm" variant={step.done ? 'success' : 'neutral'} lowContrast leadingIcon={step.done ? <CheckMarkIcon /> : undefined}>
                  {step.label}
                </Badge>
              </li>
            ))}
          </StepList>
        )}
      </Text>
      </Main>
      {button && (
        <ButtonSlot $full={!desktop}>
          <Button
            variant={button.variant ?? 'primary'}
            size={desktop ? (button.size ?? 'lg') : 'md'}
            loading={button.loading}
            aria-haspopup={button.opensDialog ? 'dialog' : undefined}
            onClick={button.onClick}
          >
            {button.label}
          </Button>
        </ButtonSlot>
      )}
    </Root>
  );
}
