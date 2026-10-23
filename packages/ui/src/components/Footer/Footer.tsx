'use client';

import { useId, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { assets } from '../../assets/assets.generated';
import { ChevronBottomIcon, EmailIcon, PhoneIcon } from '../../icons/icons.generated';
import { Button } from '../Button/Button';
import { Select } from '../Select/Select';
import { StoreBadge, type StoreLocale } from '../StoreBadge/StoreBadge';

export interface FooterLink {
  label: string;
  href: string;
  /** Figma: list-cell/footer `👀 icon-left` — іконка 24px (види спорту, соцмережі, партнери). */
  icon?: ReactNode;
}

export interface FooterLinkGroup {
  /** Figma: назва секції — брендова, 16/24 strong. */
  title: string;
  links: FooterLink[];
}

export interface FooterLogo {
  src: string;
  /** Назва для скринрідера: «Visa», «18+». */
  alt: string;
  href?: string;
}

export interface FooterAward {
  src: string;
  /** Підпис під нагородою; він же — назва картинки. */
  label: string;
}

export interface FooterSupport {
  title?: string;
  email?: string;
  /** Телефони — у випадному списку з іконкою телефона; один номер — простим посиланням. */
  phones?: string[];
  phonesLabel?: string;
  appsTitle?: string;
  /** Посилання на застосунки — бейджі App Store і Google Play. */
  appStore?: string;
  googlePlay?: string;
  storeLocale?: StoreLocale;
  partnersTitle?: string;
  partnersEmail?: string;
}

export interface FooterProps extends Omit<HTMLAttributes<HTMLElement>, 'about'> {
  /** Figma: logo — лого GG згори (сторінки казино). */
  showLogo?: boolean;
  logoHref?: string;
  logoLabel?: string;

  /** Figma: sportlist grid — види спорту й кіберспорту (сторінки ставок і головна), кожна група — у дві колонки. */
  sports?: FooterLinkGroup[];

  /** Figma: _footer-text-block — SEO-текст (заголовки й абзаци); згорнутий до кількох рядків із кнопкою «Читати більше». */
  about?: ReactNode;
  moreLabel?: string;
  lessLabel?: string;

  /** Figma: providers logo — логотипи провайдерів (сторінки казино). */
  providers?: FooterLogo[];

  /** Figma: info grid — групи посилань: «Інформація», «Соцмережі», «Партнери». */
  links?: FooterLinkGroup[];
  /** Figma: info grid → Support — пошта, телефони, застосунки, контакт для партнерів. */
  support?: FooterSupport;

  /** Figma: section — нагороди з підписами. */
  awards?: FooterAward[];
  /** Figma: pay logos — платіжні системи. */
  payments?: FooterLogo[];
  /** Figma: info section — юридична інформація, ліцензії, авторські права. */
  legal?: ReactNode;
  /** Figma: pay logos (останній ряд) — регулятори, сертифікати, 18+. */
  certificates?: FooterLogo[];
}

/** Вужче за 768px — мобільний футер (Figma device=mob): одна колонка, відступи 16px. */
const mobile = (rules: ReturnType<typeof css>) => css`
  @container gg-footer (max-width: 47.99em) {
    ${rules}
  }
`;

/** Figma: footer — фон bg/surface/sunken-2, відступи 80px (mob — 16px). */
const Root = styled.footer`
  container: gg-footer / inline-size;
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Inner = styled.div`
  padding: 0 calc(${({ theme }) => theme.size['40']} * 2);

  ${mobile(css`
    padding: 0 ${({ theme }) => theme.size['16']};
  `)}
`;

/** Figma: кожен блок — відступи 32px згори й знизу, лінія 1px border/usual/w-sunken знизу (крім останнього). */
const Block = styled.section`
  padding: ${({ theme }) => theme.size['32']} 0;

  & + & {
    border-top: 1px solid ${({ theme }) => theme.border.usual['w-sunken']};
  }
`;

/** Блочний flex: інакше рядок тексту навколо inline-лого додає висоти блоку (Figma: 32 + 2 × 32 = 96). */
const LogoLink = styled.a`
  display: flex;
  width: fit-content;

  img {
    display: block;
    width: calc(${({ theme }) => theme.size['40']} * 2 + ${({ theme }) => theme.size['2']});
    height: ${({ theme }) => theme.size['32']};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

/** Figma: назва секції — 16/24 strong, content/usual/brand; до посилань — 24px. */
const GroupTitle = styled.h2`
  margin: 0 0 ${({ theme }) => theme.size['24']};
  color: ${({ theme }) => theme.content.usual.brand};
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
`;

/** Figma: sportlist grid — дві групи поруч; info grid — 4 колонки через 4px. На mobile — одна колонка. */
const Grid = styled.div<{ $columns: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $columns }) => $columns}, minmax(0, 1fr));
  gap: ${({ theme }) => theme.size['32']} ${({ theme }) => theme.size['4']};

  ${mobile(css`
    grid-template-columns: minmax(0, 1fr);
  `)}
