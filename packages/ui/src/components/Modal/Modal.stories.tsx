import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import { illustrationArg, Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { Modal } from './Modal';
import { Demo, PLACEHOLDER, TEXT, type Args } from './stories-shared';

const meta = {
  title: 'Organisms/Modal/Modal',
  component: Modal as unknown as ComponentType<Args>,
  args: {
    title: 'Вийти з усіх пристроїв?',
    showSubtitle: false,
    subtitle: 'Безпека акаунта',
    headerAlign: 'leading',
    showBack: false,
    mediaType: 'none',
    image: 'ConnectionErrorIllustration',
    text: TEXT,
    showActions: true,
    size: 'sm',
    fullscreen: false,
    onClose: fn(),
  },
  argTypes: {
    title: { control: 'text', description: 'Figma: title. Порожній — без шапки (type=custom)' },
    showSubtitle: { control: 'boolean', description: 'Figma: 👀 subtitle' },
    subtitle: toggleArg('showSubtitle', 'Figma: subtitle'),
    headerAlign: { control: 'inline-radio', options: ['leading', 'centered'], description: 'Figma: _bottomsheet-header type' },
    showBack: { control: 'boolean', description: 'Figma: leading-button — «назад» (у коді — коли передано onBack)' },
    mediaType: { name: 'type', control: 'inline-radio', options: ['none', 'image', 'large-image'], description: 'Figma: type — simple (none), image (зображення 120px), large-image (328px на градієнті, заголовок по центру)' },
    image: { ...illustrationArg('Зображення в слоті type=image / large-image; placeholder — сіра заглушка з Figma', [PLACEHOLDER]), if: { arg: 'mediaType', neq: 'none' } },
    text: { name: 'content', control: 'text', description: 'Figma: content slot; у коді — children' },
    showActions: { control: 'boolean', description: 'Figma: 👀 buttons — action-group унизу (у коді — проп actions)' },
    size: { control: 'inline-radio', options: ['sm', 'lg'], description: 'Figma: size desk-S (430px) / desk-L (760px), з md' },
    fullscreen: { control: 'boolean', description: 'Figma: fullscreen — на мобільному на весь екран' },
    onClose: { table: { disable: true } },
  },
  render: (args) => <Demo {...args} />,
  parameters: {
    // Лише властивості з Figma (за назвами в Controls); решту пропсів компонента (open, children, actions…) Storybook показав би сам — вони тут зайві.
    controls: { include: ['title', 'showSubtitle', 'subtitle', 'headerAlign', 'showBack', 'type', 'image', 'content', 'showActions', 'size', 'fullscreen'] },
    docs: {
      description: {
        component:
          'Figma: modal (16403:394). Нативний <dialog>: фокус усередині, Escape і клік поза вікном закривають. На мобільному вебі (< md) притиснуте до низу, як size=mobile; з md — по центру. Кнопки внизу — <ActionGroup />. Шторка bottom-sheet — лише для нативних застосунків iOS / Android (див. Bottom sheet), у вебі завжди Modal.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: type=image — зображення над шапкою. */
export const WithImage: Story = {
  name: 'With image',
  args: { mediaType: 'image', showSubtitle: true },
};

/** Figma: type=large-image — велике зображення на градієнтному фоні, заголовок по центру. */
export const LargeImage: Story = {
  name: 'Large image',
  args: { mediaType: 'large-image', showSubtitle: true },
};

/** mediaHug: слот large-image за висотою ілюстрації — без порожніх смуг, коли вона менша за 328 (попап успіху бонусу). */
export const LargeImageHug: Story = {
  name: 'Large image · hug',
  args: { mediaType: 'large-image', mediaHug: true, image: 'BonusGiftIllustration', title: 'Bonus conditions met!', showSubtitle: true },
};

/** Довгий вміст прокручується всередині, шапка й кнопки лишаються на місці. */
export const LongContent: Story = {
  name: 'Long content',
  args: { text: Array.from({ length: 12 }, () => TEXT).join('\n\n') },
};

/** Варіанти з Figma: sm, lg, centered з підзаголовком і «назад», без шапки (type=custom). */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="Модалка займає екран, тому варіанти відкриваються кнопками">
        <Demo title="Simple Title" showSubtitle={false} subtitle="" mediaType="none" showBack={false} text={TEXT} showActions onClose={() => {}} size="sm" label="size sm" />
        <Demo title="Simple Title" showSubtitle={false} subtitle="" mediaType="none" showBack={false} text={TEXT} showActions onClose={() => {}} size="lg" label="size lg" />
        <Demo title="Simple Title" headerAlign="centered" showSubtitle subtitle="Subtitle text" mediaType="none" showBack text={TEXT} showActions onClose={() => {}} label="centered + subtitle + back" />
        <Demo title="" showSubtitle={false} subtitle="" mediaType="none" showBack={false} text={TEXT} showActions onClose={() => {}} label="type=custom (без шапки)" />
        <Demo title="Simple Title" showSubtitle subtitle="Subtitle text" mediaType="image" showBack={false} text={TEXT} showActions onClose={() => {}} label="type=image" />
        <Demo title="Simple Title" showSubtitle subtitle="Subtitle text" mediaType="large-image" showBack={false} text={TEXT} showActions onClose={() => {}} label="type=large-image" />
      </MatrixRow>
    </Matrix>
  ),
};
