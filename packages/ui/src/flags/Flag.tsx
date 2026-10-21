import styled from 'styled-components';
import { flags, type FlagCountry } from './flags.generated';

export type { FlagCountry };

const Img = styled.img<{ $size: string }>`
  display: block;
  flex-shrink: 0;
  width: ${({ $size }) => $size};
  height: ${({ $size }) => $size};
`;

/**
 * Прапор країни/мови. Figma: ❖ Logos → language-flag (9546:2220), 24×24.
 * Декоративний: назву країни завжди пишемо поруч текстом.
 */
export function Flag({ country, size = 'md' }: { country: FlagCountry; size?: 'sm' | 'md' }) {
  return <Img src={flags[country]} alt="" aria-hidden $size={size === 'sm' ? 'var(--size-20)' : 'var(--size-24)'} />;
}
