import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { homeImages } from '../../storybook/mock/home';
import { StoreBadge } from '../StoreBadge/StoreBadge';
import { AppBanner } from './AppBanner';

type Args = { label: string; title: string; showLabel: boolean };

const meta = {
  title: 'Organisms/App banner',
  component: AppBanner as unknown as ComponentType<Args>,
  args: { label: 'Get 150 UAH / 150 FS', title: 'Install GGBET app\nggbet.ua', showLabel: true },
  argTypes: {
    showLabel: { name: 'label', control: 'boolean', description: 'Плашка бонусу над заголовком' },
    label: { control: 'text', description: 'Текст плашки', if: { arg: 'showLabel' } },
    title: { control: 'text', description: 'Заголовок (перенос — \\n)' },
  },
  render: ({ label, title, showLabel }) => (
    <AppBanner
      image={homeImages.app}
      label={showLabel ? label : undefined}
      title={title}
      stores={
        <>
          <StoreBadge market="android" href="#google-play" />
          <StoreBadge market="ios" href="#app-store" />
        </>
      }
    />
  ),
  parameters: {
    layout: 'padded',
    docs: { description: { component: 'Figma «Main Page» → Our Applications (12381:182908). Арт, плашка бонусу, заголовок і StoreBadge. У «🧩 Components» блоку немає — за макетом команди.' } },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