`;

/** Посилання групи; у видів спорту — у дві колонки (Figma: table 2×). */
const Links = styled.ul<{ $columns: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $columns }) => $columns}, minmax(0, 1fr));
  margin: 0;
  padding: 0;
  list-style: none;

  ${mobile(css`
    grid-template-columns: minmax(0, 1fr);
  `)}
`;

/** Figma: list-cell/footer — 32px, відступи 4px згори й знизу, іконка 24 і M-14 через 8px; hover — bg/action/raised-3. */
const LinkRow = styled.a`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  min-height: ${({ theme }) => theme.size['32']};
  padding: ${({ theme }) => theme.size['4']} 0;
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  text-decoration: none;
  overflow-wrap: anywhere;

  &:hover {
    background: ${({ theme }) => theme.bg.action['raised-3']};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }

  [data-icon] {
    display: inline-flex;
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
    color: ${({ theme }) => theme.content.usual.regular};
  }

  [data-icon] > svg {
    width: 100%;
    height: 100%;
  }
`;

/** Figma: Support — підсекції «Підтримка», «Завантажити застосунок», «Для партнерів» через 32px. Стоїть у 3-й чи 4-й колонці. */
const Support = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['32']};
  grid-column-start: var(--support-column);

  ${mobile(css`
    grid-column-start: auto;
  `)}
`;

const SupportBody = styled.div`
  display: flex;
  flex-direction: column;
`;

/** Figma: app buttons — бейджі через 12px. */
const Apps = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.size['12']};
`;

/**
 * Figma: _footer-text-block — сірий текст M-14, підзаголовки L-16; згорнутий блок обрізається з плавним згасанням.
 * Посилання в тексті — брендові з підкресленням.
 */
const About = styled.div<{ $open: boolean }>`
  position: relative;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['m-14-base']};

  ${({ $open, theme }) =>
    !$open &&
    css`
      max-height: calc(${theme.size['40']} * 7);
      overflow: hidden;
      mask-image: linear-gradient(to bottom, black 70%, transparent);
    `}

  h2,
  h3 {
    margin: ${({ theme }) => theme.size['24']} 0 ${({ theme }) => theme.size['16']};
    font: ${({ theme }) => theme.typography.text['l-16-base']};
  }

  h2:first-child {
    margin: 0;
    padding: ${({ theme }) => theme.size['8']} 0;
    color: ${({ theme }) => theme.content.usual.brand};
    font: ${({ theme }) => theme.typography.text['m-14-strong']};
  }

  p,
  ul {
    margin: 0 0 ${({ theme }) => theme.size['16']};
  }

  ul {
    padding-left: ${({ theme }) => theme.size['16']};
  }

  a {
    color: ${({ theme }) => theme.content.usual.brand};
  }
`;

const AboutToggle = styled.div`
  display: flex;
  justify-content: center;
  margin-top: ${({ theme }) => theme.size['24']};
`;

