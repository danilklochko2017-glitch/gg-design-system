import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import { illustrationArg, Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { BottomSheet } from './Modal';
import { Demo, PLACEHOLDER, TEXT, type Args } from './stories-shared';

type SheetArgs = Omit<Args, 'size'> & { dragHandle: boolean };

const meta = {
  title: 'Components/Modal/Bottom sheet (native)',
  component: BottomSheet as unknown as ComponentType<SheetArgs>,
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
    dragHandle: true,
    fullscreen: false,
    onClose: fn(),
  },
  argTypes: {
    title: { control: 'text', description: 'Figma: title. Порожній — без шапки (type=custom)' },
    showSubtitle: { control: 'boolean', description: 'Figma: 👀 subtitle' },
    subtitle: toggleArg('showSubtitle', 'Figma: subtitle'),
    headerAlign: { control: 'inline-radio', options: ['leading', 'centered'], description: 'Figma: _bottomsheet-header type' },
    showBack: { control: 'boolean', description: 'Figma: leading-button — «назад» (у коді — коли передано onBack)' },
    mediaType: { name: 'type', control: 'inline-radio', options: ['none', 'image', 'large-image'], description: 'Figma: type — simple (none), image, large-image' },
    image: { ...illustrationArg('Зображення в слоті type=image / large-image; placeholder — сіра заглушка з Figma', [PLACEHOLDER]), if: { arg: 'mediaType', neq: 'none' } },
    text: { name: 'content', control: 'text', description: 'Figma: content-slot; у коді — children' },
    showActions: { control: 'boolean', description: 'Figma: 👀 buttons — action-group унизу (у коді — проп actions)' },
    dragHandle: { name: 'drag-handle', control: 'boolean', description: 'Figma: 👀 drag-handle — смужку можна потягнути вниз, щоб закрити' },
    fullscreen: { control: 'boolean', description: 'Figma: fullscreen — на всю висоту' },
    onClose: { table: { disable: true } },
  },
  render: (args) => <Demo {...args} sheet />,
  parameters: {
    controls: { include: ['title', 'showSubtitle', 'subtitle', 'headerAlign', 'showBack', 'type', 'image', 'content', 'showActions', 'drag-handle', 'fullscreen'] },
    docs: {
      description: {
        component:
          'Figma: bottom-sheet (14301:6848). ⚠ Лише для нативних застосунків iOS / Android — у вебі завжди Modal. Тут як еталон для мобільних розробників: те саме, що Modal у мобільному розмірі, плюс смужка drag-handle, і так на будь-якій ширині екрана.',
      },
    },
  },
} satisfies Meta<SheetArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: type=image. */
export const WithImage: Story = {
  name: 'With image',
  args: { mediaType: 'image', showSubtitle: true },
};

/** Figma: type=large-image. */
export const LargeImage: Story = {
  name: 'Large image',
  args: { mediaType: 'large-image', showSubtitle: true },
};

/** Варіанти з Figma bottom-sheet. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="Шторка займає екран, тому варіанти відкриваються кнопками">
        <Demo sheet title="Simple Title" showSubtitle subtitle="Subtitle text" mediaType="none" showBack={false} text={TEXT} showActions onClose={() => {}} label="type=simple" />
        <Demo sheet title="Simple Title" showSubtitle subtitle="Subtitle text" mediaType="image" showBack={false} text={TEXT} showActions onClose={() => {}} label="type=image" />
        <Demo sheet title="Simple Title" showSubtitle subtitle="Subtitle text" mediaType="large-image" showBack={false} text={TEXT} showActions onClose={() => {}} label="type=large-image" />
        <Demo sheet title="" showSubtitle={false} subtitle="" mediaType="none" showBack={false} text={TEXT} showActions onClose={() => {}} label="type=custom" />
        <Demo sheet title="Simple Title" showSubtitle subtitle="Subtitle text" mediaType="none" showBack={false} text={TEXT} showActions fullscreen onClose={() => {}} label="fullscreen=on" />
      </MatrixRow>
    </Matrix>
  ),
};
