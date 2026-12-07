'use client';

import {
  forwardRef,
  useCallback,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import styled from 'styled-components';
import { CheckMarkIcon, CloseIcon2Icon, CopyIcon } from '../../icons/icons.generated';
import { Button } from '../Button/Button';
import { FieldBox, FieldCaption, FieldLabel, FieldRoot, FieldTrailing, type FieldStatus, FieldLeadingIcon as LeadingIcon } from '../Field/field-styles';

export type InputStatus = FieldStatus;

/** Кнопка дії в полі — як «Apply» у PromocodeInput: «Confirm» для телефону чи пошти. */
export interface InputAction {
  label: string;
  /** Іконка праворуч від тексту кнопки (trailing-icon у Figma) — наприклад, подарунок у «Confirm», коли за підтвердження є бонус. */
  icon?: ReactNode;
  onClick?: () => void;
  /** Дія триває: спінер у кнопці. */
  loading?: boolean;
  disabled?: boolean;
  /** Повна назва для скринрідера, коли label короткий: «Confirm phone number». */
  ariaLabel?: string;
  /** Дія відкриває модалку (код підтвердження) — aria-haspopup="dialog". */
  opensDialog?: boolean;
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Figma: `👀 label`. */
  label?: ReactNode;
  /** Figma: _label optional — сіра позначка поруч із підписом, що поле необов'язкове. */
  optional?: boolean;
  /** Текст позначки optional. */
  optionalLabel?: ReactNode;
  /** Іконка ліворуч у полі, 20px (inputs/search — пошук). */
  leadingIcon?: ReactNode;
  /** Незмінний текст перед значенням у полі — код країни «+380» (inputs/phone). */
  leadingText?: ReactNode;
  /** Свій елемент праворуч, після кнопок поля: показ пароля, «Застосувати», валюта. */
  trailing?: ReactNode;
  /**
   * Кнопка дії праворуч у полі — Button outline-orange md, як «Apply» у PromocodeInput. Активна й у заблокованому полі:
   * «Confirm» біля непідтвердженого телефону чи пошти. ⚠ У вузькому полі (телефон з вибором країни) кнопка забирає місце в значення.
   */
  action?: InputAction;
  /** Окремий елемент ліворуч від поля, у тому ж рядку (inputs/phone — вибір країни). */
  addon?: ReactNode;
  /** Блок під полем, після підказки (inputs/password — правила пароля). Скринрідер зачитує його разом із полем. */
  details?: ReactNode;
  /** Figma: `👀 help-text`. Підказка під полем у нейтральному стані (без status). */
  helpText?: ReactNode;
  /** Figma: state error / warning / success. Помилка також ставить aria-invalid. */
  status?: InputStatus;
  /** Figma: `👀 feedback-message`. Повідомлення до status у колір статусу — замість helpText. Без status не показується. */
  message?: ReactNode;
  /** Кнопка очищення в заповненому полі (у Figma видна в усіх filled-станах). */
  clearable?: boolean;
  /** Назва кнопки очищення для скринрідера. */
  clearLabel?: string;
  onClear?: () => void;
  /**
   * Figma: state=disabled — кнопка копіювання праворуч (icon/core/action/copy-icon).
   * Значення не можна змінити, але можна скопіювати (номер рахунку, ID). Показується лише в заблокованому (disabled / readOnly) заповненому полі.
   */
  copyable?: boolean;
  /** Назва кнопки копіювання для скринрідера. */
  copyLabel?: string;
  /** Після копіювання — наприклад, показати Toast «Скопійовано». */
  onCopyValue?: (value: string) => void;
}

// Figma inputs/phone: код країни білим тим самим шрифтом, що й значення, через 4px (gap поля — 8, тож віднімаємо 4).
const LeadingText = styled.span<{ $disabled: boolean }>`
  flex-shrink: 0;
  margin-right: calc(${({ theme }) => theme.size['4']} - ${({ theme }) => theme.size['8']});
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  color: ${({ theme, $disabled }) => ($disabled ? theme.content.usual.disabled : theme.content.usual.accent)};
`;

const Control = styled.input`
  flex: 1;
  min-width: 0;
  padding: 0 ${({ theme }) => theme.size['4']} 0 0;
  border: none;
  background: transparent;
  outline: none;
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  color: ${({ theme }) => theme.content.usual.accent};
  caret-color: ${({ theme }) => theme.content.usual.accent};
  /* Figma: довгий текст і placeholder обрізаються трикрапкою. appearance: none — інакше type="search" у Chrome її не показує. */
  appearance: none;
  text-overflow: ellipsis;

  &::placeholder {
    color: ${({ theme }) => theme.content.usual.regular};
    opacity: 1;
    text-overflow: ellipsis;
  }

  &:disabled {
    color: ${({ theme }) => theme.content.usual.disabled};
    cursor: not-allowed;
  }

  /* Власні кнопки браузера (хрестик пошуку, «око» пароля в Edge) — у нас свої, з Figma. */
  /* Окремими правилами: невідомий браузеру псевдоелемент у списку селекторів вимкнув би все правило. */
  &::-webkit-search-cancel-button {
    display: none;
  }

  &::-ms-reveal {
    display: none;
  }
`;

/** Figma: у disabled іконка копіювання сіра (content/usual/regular), а не біла, як у звичайної tertiary-кнопки. */
const CopyButton = styled(Button)`
  color: ${({ theme }) => theme.content.usual.regular};
`;

/** Figma: inputs/search — іконка 20px, сіра; у disabled — приглушена. */
/** Figma: _label optional — сіра; у disabled — як і підпис, приглушена. */
const Optional = styled.span<{ $disabled: boolean }>`
  margin-left: ${({ theme }) => theme.size['4']};
  color: ${({ theme, $disabled }) => ($disabled ? theme.content.usual.disabled : theme.content.usual.regular)};
`;

/** Figma: inputs/phone — вибір країни й поле в одному рядку, між ними 8px. */
const Row = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.size['8']};

  & > :last-child {
    flex: 1;
    min-width: 0;
  }