/** Figma: providers logo, pay logos — ряд логотипів, переноситься на mobile. */
const Logos = styled.ul<{ $gap: 16 | 32; $height: '40' | 'provider' }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme, $gap }) => theme.size[String($gap) as '16' | '32']};
  margin: 0;
  padding: 0;
  list-style: none;

  img {
    display: block;
    width: auto;
    height: ${({ theme, $height }) => ($height === '40' ? theme.size['40'] : `calc(${theme.size['40']} + ${theme.size['2']} + 1px)`)};
  }

  a {
    display: block;
  }

  a:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

/** Figma: section (нагороди) — картинка 116×44 на bg/surface/sunken-1 і підпис caption 10 великими літерами; на mobile — картинка ліворуч, підпис праворуч. */
const Awards = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.size['32']};
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: ${({ theme }) => theme.size['4']};
    width: calc(${({ theme }) => theme.size['40']} * 3 - ${({ theme }) => theme.size['4']});
  }

  img {
    display: block;
    width: 100%;
    height: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['4']});
    object-fit: contain;
    background: ${({ theme }) => theme.bg.surface['sunken-1']};
  }

  span {
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.caption['10-base']};
    text-align: center;
    text-transform: uppercase;
  }

  ${mobile(css`
    flex-direction: column;
    gap: ${({ theme }) => theme.size['16']};

    li {
      flex-direction: row;
      gap: ${({ theme }) => theme.size['16']};
      width: 100%;
    }

    img {
      flex-shrink: 0;
      width: calc(${({ theme }) => theme.size['40']} * 3 - ${({ theme }) => theme.size['4']});
    }

    span {
      text-align: left;
    }
  `)}
`;

/** Figma: info section — caption 10, content/usual/regular. */
const Legal = styled.div`
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.caption['10-base']};

  p {
    margin: 0;
  }
