import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType, ReactNode } from 'react';
import * as Icons from '../../icons/icons.generated';
import { IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { footerAwards, footerCertificates, footerPayments, footerProviders } from '../../storybook/mock/footer';
import { Footer, type FooterLinkGroup, type FooterProps } from './Footer';

const link = (label: string, icon?: ReactNode) => ({ label, href: `#${encodeURIComponent(label)}`, icon });

const sports: FooterLinkGroup[] = [
  {
    title: 'Кіберспорт',
    links: [
      link('Dota 2', <Icons.Dota2Icon />),
      link('StarCraft 2', <Icons.Starcraft2Icon />),
      link('CS 2', <Icons.CsIcon />),
      link('League of Legends', <Icons.LeagueOfLegendsIcon />),
      link('Smite', <Icons.SmiteIcon />),
      link('Battlegrounds', <Icons.BattlegroundsIcon />),
      link('Hearthstone', <Icons.HearthstoneIcon />),
      link('Call of Duty', <Icons.CallOfDutyIcon />),
      link('Heroes of the Storm', <Icons.HeroesOfTheStormIcon />),
      link('FIFA', <Icons.FifaIcon />),
      link('Halo', <Icons.HaloIcon />),
      link('Overwatch', <Icons.OverwatchIcon />),
      link('Vainglory', <Icons.VaingloryIcon />),
      link('World of Tanks', <Icons.WotIcon />),
    ],
  },
  {
    title: 'Спорт',
    links: [
      link('Футбол', <Icons.BettingESportFootballIcon />),
      link('Волейбол', <Icons.BettingESportVolleyballIcon />),
      link('Баскетбол', <Icons.BettingESportBasketballIcon />),
      link('Теніс', <Icons.BettingESportTennisIcon />),
      link('Бокс', <Icons.BettingESportBoxingIcon />),
      link('Бейсбол', <Icons.BettingESportBaseballIcon />),
      link('Хокей', <Icons.BettingESportIceHockeyIcon />),
      link('MMA', <Icons.UfcIcon />),
      link('Крикет', <Icons.BettingESportCricketIcon />),
      link('Мотоспорт', <Icons.RacingIcon />),
    ],
  },
];

const information: FooterLinkGroup = {
  title: 'Інформація',
  links: ['Про нас', 'Правила азартних ігор', 'Загальні умови', 'Публічна оферта', 'Політика конфіденційності', 'Відповідальна гра', 'Умови бонусів'].map((label) => link(label)),
};
const social: FooterLinkGroup = { title: 'Соцмережі', links: [link('X (Twitter)', <IconTemplate />), link('Instagram', <IconTemplate />)] };
const partners: FooterLinkGroup = {
  title: 'Партнери',
  links: ['NAVI', 'Maincast', 'ФК «Динамо» Київ', 'ФК «Полісся» Житомир', 'Федерація баскетболу України'].map((label) => link(label, <IconTemplate />)),
};

const support: FooterProps['support'] = {
  email: 'support@ggbet.ua',
  phones: ['+380 (44) 432-23-24', '+380 (67) 432-23-25'],
  appStore: '#app-store',
  googlePlay: '#google-play',
  storeLocale: 'uk',
  partnersEmail: 'pr@ggbet.ua',
};

const about = (
  <>
    <h2>Онлайн-казино GGBET</h2>
    <p>
      GGBET — ліцензована платформа, де ставки на спорт, кіберспорт і онлайн-казино зібрані в одному сервісі. Можна обирати події в прематчі й лайві, грати в слоти, настільні та карткові ігри з комп’ютера,
      смартфона чи планшета.
    </p>
    <h3>Надійність і безпека GGBET Україна</h3>
    <p>GGBET працює як ліцензований оператор в Україні й виконує чинні вимоги до організації азартних ігор. На платформі діють базові правила безпеки й ідентифікації:</p>
    <ul>
      <li>повний доступ до сайту — лише з 21 року;</li>
      <li>кілька акаунтів на одну людину заборонено;</li>
      <li>для фінансових операцій — лише власні картки;</li>
      <li>вік і особу підтверджують верифікацією.</li>
    </ul>
    <h3>Ставки на спорт і кіберспорт</h3>
    <p>
      У GGBET доступні <a href="#esports">кіберспорт</a> і <a href="#sports">ставки на спорт</a> у прематчі й лайві: футбол, теніс, баскетбол, хокей, волейбол, бокс, MMA та інші дисципліни.
    </p>
  </>
);

const legal = (
  <>
    <p>
      ТОВ «ГГБЕТ», адреса: вул. Євгена Сверстюка, 17, офіс 601, 02002, Київ. Ліцензії КРАІЛ на організацію букмекерської діяльності та казино в мережі Інтернет від 08.08.2023, строк дії — 5 років.
    </p>
    <p>Середній відсоток виграшу (теоретичне повернення гравцю) в іграх онлайн-казино — 95–98%, якщо інше не зазначено в правилах гри.</p>
    <p>© 2023–2026 ТОВ «ГГБЕТ». Усі права захищено.</p>
  </>
);

const common = {
  links: [information],
  support,
  awards: footerAwards,
  payments: footerPayments.map((src, i) => ({ src, alt: ['Visa', 'Mastercard', 'Apple Pay', 'Google Pay'][i]! })),
  legal,
  certificates: footerCertificates.map((src, i) => ({ src, alt: ['Cogra', 'MD5', 'GameCheck', 'GCB', '18+'][i]! })),
};

/** Figma: type — набір блоків сторінки: казино (лого, SEO-текст, провайдери) або ставки й головна (види спорту, соцмережі, партнери). */
const presets: Record<'casino' | 'betting', FooterProps> = {
  casino: { ...common, showLogo: true, about, providers: footerProviders.map((src, i) => ({ src, alt: `Провайдер ${i + 1}` })) },
  betting: { ...common, sports, links: [information, social, partners] },
};

const WIDTHS = { desk: 'calc(var(--size-40) * 36)', mob: 'calc(var(--size-40) * 9)' } as const;

type Args = { type: keyof typeof presets; device: keyof typeof WIDTHS };

const meta = {
  title: 'Organisms/Navigation/Footer',
  component: Footer as unknown as ComponentType<Args>,
  args: { type: 'casino', device: 'desk' },
  argTypes: {
    type: { control: 'inline-radio', options: ['casino', 'betting'], description: 'Figma: type — casino / live casino (лого, текст, провайдери) або betting / main (види спорту)' },
    device: { control: 'inline-radio', options: ['desk', 'mob'], description: 'Figma: device — ширина рамки 1440 / 360; футер сам перебудовується за своєю шириною' },
  },
  render: ({ type, device }) => (
    <div style={{ width: WIDTHS[device], maxWidth: '100%' }}>
      <Footer {...presets[type]} />
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Figma: footer (19876:10501), посилання — list-cell/footer (19360:3591). Блоки з’являються, коли для них є дані; вужче за 768px — одна колонка. Логотипи в історіях — моки з Figma (pnpm mock:footer), у продукті приходять з CMS.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгі назви посилань переносяться, сітка не роз’їжджається. */
export const LongLabel: Story = {
  parameters: { controls: { disable: true } },
  name: 'Long label',
  render: () => (
    <div style={{ width: WIDTHS.desk, maxWidth: '100%' }}>
      <Footer
        links={[
          { title: 'Інформація для гравців і партнерів', links: [link('Правила прийому ставок на спортивні та кіберспортивні події'), link('Відповідальна гра')] },
        ]}
        support={{ email: 'support-team-ukraine@ggbet.ua', phones: ['+380 (44) 432-23-24'] }}
      />
    </div>
  ),
};

/** Figma: type casino / betting × device desk / mob. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(['casino', 'betting'] as const).flatMap((type) =>
        (['desk', 'mob'] as const).map((device) => (
          <MatrixRow key={`${type}-${device}`} label={`${type} · ${device}`}>
            <div style={{ width: WIDTHS[device] }}>
              <Footer {...presets[type]} />
            </div>
          </MatrixRow>
        )),
      )}
    </Matrix>
  ),
};
