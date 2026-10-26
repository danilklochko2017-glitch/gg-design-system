// Коментарі до прототипів — як у Figma: точка або виділена зона на кроці флоу. Без облікових записів: ім'я вводить сам автор.

/** Де коментар на сторінці кадру: x і ширина — у % ширини сторінки (desktop буває різної ширини), y і висота — у px від верху сторінки. */
export interface CommentSpot {
  x: number;
  y: number;
  /** Зона: ширина й висота; без них — точка. */
  w?: number;
  h?: number;
}

export interface CommentReply {
  id: string;
  author: string;
  text: string;
  at: string;
}

export interface ProtoComment {
  id: string;
  /** Флоу (slug) і крок, де залишили коментар. */
  flow: string;
  step: string;
  /** Ширина, на якій дивились: точка має сенс лише на ній. */
  viewport: 'desktop' | 'mobile';
  spot: CommentSpot;
  author: string;
  text: string;
  at: string;
  resolved: boolean;
  replies: CommentReply[];
}

/** Обмеження, щоб публічна форма не стала смітником. */
export const LIMITS = { author: 60, text: 2000, replies: 50 } as const;
