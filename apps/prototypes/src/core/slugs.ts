// Адреси екранів Core без самих екранів: їх читає серверна сторінка маршруту (екрани — клієнтські модулі).
export const coreSlugs = ['login', 'phone-confirmation', 'personal-information', 'security', 'responsible-gaming', 'cashbox'] as const;

export type CoreSlug = (typeof coreSlugs)[number];
