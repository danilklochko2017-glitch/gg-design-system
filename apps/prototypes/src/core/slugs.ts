// Адреси флоу Core без самих флоу: їх читає серверна сторінка маршруту (флоу — клієнтські модулі).
export const coreFlows = [
  // Задачі Jira: ключ малими літерами.
  'ggprod-15256',
  'ggprod-15192',
  'ggprod-15016',
  'ggprod-14899',
  'ggprod-10119',
  'ggprod-14005',
  'ggprod-14448',
  'ggprod-14346',
  'ggprod-14123',
  'ggprod-12433',
  'ggprod-6778',
  'home',
  'registration',
  'login',
  'personal-information',
  'security',
  'responsible-gaming',
  'responsible-gaming-white',
  'payment-methods',
  'balance',
  'cashbox',
] as const;

export type CoreFlow = (typeof coreFlows)[number];