`;

function LinkList({ links, columns }: { links: FooterLink[]; columns: number }) {
  return (
    <Links $columns={columns}>
      {links.map((link) => (
        <li key={link.href + link.label}>
          <LinkRow href={link.href}>
            {link.icon && (
              <span data-icon aria-hidden>
                {link.icon}
              </span>
            )}
            {link.label}
          </LinkRow>
        </li>
      ))}
    </Links>
  );
}

function LogoList({ logos, gap, height, label }: { logos: FooterLogo[]; gap: 16 | 32; height: '40' | 'provider'; label: string }) {
  return (
    <Logos $gap={gap} $height={height} aria-label={label}>
      {logos.map((logo) => (
        <li key={logo.src}>
          {logo.href ? (
            <a href={logo.href}>
              <img src={logo.src} alt={logo.alt} />
            </a>
          ) : (
            <img src={logo.src} alt={logo.alt} />
          )}
        </li>
      ))}
    </Logos>
  );
}

/**
 * Футер сайту. Figma: «🧩 Components» → footer (19876:10501), посилання — list-cell/footer (19360:3591).
 * Блоки з'являються, коли для них є дані: казино — лого, SEO-текст і провайдери; ставки й головна — види спорту.
 * Сам підлаштовується під свою ширину: вужче за 768px — одна колонка (device=mob).
 */
export function Footer({
  showLogo = false,
  logoHref = '/',
  logoLabel = 'GGBET — на головну',
  sports,
  about,
  moreLabel = 'Читати більше',
  lessLabel = 'Згорнути',
  providers,
  links,
  support,
  awards,
  payments,
  legal,
  certificates,
  ...rest
}: FooterProps) {
  const [open, setOpen] = useState(false);
  const aboutId = useId();
  const groups = links ?? [];
  // Figma: підтримка — одразу після груп посилань, але не раніше 3-ї колонки (у казино — 3-тя, у ставках — 4-та).
  const supportStyle = { '--support-column': Math.min(Math.max(groups.length + 1, 3), 4) } as CSSProperties;

  return (
    <Root {...rest}>
      <Inner>
        {showLogo && (
          <Block>
            <LogoLink href={logoHref} aria-label={logoLabel}>
              <img src={assets['logo/gg']} alt="" />
            </LogoLink>
          </Block>
        )}
        {sports && sports.length > 0 && (
          <Block>
            <Grid $columns={2}>
              {sports.map((group) => (
                <nav key={group.title} aria-label={group.title}>
                  <GroupTitle>{group.title}</GroupTitle>
                  <LinkList links={group.links} columns={2} />
                </nav>
              ))}
            </Grid>
          </Block>
        )}
        {about && (
          <Block>
            <About id={aboutId} $open={open}>
              {about}
            </About>
            <AboutToggle>
              <Button variant="tertiary" trailingIcon={<ChevronBottomIcon style={open ? { transform: 'rotate(180deg)' } : undefined} />} aria-expanded={open} aria-controls={aboutId} onClick={() => setOpen(!open)}>
                {open ? lessLabel : moreLabel}
              </Button>
            </AboutToggle>
          </Block>
        )}
        {providers && providers.length > 0 && (
          <Block>
            <LogoList logos={providers} gap={16} height="provider" label="Провайдери" />
          </Block>
        )}
        {(groups.length > 0 || support) && (
          <Block>
            <Grid $columns={4}>
              {groups.map((group) => (
                <nav key={group.title} aria-label={group.title}>
                  <GroupTitle>{group.title}</GroupTitle>
                  <LinkList links={group.links} columns={1} />
                </nav>
              ))}
              {support && (
                <Support style={supportStyle}>
                  {(support.email || support.phones?.length) && (
                    <div>
                      <GroupTitle>{support.title ?? 'Підтримка'}</GroupTitle>
                      <SupportBody>
                        {support.email && <LinkList links={[{ label: support.email, href: `mailto:${support.email}`, icon: <EmailIcon /> }]} columns={1} />}
                        {support.phones &&
                          (support.phones.length > 1 ? (
                            <Select
                              aria-label={support.phonesLabel ?? 'Телефон підтримки'}
                              leadingIcon={<PhoneIcon />}
                              options={support.phones.map((phone) => ({ value: phone, label: phone }))}
                              defaultValue={support.phones[0]}
                            />
                          ) : (
                            <LinkList links={[{ label: support.phones[0]!, href: `tel:${support.phones[0]!.replace(/[^+\d]/g, '')}`, icon: <PhoneIcon /> }]} columns={1} />
                          ))}
                      </SupportBody>
                    </div>
                  )}
                  {(support.appStore || support.googlePlay) && (
                    <div>
                      <GroupTitle>{support.appsTitle ?? 'Завантажити застосунок:'}</GroupTitle>
                      <Apps>
                        {support.appStore && <StoreBadge market="ios" href={support.appStore} locale={support.storeLocale} />}
                        {support.googlePlay && <StoreBadge market="android" href={support.googlePlay} locale={support.storeLocale} />}
                      </Apps>
                    </div>
                  )}
                  {support.partnersEmail && (
                    <div>
                      <GroupTitle>{support.partnersTitle ?? 'Для партнерів і медіа'}</GroupTitle>
                      <LinkList links={[{ label: support.partnersEmail, href: `mailto:${support.partnersEmail}`, icon: <EmailIcon /> }]} columns={1} />
                    </div>
                  )}
                </Support>
              )}
            </Grid>
          </Block>
        )}
        {awards && awards.length > 0 && (
          <Block>
            <Awards aria-label="Нагороди">
              {awards.map((award) => (
                <li key={award.src}>
                  <img src={award.src} alt="" />
                  <span>{award.label}</span>
                </li>
              ))}
            </Awards>
          </Block>
        )}
        {payments && payments.length > 0 && (
          <Block>
            <LogoList logos={payments} gap={32} height="40" label="Способи оплати" />
          </Block>
        )}
        {legal && (
          <Block>
            <Legal>{legal}</Legal>
          </Block>
        )}
        {certificates && certificates.length > 0 && (
          <Block>
            <LogoList logos={certificates} gap={16} height="40" label="Ліцензії й сертифікати" />
          </Block>
        )}
      </Inner>
    </Root>
  );
}
