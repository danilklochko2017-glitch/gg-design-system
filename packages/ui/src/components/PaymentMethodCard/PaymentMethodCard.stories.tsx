import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { paymentLogos, paymentNames, type PaymentLogo } from '../../storybook/mock/payments';
import { PaymentMethodCard, type PaymentMethodStatus } from './PaymentMethodCard';

const statuses: PaymentMethodStatus[] = ['verify', 'verifying', 'try-again', 'rejected', 'approved'];
const methods = Object.keys(paymentLogos) as PaymentLogo[];

type Args = {
  method: PaymentLogo;
  number: string;
  status: PaymentMethodStatus;
  showLabel: boolean;
  label: string;
  showDescription: boolean;
  description: string;
  kebab: boolean;
};

const description = 'Ви використали цю картку для депозиту 500 ₴ 12.07.2026 о 14:00.';

// Ширина картки в сітці Figma — 285.
const Frame = ({ children }: { children: ReactNode }) => <div style={{ width: 285 }}>{children}</div>;

const meta = {
  title: 'Molecules/Payment method card',
  args: {
    method: 'visa',
    number: '1234 **** **** 5678',
    status: 'verify',
    showLabel: true,
    label: 'Основна картка',
    showDescription: false,
    description,
    kebab: true,
  },
  argTypes: {
    method: { control: 'select', options: methods, description: 'Figma: payment-methods → methods. У коді — logo і methodName' },
    number: { control: 'text', description: 'Замаскований номер картки чи рахунку' },
    status: { control: 'select', options: statuses, description: 'Figma: states (verify-card / verifyng / try-again / rejected / approved)' },
    showLabel: { name: '👀 placeholder-text', control: 'boolean', description: 'Figma: 👀 placeholder-text' },
    label: { control: 'text', if: { arg: 'showLabel' }, description: 'Підпис праворуч від логотипа' },
    showDescription: { name: '👀 description-text', control: 'boolean', description: 'Figma: 👀 description-text' },
    description: { control: 'text', if: { arg: 'showDescription' }, description: 'Коли й на яку суму використано метод' },
    kebab: { control: 'boolean', description: 'Figma: kebab — меню ⋯. У коді з’являється з onMenuClick' },
  },
  parameters: {
    docs: { description: { component: 'Figma: «Верифікація» → Components iter.2 → cards (11037:47107). Поки не в «🧩 Components».' } },
  },
  render: ({ method, number, status, showLabel, label, showDescription, description: text, kebab }) => (
    <Frame>
      <PaymentMethodCard
        logo={<img src={paymentLogos[method]} alt="" />}
        methodName={paymentNames[method]}
        number={number}
        status={status}
        label={showLabel ? label : undefined}
        description={showDescription ? text : undefined}
        onVerify={() => {}}
        onMenuClick={kebab ? () => {} : undefined}
      />
    </Frame>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Сітка методів як на сторінці «Платіжні методи»: картки тягнуться за шириною колонки. */
export const Grid: Story = {
  parameters: matrixParameters,
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 'var(--size-24)', maxWidth: 888 }}>
      {methods.map((method, i) => (
        <PaymentMethodCard
          key={method}
          logo={<img src={paymentLogos[method]} alt="" />}
          methodName={paymentNames[method]}
          number={method === 'iban' ? 'UA21 3348 **** **** 0112 0716 164' : '**** **** **** 5678'}
          status={i % 2 ? 'approved' : 'verify'}
          description={method === 'applePay' || method === 'googlePay' ? description : undefined}
          onVerify={() => {}}
          onMenuClick={() => {}}
        />
      ))}
    </div>
  ),
};

/** Усі стани з Figma: states × опис. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {[false, true].map((withDescription) => (
        <MatrixRow key={String(withDescription)} label={`description-text ${withDescription ? 'on' : 'off'}`}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--size-24)' }}>
            {statuses.map((status) => (
              <Frame key={status}>
                <PaymentMethodCard
                  logo={<img src={paymentLogos.visa} alt="" />}
                  methodName="Visa"
                  number="1234 **** **** 5678"
                  status={status}
                  label="Основна картка"
                  description={withDescription ? description : undefined}
                  onVerify={() => {}}
                  onMenuClick={() => {}}
                />
              </Frame>
            ))}
          </div>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