`;

const SuccessIcon = styled(CheckMarkIcon)`
  width: ${({ theme }) => theme.size['20']};
  height: ${({ theme }) => theme.size['20']};
  color: ${({ theme }) => theme.content.marker.feedback.success};
`;

/**
 * Текстове поле. Figma: «🧩 Components» → Inputs → inputs/text (10103:835).
 * Стани default / hover / focus / filled / disabled / error / warning / success — з Figma.
 * Інші поля (password, search, phone…) будуються на ньому.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    optional = false,
    optionalLabel = 'Необов’язково',
    leadingIcon,
    leadingText,
    trailing,
    action,
    addon,
    details,
    helpText,
    status,
    message,
    clearable = true,
    clearLabel = 'Очистити',
    onClear,
    copyable = false,
    copyLabel = 'Копіювати',
    onCopyValue,
    id,
    disabled = false,
    onChange,
    ...rest
  },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const captionId = `${inputId}-caption`;
  const detailsId = `${inputId}-details`;
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

  // Знаємо, чи заповнене поле, і в керованому (value), і в некерованому режимі.
  const controlled = rest.value !== undefined;
  const [uncontrolledFilled, setUncontrolledFilled] = useState(() => String(rest.defaultValue ?? '') !== '');
  const filled = controlled ? String(rest.value) !== '' : uncontrolledFilled;

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!controlled) setUncontrolledFilled(e.target.value !== '');
    onChange?.(e);
  };

  const clear = useCallback(() => {
    const input = inputRef.current;
    if (!input) return;
    // Нативний сетер + подія input: React викличе onChange, як під час введення з клавіатури.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, '');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
    onClear?.();
  }, [onClear]);

  // Під полем один рядок: без статусу — підказка (сіра), зі статусом — повідомлення в колір статусу.
  // Якщо статус є, а повідомлення немає — показуємо підказку в колір статусу.
  const caption = status ? message || helpText : helpText;
  const showClear = clearable && filled && !disabled && !rest.readOnly;
  const showCopy = copyable && filled && (disabled || Boolean(rest.readOnly));

  const copy = () => {
    const value = inputRef.current?.value ?? '';
    void navigator.clipboard?.writeText(value);
    onCopyValue?.(value);
  };

  const box = (
    <FieldBox $status={status} $disabled={disabled} $readOnly={Boolean(rest.readOnly) && !disabled} onClick={() => inputRef.current?.focus()}>
      {leadingIcon && (
        <LeadingIcon $disabled={disabled} aria-hidden>
          {leadingIcon}
        </LeadingIcon>
      )}
      {leadingText && (
        <LeadingText $disabled={disabled} aria-hidden>
          {leadingText}
        </LeadingText>
      )}
      <Control
        ref={inputRef}
        id={inputId}
        disabled={disabled}
        aria-invalid={status === 'error' || undefined}
        aria-describedby={[caption && captionId, details && detailsId].filter(Boolean).join(' ') || undefined}
        onChange={handleChange}
        {...rest}
      />
      {(showClear || showCopy || status === 'success') && (
        <FieldTrailing>
          {status === 'success' && <SuccessIcon />}
          {showClear && <Button variant="tertiary" size="md" icon={<CloseIcon2Icon />} aria-label={clearLabel} onClick={clear} />}
          {showCopy && <CopyButton variant="tertiary" size="md" icon={<CopyIcon />} aria-label={copyLabel} onClick={copy} />}
        </FieldTrailing>
      )}
      {trailing}
      {action && (
        <Button
          variant="outline-orange"
          size="md"
          trailingIcon={action.icon}
          loading={action.loading}
          disabled={action.disabled}
          aria-label={action.ariaLabel}
          aria-haspopup={action.opensDialog ? 'dialog' : undefined}
          onClick={(e) => {
            // Клік по полю фокусує input — кнопці це не потрібно.
            e.stopPropagation();
            action.onClick?.();
          }}
        >
          {action.label}
        </Button>
      )}
    </FieldBox>
  );

  return (
    <FieldRoot>
      {label && (
        <FieldLabel htmlFor={inputId} $disabled={disabled}>
          {label}
          {optional && <Optional $disabled={disabled}>{optionalLabel}</Optional>}
        </FieldLabel>
      )}
      {addon ? (
        <Row>
          {addon}
          {box}
        </Row>
      ) : (
        box
      )}
      {caption && (
        <FieldCaption id={captionId} $status={status} role={status === 'error' && message ? 'alert' : undefined}>
          {caption}
        </FieldCaption>
      )}
      {details && <div id={detailsId}>{details}</div>}
    </FieldRoot>
  );
});
