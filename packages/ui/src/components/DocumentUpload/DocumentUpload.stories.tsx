import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { IdCardIcon } from '../../icons/icons.generated';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import type { FileUploadFile, FileUploadStatus } from '../FileUpload/FileUpload';
import { DocumentUpload } from './DocumentUpload';
import { guideVariants } from './guides.mock';

type Variant = keyof typeof guideVariants;
type State = 'empty' | FileUploadStatus;
const variants = Object.keys(guideVariants) as Variant[];

type Args = { guide: Variant; showSubtitle: boolean; collapsible: boolean; file: State; submit: boolean };

const fileOf = (state: State): FileUploadFile | null => (state === 'empty' ? null : { name: 'statement.pdf', status: state });
const upload = { hint: 'Лише один PDF до 5 МБ', accept: '.pdf', onSelect: () => {}, onDelete: () => {} };

const meta = {
  title: 'Organisms/Document upload',
  args: { guide: 'card-iban-deposit', showSubtitle: true, collapsible: false, file: 'empty', submit: true },
  argTypes: {
    guide: { control: 'select', options: variants, description: 'Figma: verif-type → states (method / card-iban-deposit / card-iban-withdraw)' },
    showSubtitle: { name: '👀 subtitle', control: 'boolean', description: 'Рядок під заголовком: сума й дата платежу' },
    collapsible: { control: 'boolean', description: 'Figma mobile: card/iban-less / card/iban-more — подробиці під «Детальніше»' },
    file: { control: 'select', options: ['empty', 'loading', 'success', 'error'], description: 'Стан поля: Input/File → states' },
    submit: { control: 'boolean', description: 'Нижня панель з кнопкою (desktop). Figma mobile — без панелі' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Figma: «Верифікація» → Components iter.2 → verify-card-upload (10881:20016) і verif-type (11034:18880); mobile 11170:21245, 11235:28990. Поки не в «🧩 Components».',
      },
    },
  },
  render: ({ guide, showSubtitle, collapsible, file, submit }) => {
    const { subtitle, ...props } = guideVariants[guide];
    return (
      <div style={{ width: '100%', maxWidth: 888 }}>
        <DocumentUpload
          key={guide}
          {...props}
          subtitle={showSubtitle ? subtitle : undefined}
          collapsible={collapsible}
          upload={{ ...upload, file: fileOf(file) }}
          onSubmit={submit ? () => {} : undefined}
        />
      </div>
    );
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Живий сценарій: кнопка стає доступною, коли файл завантажено. */
export const Flow: Story = {
  parameters: matrixParameters,
  render: function Flow() {
    const [file, setFile] = useState<FileUploadFile | null>(null);
    return (
      <div style={{ width: '100%', maxWidth: 888 }}>
        <DocumentUpload
          {...guideVariants['card-iban-deposit']}
          upload={{
            ...upload,
            file,
            onSelect: (picked) => {
              setFile({ name: picked.name, status: 'loading' });
              setTimeout(() => setFile({ name: picked.name, status: 'success' }), 1500);
            },
            onDelete: () => setFile(null),
          }}
          onSubmit={() => {}}
        />
      </div>
    );
  },
};

/** Той самий організм для документа особи: два поля — лицьовий і зворотний бік. Кнопка чекає обидва файли. */
export const IdentityDocument: Story = {
  name: 'Identity document',
  parameters: matrixParameters,
  render: () => (
    <div style={{ width: '100%', maxWidth: 888 }}>
      <DocumentUpload
        title="Завантажте ID-картку"
        badge={{ icon: <IdCardIcon />, label: 'ID-картка' }}
        guide={{ text: <p>Сфотографуйте обидва боки ID-картки. Серійний номер документа має бути видно.</p> }}
        upload={[
          { title: 'Лицьовий бік', hint: 'Формати: jpg, jpeg, png, pdf. Розмір — до 5 МБ', file: { name: 'id-front.jpg', status: 'success' }, onDelete: () => {} },
          { title: 'Зворотний бік', hint: 'Формати: jpg, jpeg, png, pdf. Розмір — до 5 МБ', onSelect: () => {} },
        ]}
        onSubmit={() => {}}
        submitLabel="Надіслати документи"
      />
    </div>
  ),
};

/** Mobile (328): інструкція згорнута, без нижньої панелі — кнопка внизу екрана. */
export const Mobile: Story = {
  parameters: matrixParameters,
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--size-24)' }}>
      {(['empty', 'loading'] as State[]).map((state) => (
        <div key={state} style={{ width: 328 }}>
          <DocumentUpload
            {...guideVariants['card-iban-deposit']}
            subtitle={undefined}
            collapsible
            upload={{ ...upload, title: 'Оберіть файл для завантаження', file: fileOf(state) }}
          />
        </div>
      ))}
    </div>
  ),
};

/** Усі інструкції з Figma (verif-type) і стани поля. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {variants.map((variant, i) => (
        <MatrixRow key={variant} label={`verif-type=${variant} · file=${i === 1 ? 'success' : 'empty'}`}>
          <div style={{ width: '100%', maxWidth: 888 }}>
            <DocumentUpload {...guideVariants[variant]} upload={{ ...upload, file: fileOf(i === 1 ? 'success' : 'empty') }} onSubmit={() => {}} />
          </div>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
