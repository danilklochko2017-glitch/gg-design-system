'use client';

import { useId, useState, type HTMLAttributes, type ReactNode } from 'react';
import styled from 'styled-components';
import { ChevronBottomIcon, ChevronTopIcon } from '../../icons/icons.generated';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { FileUpload, type FileUploadProps } from '../FileUpload/FileUpload';
import { Tabs } from '../Tabs/Tabs';

export interface DocumentUploadGuide {
  /** Основний текст — видно завжди. */
  text: ReactNode;
  /** Подробиці (список того, що має бути в документі) — ховаються під «Детальніше», коли collapsible. */
  details?: ReactNode;
}

export interface DocumentUploadTab extends DocumentUploadGuide {
  value: string;
  /** Назва вкладки: «Для депозиту», «Для виведення». */
  label: string;
}

export interface DocumentUploadProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Що завантажити: «Завантажте банківську виписку», «Фото паспорта». */
  title: ReactNode;
  /** Бейдж поруч із заголовком: метод оплати, замаскована картка чи тип документа (іконка 12 + текст). */
  badge?: { icon?: ReactNode; label: ReactNode };
  /** Рядок під заголовком: «Депозит 500 ₴ з цього рахунку — 12.07.2026 о 14:00». */
  subtitle?: ReactNode;
  /** Інструкція без вкладок. Figma verif-type: states=method. */
  guide?: DocumentUploadGuide;
  /** Інструкції на вкладках. Figma verif-type: states=card-iban-deposit / card-iban-withdraw. */
  guides?: DocumentUploadTab[];
  defaultGuide?: string;
  /** Подробиці інструкції згорнуті під «Детальніше». Figma mobile: card/iban-less / card/iban-more. */
  collapsible?: boolean;
  moreLabel?: string;
  lessLabel?: string;
  /** Поле завантаження — одне (виписка) або кілька (лицьовий і зворотний бік документа). */
  upload: FileUploadProps | FileUploadProps[];
  /** Нижня панель з кнопкою (desktop). Без обробника панелі немає: на mobile кнопка — внизу екрана. */
  onSubmit?: () => void;
  submitLabel?: ReactNode;
  /** За замовчуванням кнопка недоступна, доки всі файли не завантажено успішно. */
  submitDisabled?: boolean;
  submitLoading?: boolean;
}

// Figma verify-card-upload: картка rounded M на sunken-1, вміст 16 з відступом 16, нижня панель з лінією w-base.
const Root = styled.section`
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface['sunken-1']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};
  padding: ${({ theme }) => theme.size['16']};
`;

// Figma verif-type: між блоками 8 (без вкладок) або 12 (з вкладками).
const Guide = styled.div<{ $tabs: boolean }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme, $tabs }) => ($tabs ? theme.size['12'] : theme.size['8'])};
`;

const Head = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['4']};
`;

// На вузькому екрані бейдж переходить під заголовок.
const TitleRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
`;

const Title = styled.h3`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
`;

const Subtitle = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['m-14-base']};
`;

const Text = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: ${({ theme }) => theme.size['8']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['m-14-base']};

  p,
  ul {
    margin: 0;
  }

  ul {
    padding-left: ${({ theme }) => theme.size['20']};
  }
`;

const Copy = styled.div`
  width: 100%;
`;

const Footer = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.size['8']};
  padding: ${({ theme }) => theme.size['16']};
  box-shadow: inset 0 1px 0 ${({ theme }) => theme.border.usual['w-base']};
`;

function GuideText({ text, details, collapsible, moreLabel, lessLabel }: DocumentUploadGuide & { collapsible: boolean; moreLabel: string; lessLabel: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <Text>
      {/* Без відступу між текстом і подробицями: у Figma це один абзац зі списком. */}
      <Copy>
        {text}
        {details && (
          <div id={id} hidden={collapsible && !open}>
            {details}
          </div>
        )}
      </Copy>
      {collapsible && details && (
        <Button
          variant="tertiary"
          size="md"
          trailingIcon={open ? <ChevronTopIcon /> : <ChevronBottomIcon />}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          {open ? lessLabel : moreLabel}
        </Button>
      )}
    </Text>
  );
}

/**
 * Завантаження документа для верифікації: що завантажити, інструкція, поле(я) файлу й надсилання.
 * Одна картка на документ — виписка для платіжного методу, документ особи, підтвердження адреси.
 * Figma: «Верифікація» → Components iter.2 → verify-card-upload (10881:20016) з verif-type (11034:18880); mobile 11170:21245, 11235:28990.
 */
export function DocumentUpload({
  title,
  badge,
  subtitle,
  guide,
  guides,
  defaultGuide,
  collapsible = false,
  moreLabel = 'Детальніше',
  lessLabel = 'Згорнути',
  upload,
  onSubmit,
  submitLabel = 'Надіслати документ',
  submitDisabled,
  submitLoading,
  ...rest
}: DocumentUploadProps) {
  const tabs = !!guides?.length;
  const [active, setActive] = useState(defaultGuide ?? guides?.[0]?.value);
  const current = guides?.find((g) => g.value === active) ?? guides?.[0];
  const shown = tabs ? current : guide;
  const uploads = Array.isArray(upload) ? upload : [upload];
  const disabled = submitDisabled ?? !uploads.every((u) => u.file?.status === 'success');

  return (
    <Root {...rest}>
      <Content>
        <Guide $tabs={tabs}>
          <Head>
            <TitleRow>
              <Title>{title}</Title>
              {badge && (
                <Badge variant="neutral" leadingIcon={badge.icon}>
                  {badge.label}
                </Badge>
              )}
            </TitleRow>
            {subtitle && <Subtitle>{subtitle}</Subtitle>}
          </Head>
          {/* Вкладки лише перемикають текст під собою; key скидає «Детальніше» при зміні вкладки. */}
          {tabs && (
            <Tabs variant="segment" aria-label="Інструкції" value={current?.value} onChange={setActive} items={guides.map(({ value, label }) => ({ value, label }))} />
          )}
          {shown && (
            <GuideText
              key={tabs ? current?.value : undefined}
              text={shown.text}
              details={shown.details}
              collapsible={collapsible}
              moreLabel={moreLabel}
              lessLabel={lessLabel}
            />
          )}
        </Guide>
        {uploads.map((props, i) => (
          <FileUpload key={i} {...props} />
        ))}
      </Content>
      {onSubmit && (
        <Footer>
          <Button variant="primary" size="xl" disabled={disabled} loading={submitLoading} onClick={onSubmit}>
            {submitLabel}
          </Button>
        </Footer>
      )}
    </Root>
  );
}
