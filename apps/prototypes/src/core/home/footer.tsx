'use client';

import { Icons, type FooterLinkGroup, type FooterProps } from '@gg/ui';
import type { ReactNode } from 'react';

// Підвал головної — бібліотечний Footer у наборі type=betting / main (як історія Organisms/Navigation/Footer):
// види спорту, інформація, соцмережі, партнери, підтримка, нагороди, оплата, юридичне, сертифікати. Тексти — англійською.

const asset = (name: string) => `/core/home/footer/${name}`;
const link = (label: string, icon?: ReactNode) => ({ label, href: `#${encodeURIComponent(label)}`, icon });

const sports: FooterLinkGroup[] = [
  {
    title: 'Esports',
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
    title: 'Sports',
    links: [
      link('Football', <Icons.BettingESportFootballIcon />),
      link('Volleyball', <Icons.BettingESportVolleyballIcon />),
      link('Basketball', <Icons.BettingESportBasketballIcon />),
      link('Tennis', <Icons.BettingESportTennisIcon />),
      link('Boxing', <Icons.BettingESportBoxingIcon />),
      link('Baseball', <Icons.BettingESportBaseballIcon />),
      link('Ice hockey', <Icons.BettingESportIceHockeyIcon />),
      link('MMA', <Icons.UfcIcon />),
      link('Cricket', <Icons.BettingESportCricketIcon />),
      link('Motorsport', <Icons.RacingIcon />),
    ],
  },
];

const information: FooterLinkGroup = {
  title: 'Information',
  links: ['About us', 'Gambling rules', 'General terms', 'Public offer', 'Privacy policy', 'Responsible gaming', 'Bonus terms'].map((label) => link(label)),
};
const social: FooterLinkGroup = { title: 'Social media', links: [link('X (Twitter)', <img src="/core/social/x.svg" alt="" />), link('Instagram')] };
const partners: FooterLinkGroup = {
  title: 'Partners',
  links: ['NAVI', 'Maincast', 'FC Dynamo Kyiv', 'FC Polissya Zhytomyr', 'Basketball Federation of Ukraine'].map((label) => link(label)),
};

const legal = (
  <>
    <p>
      GGBET LLC, 17 Yevhena Sverstiuka St, office 601, 02002, Kyiv. Licences of the Commission for the Regulation of Gambling and Lotteries for bookmaking and online casino of
      08.08.2023, valid for 5 years.
    </p>
    <p>Average win rate (theoretical return to player) in online casino games is 95–98% unless otherwise stated in the game rules.</p>
    <p>© 2023–2026 GGBET LLC. All rights reserved.</p>
  </>
);

export const homeFooter: FooterProps = {
  sports,
  links: [information, social, partners],
  support: {
    title: 'Support',
    email: 'support@ggbet.ua',
    phones: ['+380 (44) 432-23-24', '+380 (67) 432-23-25'],
    appsTitle: 'Apps',
    appStore: '#app-store',
    googlePlay: '#google-play',
    storeLocale: 'en',
    partnersTitle: 'For partners',
    partnersEmail: 'pr@ggbet.ua',
  },
  awards: [
    'Esports operator of the year 2024',
    'Brand of the year bronze awards 2024',
    'Best esports operator 2024',
    'Best esports operator 2023',
    'Esports operator of the year 2023',
  ].map((label, i) => ({ src: asset(`awards-0${i + 1}.png`), label })),
  payments: ['Visa', 'Mastercard', 'Apple Pay', 'Google Pay'].map((alt, i) => ({ src: asset(`payments-0${i + 1}.svg`), alt })),
  legal,
  certificates: ['Cogra', 'MD5', 'GameCheck', 'GCB', '18+'].map((alt, i) => ({ src: asset(`certificates-0${i + 1}.png`), alt })),
};
