import { CardVerifDefaultIcon } from '../../icons/icons.generated';
import { appleLogo } from '../../storybook/mock/payments';
import type { DocumentUploadGuide, DocumentUploadProps, DocumentUploadTab } from './DocumentUpload';

// Тексти з Figma «Верифікація» (verif-type) українською — для історій.

export const methodGuide: DocumentUploadGuide = {
  text: (
    <p>
      Нам потрібно підтвердити, що депозит зробили саме ви. Для цього надайте банківську виписку з рахунку, з якого був платіж. Переконайтеся, що в
      документі видно цю транзакцію (з тими самими датою й сумою, що в деталях платежу).
    </p>
  ),
};

export const cardGuides: DocumentUploadTab[] = [
  {
    value: 'deposit',
    label: 'Для депозиту',
    text: (
      <p>
        Нам потрібно підтвердити, що депозит зробили саме ви. Для цього надайте банківську виписку з рахунку, з якого був платіж. Переконайтеся, що в
        документі є:
      </p>
    ),
    details: (
      <ul>
        <li>ваше повне ім'я;</li>
        <li>платіжні реквізити (номер картки чи IBAN);</li>
        <li>назва банку;</li>
        <li>печатка й підпис банку;</li>
        <li>код виписки чи квитанції;</li>
        <li>транзакція депозиту (з тими самими датою й сумою, що на цій картці).</li>
      </ul>
    ),
  },
  {
    value: 'withdraw',
    label: 'Для виведення',
    text: (
      <p>
        Нам потрібно підтвердити, що рахунок належить вам. Надайте банківську виписку з рахунку, на який ви виводите кошти. Підійде виписка з
        повсякденними витратами чи навіть без транзакцій — головне, щоб вона підтверджувала, що рахунок ваш.
      </p>
    ),
    details: (
      <>
        <p>Переконайтеся, що в документі є:</p>
        <ul>
          <li>ваше повне ім'я;</li>
          <li>платіжні реквізити (номер картки);</li>
          <li>назва банку;</li>
          <li>печатка й підпис банку;</li>
          <li>код виписки чи квитанції.</li>
        </ul>
      </>
    ),
  },
];

export const subtitle = 'Депозит 500 ₴ з цього рахунку — 12.07.2026 о 14:00.';

export const applePayBadge = { icon: <img src={appleLogo} alt="" />, label: 'Apple Pay' };
export const cardBadge = { icon: <CardVerifDefaultIcon />, label: '**** **** **** 5678' };

export const guideVariants: Record<'method' | 'card-iban-deposit' | 'card-iban-withdraw', Omit<DocumentUploadProps, 'upload'>> = {
  method: { title: 'Завантажте банківську виписку', badge: applePayBadge, subtitle, guide: methodGuide },
  'card-iban-deposit': { title: 'Завантажте банківську виписку', badge: cardBadge, subtitle, guides: cardGuides, defaultGuide: 'deposit' },
  'card-iban-withdraw': { title: 'Завантажте банківську виписку', badge: cardBadge, guides: cardGuides, defaultGuide: 'withdraw' },
};
