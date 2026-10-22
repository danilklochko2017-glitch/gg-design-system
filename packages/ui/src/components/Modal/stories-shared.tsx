import { useState } from 'react';
import { ActionGroup } from '../ActionGroup/ActionGroup';
import { Button } from '../Button/Button';
import { BottomSheet, Modal, type ModalProps } from './Modal';

// Спільне для історій Modal і BottomSheet: обидві будуються однаково, щоб їх можна було звірити між собою.

export const TEXT =
  'Ви збираєтеся вийти з акаунта на всіх пристроях. Для повторного входу знадобиться пароль і код з SMS. Незавершені ставки залишаться активними.';

// Заглушка зображення, як у Figma: сіра плашка (slot--img-default).
const MEDIA = <div style={{ height: '100%', background: 'var(--bg-action-raised-4)', opacity: 0.4 }} />;

export type Args = Omit<ModalProps, 'open' | 'onClose' | 'subtitle' | 'media' | 'actions' | 'onBack' | 'children'> & {
  title: string;
  showSubtitle: boolean;
  subtitle: string;
  mediaType: 'none' | 'image' | 'large-image';
  showBack: boolean;
  text: string;
  showActions: boolean;
  onClose: () => void;
};

/** Кнопка, що відкриває Modal або BottomSheet з параметрами з Controls. */
export function Demo({
  showSubtitle,
  subtitle,
  mediaType,
  showBack,
  text,
  showActions,
  onClose,
  sheet = false,
  dragHandle = true,
  label = sheet ? 'Відкрити шторку' : 'Відкрити модалку',
  ...args
}: Args & { label?: string; sheet?: boolean; dragHandle?: boolean }) {
  const [open, setOpen] = useState(false);
  const Window = sheet ? BottomSheet : Modal;
  const close = () => {
    setOpen(false);
    onClose();
  };
  return (
    <>
      <Button onClick={() => setOpen(true)}>{label}</Button>
      <Window
        {...args}
        {...(sheet ? { dragHandle } : {})}
        open={open}
        onClose={close}
        subtitle={showSubtitle ? subtitle : undefined}
        media={mediaType === 'none' ? undefined : MEDIA}
        mediaSize={mediaType === 'large-image' ? 'large' : 'default'}
        onBack={showBack ? () => {} : undefined}
        actions={showActions ? <ActionGroup primary={{ label: 'Вийти', onClick: close }} secondary={{ label: 'Скасувати', onClick: close }} /> : undefined}
      >
        {text}
      </Window>
    </>
  );
}
