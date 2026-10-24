'use client';

import { useId, useState, type DragEvent, type HTMLAttributes, type ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { DeleteIcon, FileUploadIcon, UploadDocumentIcon } from '../../icons/icons.generated';
import { Button } from '../Button/Button';
import { Loader } from '../Loader/Loader';

/** Figma: states loading / success / error — стан уже вибраного файлу. */
export type FileUploadStatus = 'loading' | 'success' | 'error';

export interface FileUploadFile {
  /** Назва файлу: «statement.pdf». */
  name: string;
  status: FileUploadStatus;
  /** Свій текст під назвою: замість стандартного «Успішно завантажено» чи тексту помилки. */
  message?: ReactNode;
}

export interface FileUploadProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect' | 'title'> {
  /** Вибраний файл. Без нього — поле вибору (Figma: states default / hover / drag upload). */
  file?: FileUploadFile | null;
  /** Заголовок поля вибору: «Оберіть файл або перетягніть сюди». */
  title?: ReactNode;
  /** Обмеження під заголовком: формати й розмір. Пишемо завжди, а не лише в помилці. */
  hint?: ReactNode;
  /** Атрибут accept поля файлу: «.pdf» чи «image/*,.pdf». */
  accept?: string;
  /** Файл вибрано кнопкою чи перетягнуто. Перевірку формату й розміру робить застосунок. */
  onSelect?: (file: File) => void;
  /** Видалити вибраний файл. */
  onDelete?: () => void;
  deleteLabel?: string;
  disabled?: boolean;
  successText?: ReactNode;
  errorText?: ReactNode;
}

const box = css`
  display: flex;
  width: 100%;
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

// Figma: пунктир w-raised-1; при перетягуванні — w-raised-2, при наведенні — brand. Відступ 12 разом з обводкою 1px.
const Drop = styled.label<{ $drag: boolean; $disabled: boolean }>`
  ${box}
  position: relative;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  padding: calc(${({ theme }) => theme.size['12']} - 1px);
  border: 1px dashed ${({ theme, $drag }) => ($drag ? theme.border.usual['w-raised-2'] : theme.border.usual['w-raised-1'])};
  text-align: center;
  cursor: ${({ $disabled }) => ($disabled ? 'not-allowed' : 'pointer')};
  opacity: ${({ $disabled }) => ($disabled ? 0.5 : 1)};

  ${({ $drag, $disabled, theme }) =>
    !$drag &&
    !$disabled &&
    css`
      &:hover {
        border-color: ${theme.border.usual.brand};
      }
    `}

  &:focus-within {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

// Візуально приховане поле: фокус і клавіатура працюють, видно лише підпис.
const Hidden = styled.input`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

const Title = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  font: ${({ theme }) => theme.typography.text['m-14-strong']};

  svg {
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }
`;

const Hint = styled.span`
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
`;

const FileBox = styled.div`
  ${box}
  flex-direction: column;
  justify-content: center;
  padding: ${({ theme }) => theme.size['12']};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.border.usual['w-raised-1']};
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['8']};
`;

const Name = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  min-width: 0;
  font: ${({ theme }) => theme.typography.text['m-14-strong']};

  > svg {
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['20']};
    height: ${({ theme }) => theme.size['20']};
  }
`;

const NameText = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;


const Message = styled.p<{ $status: FileUploadStatus }>`
  margin: 0;
  color: ${({ theme, $status }) => ($status === 'error' ? theme.content.marker.feedback.error : theme.content.marker.feedback.success)};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
`;

/**
 * Поле завантаження документа: вибір чи перетягування файлу, далі — рядок файлу зі станом.
 * Figma: «Верифікація» → Components iter.2 → upload-states (10881:3717, mobile 11037:48269). Поки не в «🧩 Components».
 */
export function FileUpload({
  file,
  title = 'Оберіть файл або перетягніть сюди',
  hint = 'Формати: jpg, jpeg, png, pdf. Розмір — до 5 МБ',
  accept,
  onSelect,
  onDelete,
  deleteLabel = 'Видалити файл',
  disabled = false,
  successText = 'Успішно завантажено',
  errorText = 'Помилка завантаження. Видаліть файл і спробуйте ще раз.',
  ...rest
}: FileUploadProps) {
  const hintId = useId();
  const [drag, setDrag] = useState(false);

  if (file) {
    const message = file.status === 'loading' ? null : (file.message ?? (file.status === 'error' ? errorText : successText));
    return (
      <FileBox aria-busy={file.status === 'loading'} {...rest}>
        <Row>
          <Name>
            <UploadDocumentIcon aria-hidden />
            <NameText>{file.name}</NameText>
            {file.status === 'loading' && <Loader label="Завантаження" />}
          </Name>
          {onDelete && (
            <Button variant="tertiary" size="md" icon={<DeleteIcon />} aria-label={`${deleteLabel} ${file.name}`} onClick={onDelete} />
          )}
        </Row>
        {message && (
          <Message $status={file.status} role={file.status === 'error' ? 'alert' : 'status'}>
            {message}
          </Message>
        )}
      </FileBox>
    );
  }

  const take = (files: FileList | null) => {
    const first = files?.[0];
    if (first) onSelect?.(first);
  };

  const drop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDrag(false);
    if (!disabled) take(e.dataTransfer.files);
  };

  return (
    <div {...rest}>
      <Drop
        $drag={drag}
        $disabled={disabled}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={drop}
      >
        <Hidden
          type="file"
          accept={accept}
          disabled={disabled}
          aria-describedby={hint ? hintId : undefined}
          onChange={(e) => {
            take(e.target.files);
            e.target.value = '';
          }}
        />
        <Title>
          <FileUploadIcon aria-hidden />
          {title}
        </Title>
        {hint && <Hint id={hintId}>{hint}</Hint>}
      </Drop>
    </div>
  );
}
