import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { FileUpload, type FileUploadFile, type FileUploadStatus } from './FileUpload';

type State = 'empty' | FileUploadStatus;
const states: State[] = ['empty', 'loading', 'success', 'error'];

type Args = { state: State; fileName: string; title: string; hint: string; disabled: boolean };

const fileOf = (state: State, name: string): FileUploadFile | null => (state === 'empty' ? null : { name, status: state });

const meta = {
  title: 'Molecules/Input/File',
  args: {
    state: 'empty',
    fileName: 'statement.pdf',
    title: 'Оберіть файл або перетягніть сюди',
    hint: 'Формати: jpg, jpeg, png, pdf. Розмір — до 5 МБ',
    disabled: false,
  },
  argTypes: {
    state: {
      control: 'select',
      options: states,
      description: 'Figma: states. empty — поле вибору (default / hover / drag upload — від наведення й перетягування), далі — стан файлу',
    },
    fileName: { control: 'text', if: { arg: 'state', neq: 'empty' }, description: 'Назва вибраного файлу' },
    title: { control: 'text', if: { arg: 'state', eq: 'empty' }, description: 'Заголовок поля вибору' },
    hint: { control: 'text', if: { arg: 'state', eq: 'empty' }, description: 'Формати й розмір' },
    disabled: { control: 'boolean', if: { arg: 'state', eq: 'empty' }, description: 'Вибір недоступний' },
  },
  parameters: {
    docs: {
      description: {
        component: 'Figma: «Верифікація» → Components iter.2 → upload-states (10881:3717, mobile 11037:48269). Поки не в «🧩 Components».',
      },
    },
  },
  render: ({ state, fileName, ...rest }) => (
    <div style={{ width: '100%', maxWidth: 856 }}>
      <FileUpload file={fileOf(state, fileName)} onSelect={() => {}} onDelete={() => {}} {...rest} />
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Живий сценарій: вибір → завантаження 1.5 с → успіх; файл більший за 5 МБ — помилка. Видалення повертає поле вибору. */
export const Flow: Story = {
  parameters: matrixParameters,
  render: function Flow() {
    const [file, setFile] = useState<FileUploadFile | null>(null);
    return (
      <div style={{ width: '100%', maxWidth: 856 }}>
        <FileUpload
          accept=".jpg,.jpeg,.png,.pdf"
          file={file}
          onSelect={(picked) => {
            setFile({ name: picked.name, status: 'loading' });
            setTimeout(() => {
              const tooBig = picked.size > 5 * 1024 * 1024;
              setFile({
                name: picked.name,
                status: tooBig ? 'error' : 'success',
                message: tooBig ? 'Файл більший за 5 МБ. Завантажте менший файл.' : undefined,
              });
            }, 1500);
          }}
          onDelete={() => setFile(null)}
        />
      </div>
    );
  },
};

/** Mobile (296): лише один PDF — текст з Figma mobile. */
export const Mobile: Story = {
  parameters: matrixParameters,
  render: () => (
    <div style={{ width: 296, display: 'grid', gap: 'var(--size-16)' }}>
      <FileUpload title="Оберіть файл для завантаження" hint="Лише один PDF до 5 МБ" accept=".pdf" onSelect={() => {}} />
      <FileUpload file={{ name: 'statement.pdf', status: 'loading' }} onDelete={() => {}} />
    </div>
  ),
};

/** Усі стани з Figma. Наведення (обводка brand) і перетягування (світліший пунктир) — наведіть курсор чи перетягніть файл на перше поле. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {states.map((state) => (
        <MatrixRow key={state} label={`states=${state === 'empty' ? 'default' : state}`}>
          <div style={{ width: '100%', maxWidth: 856 }}>
            <FileUpload file={fileOf(state, 'statement.pdf')} onSelect={() => {}} onDelete={() => {}} />
          </div>
        </MatrixRow>
      ))}
      <MatrixRow label="disabled">
        <div style={{ width: '100%', maxWidth: 856 }}>
          <FileUpload disabled />
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
