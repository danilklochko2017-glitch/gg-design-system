import type { Decorator } from '@storybook/react-vite';
import { neutralOnly, toggleArg, withStatusOnly } from '../../storybook/helpers';
import type { InputStatus } from './Input';

// Спільне для історій полів на базі Input (password, search, promocode, amount, phone): однакові Controls і ширина, як у Figma.

export type FieldArgs = {
  showLabel: boolean;
  label: string;
  placeholder: string;
  status: InputStatus | 'none';
  showHelpText: boolean;
  helpText: string;
  showMessage: boolean;
  message: string;
  disabled: boolean;
};

export const fieldArgs = (label: string, placeholder: string): FieldArgs => ({
  showLabel: true,
  label,
  placeholder,
  status: 'none',
  showHelpText: false,
  helpText: 'Підказка під полем',
  showMessage: true,
  message: 'Повідомлення до статусу поля',
  disabled: false,
});

export const fieldArgTypes = {
  showLabel: { control: 'boolean', description: 'Figma: 👀 label' },
  label: toggleArg('showLabel', 'Текст підпису'),
  placeholder: { control: 'text', description: 'Текст-підказка в порожньому полі' },
  status: { control: 'inline-radio', options: ['none', 'error', 'warning', 'success'], description: 'Figma: state error / warning / success' },
  showHelpText: { control: 'boolean', description: 'Figma: 👀 help-text (лише без статусу)', ...neutralOnly },
  helpText: { control: 'text', description: 'Текст підказки', ...neutralOnly },
  showMessage: { control: 'boolean', description: 'Figma: 👀 feedback-message (лише зі статусом)', ...withStatusOnly },
  message: { control: 'text', description: 'Текст повідомлення', ...withStatusOnly },
  disabled: { control: 'boolean', description: 'Figma: state=disabled' },
} as const;

/** Пропси Input зі спільних Controls. */
export const fieldProps = ({ showLabel, label, placeholder, status, showHelpText, helpText, showMessage, message, disabled }: FieldArgs) => ({
  label: showLabel ? label : undefined,
  placeholder,
  status: status === 'none' ? undefined : status,
  helpText: showHelpText ? helpText : undefined,
  message: showMessage ? message : undefined,
  disabled,
});

/** Figma: поля завширшки 330px. */
export const fieldWidth: Decorator = (Story) => (
  <div style={{ maxWidth: 'calc(var(--size-40) * 8 + var(--size-10))' }}>
    <Story />
  </div>
);

export const matrixStyle = { display: 'grid', gap: 'var(--size-24)', maxWidth: 'calc(var(--size-40) * 8 + var(--size-10))' } as const;
