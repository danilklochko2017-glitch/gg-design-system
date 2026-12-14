'use client';

import { Checkbox, Loader } from '@gg/ui';
import { useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { SignUpScreen, type SignUpActionsApi } from '../auth/Registration';
import { AuthPage, H1, Muted, Stack, WideButton } from '../auth/parts';
import { useFlow, type FlowStep } from '../flow';

// GGPROD-14899: варіанти CTA для верифікації через Дію у формі реєстрації (GGBET.UA, веб). Макета немає — форма з флоу «Реєстрація»
// (SignUpScreen lang="uk"), замість однієї «Sign up» — дії варіанта. Сценарій (GGPROD-14835): гравець заповнює форму, тисне кнопку —
// акаунт створюємо ми, а далі автоматично відкривається Дія для підтвердження особи. Формулювання не має звучати як «реєстрація через Дію».
// Тексти UI — українською: їх погоджують з командою Дії.

const FORM = 'Форма реєстрації · варіанти CTA';
const AFTER = 'Після створення акаунта';

/**
 * Логотип Дії (знак від дизайнера, /core/diia/logo.svg). У кнопці — на весь слот іконки (24),
 * тож від лого до тексту — проміжок кнопки за дизайн-системою (12); у підписі чекбокса — 20, під рядок тексту.
 */
const DiiaLogo = styled.img<{ $size: '20' | '24' }>`
  width: ${({ theme, $size }) => theme.size[$size]};
  height: ${({ theme, $size }) => theme.size[$size]};
`;
const logo = <DiiaLogo src="/core/diia/logo.svg" alt="" $size="24" />;
// У підписі чекбокса лого замінює слово «Дія» — тому з alt, щоб підпис читався повністю.
const inlineLogo = <DiiaLogo src="/core/diia/logo.svg" alt="Дія" $size="20" />;

/** Допоміжний текст під кнопкою Дії — сірий S-12, по центру кнопки. */
const Hint = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  text-align: center;
`;

/** «або» між звичайною реєстрацією й реєстрацією з переходом у Дію. */
const Or = styled(Hint)``;

interface Variant {
  id: string;
  label: string;
  /** Текст кнопки Дії. */
  cta: string;
  hint?: string;
  /** Кнопка без логотипа Дії — для порівняння (варіант 2, як у задачі). */
  noLogo?: boolean;
  note: string;
}

// Кнопка Дії — з логотипом Дії (рішення дизайнера), крім варіанта 2 для порівняння.
const VARIANTS: Variant[] = [
  {
    id: 'variant-1',
    label: 'Варіант 1 · продовжити реєстрацію',
    cta: 'Продовжити реєстрацію',
    hint: 'Створимо акаунт і відкриємо Дію для підтвердження особи.',
    note: 'Із задачі. Мінус: поруч із «Зареєструватися» друга кнопка «Продовжити реєстрацію» — незрозуміло, чим вони різняться; перехід у Дію пояснюють лише логотип і підпис.',
  },
  {
    id: 'variant-2',
    label: 'Варіант 2 · без логотипа',
    cta: 'Продовжити реєстрацію з Дією',
    hint: 'Після створення акаунта ви перейдете до підтвердження особи.',
    noLogo: true,
    note: 'Із задачі, єдиний без логотипа Дії — для порівняння. Мінус: «реєстрація з Дією» близько до «реєстрації через Дію», яку команда Дії не погоджує.',
  },
  {
    id: 'variant-3',
    label: 'Варіант 3 · максимально прозорий',
    cta: 'Зареєструватися та підтвердити особу',
    hint: 'Після створення акаунта автоматично відкриється Дія.',
    note: 'Із задачі, скорочено: «через Дію» прибрано — Дію позначає логотип, а повний текст не вміщувався на mobile. Підпис можна прибрати.',
  },
  {
    id: 'variant-4',
    label: 'Варіант 4 · створити акаунт і перейти в Дію',
    cta: 'Створити акаунт і перейти в Дію',
    hint: 'Підтвердження особи в Дії займе 1–2 хвилини.',
    note: 'Рекомендований. Порядок дій у самій кнопці: спершу акаунт у GG.BET, потім Дія — не звучить як реєстрація через Дію. Вміщується на mobile. Підпис знімає страх довгої верифікації (час — уточнити в команди Дії).',
  },
  {
    id: 'variant-6',
    label: 'Варіант 6 · перейти до верифікації',
    cta: 'Зареєструватися та перейти до верифікації',
    hint: 'Після створення акаунта автоматично відкриється Дія для підтвердження особи.',
    note: 'Від дизайнера. Слово «верифікація» називає наступний крок, Дію — логотип і підпис. Мінус: кнопка бібліотеки в один рядок — на mobile 360 текст (357) ширший за форму (328) і розпирає екран; вміщується від ~390.',
  },
];

/**
 * Дії варіантів 1–4 і 6: «Зареєструватися» — головна (primary), як у флоу «Реєстрація»; кнопка Дії — альтернатива (secondary) з підписом.
 * Обидві доступні, коли форма заповнена за правилами. Звичайна реєстрація — поза задачею, тут нікуди не веде.
 */
function TwoButtons({ api, variant }: { api: SignUpActionsApi; variant: Variant }) {
  const { go } = useFlow();
  return (
    <Stack $gap="12">
      <WideButton variant="primary" size="xl" disabled={!api.ready}>
        Зареєструватися
      </WideButton>
      <Or>або</Or>
      <WideButton variant="secondary" size="xl" leadingIcon={variant.noLogo ? undefined : logo} disabled={!api.ready} onClick={() => api.submit(() => go('diia'))}>
        {variant.cta}
      </WideButton>
      {variant.hint && <Hint>{variant.hint}</Hint>}
    </Stack>
  );
}

/** Підпис чекбокса: логотип Дії після тексту замість слова «Дія». */
const WithLogo = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
`;

/** Варіант 5: одна кнопка «Зареєструватися» і чекбокс переходу в Дію над нею — увімкнений чекбокс веде в Дію після створення акаунта. */
function WithCheckbox({ api }: { api: SignUpActionsApi }) {
  const { go } = useFlow();
  const [diia, setDiia] = useState(true);
  return (
    <Stack $gap="16">
      <Checkbox
        label={
          <WithLogo>
            Одразу підтвердити особу через
            {inlineLogo}
          </WithLogo>
        }
        description="Після створення акаунта відкриється Дія — це займе 1–2 хвилини."
        checked={diia}
        onChange={(e) => setDiia(e.target.checked)}
      />
      <WideButton variant="primary" size="xl" disabled={!api.ready} onClick={() => diia && api.submit(() => go('diia'))}>
        Зареєструватися
      </WideButton>
    </Stack>
  );
}

const Form = ({ actions }: { actions: (api: SignUpActionsApi) => ReactNode }) => <SignUpScreen lang="uk" actions={actions} />;

const variantSteps: FlowStep[] = VARIANTS.map((v) => ({
  id: v.id,
  section: FORM,
  label: v.label,
  note: `«${v.cta}»${v.hint ? ` + «${v.hint}»` : ''}. ${v.note}`,
  Component: () => <Form actions={(api) => <TwoButtons api={api} variant={v} />} />,
}));

const Center = styled.div`
  display: flex;
  justify-content: center;
  color: ${({ theme }) => theme.content.usual.brand};
`;

/** Крок: акаунт створено, відкриваємо Дію. Desktop — QR інтеграції, mobile — deeplink у застосунок (уточнити з технічною командою). */
function DiiaStep() {
  const { go } = useFlow();
  return (
    <AuthPage lang="uk" art={null} onClose={() => go('variant-4')}>
      <Stack $gap="32">
        <Stack $gap="16">
          <H1>Акаунт створено</H1>
          <Muted>Відкриваємо Дію для підтвердження особи. Після підтвердження ви повернетеся на GG.BET.</Muted>
        </Stack>
        <Center>
          <Loader size="40" label="Відкриваємо Дію" />
        </Center>
        <Stack $gap="16">
          <WideButton variant="secondary" size="xl" leadingIcon={logo}>
            Відкрити Дію
          </WideButton>
          <WideButton variant="tertiary" size="xl" onClick={() => go('variant-4')}>
            Підтвердити пізніше
          </WideButton>
        </Stack>
      </Stack>
    </AuthPage>
  );
}

// Порядок кроків: варіанти 1–4, чекбокс (5), далі варіант 6 і перехід у Дію.
export const steps: FlowStep[] = [
  ...variantSteps.slice(0, 4),
  {
    id: 'variant-5',
    section: FORM,
    label: 'Варіант 5 · чекбокс',
    note: 'Одна кнопка «Зареєструватися», над нею чекбокс «Одразу підтвердити особу через [лого Дії]» (увімкнений) з підписом; слово «Дія» замінює логотип. Найчесніше: реєструє GG.BET, Дія — наступний крок за згодою. Мінус: менш помітно для маркетингу, ніж окрема кнопка. Вимкнений чекбокс — звичайна реєстрація (поза задачею).',
    Component: () => <Form actions={(api) => <WithCheckbox api={api} />} />,
  },
  ...variantSteps.slice(4),
  {
    id: 'diia',
    section: AFTER,
    label: 'Перехід у Дію',
    note: 'Після кнопки Дії: акаунт створено, відкриваємо Дію. Desktop — QR інтеграції Дія.Шерінг, mobile — deeplink у застосунок (статичний Дія.QR на сайтах заборонений). «Відкрити Дію» — якщо не відкрилась сама; «Підтвердити пізніше» — далі за звичайним шляхом. Повернення з Дії й «Документи на перевірці» — наступним кроком, коли погодимо CTA.',
    Component: DiiaStep,
  },
];
