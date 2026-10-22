import type { HTMLAttributes, ReactNode } from 'react';
import styled, { css } from 'styled-components';

export type EmptyStateSize = 'large' | 'small';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma: size — large (з ілюстрацією й кнопками) або small (лише текст, для вузьких місць: списки, дропдауни). */
  size?: EmptyStateSize;
  /**
   * Figma: `👀 image` — ілюстрація 120px з img/system-message, лише для large.
   * Рядок — адреса картинки, наприклад `ConnectionErrorIllustration` з `@gg/ui`; або власний елемент.
   */
  image?: string | ReactNode;
  /** Figma: `👀 title`. */
  title?: ReactNode;
  /** Figma: `👀 subtitle`. */
  subtitle?: ReactNode;
  /** Figma: `👀 box-buttons` — кнопки під текстом, зазвичай <ActionGroup divider={false} size="lg" />. Лише для large. */
  actions?: ReactNode;
}

const Root = styled.div<{ $size: EmptyStateSize }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.size['12']};
  width: 100%;
  /* Figma: max-width 480px. */
  max-width: calc(${({ theme }) => theme.size['40']} * 12);
  margin: 0 auto;
  text-align: center;
  padding: ${({ $size, theme }) => ($size === 'large' ? `${theme.size['16']} 0 0` : `${theme.size['16']} ${theme.size['8']}`)};
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.size['12']};
  width: 100%;
  padding: ${({ theme }) => `0 ${theme.size['16']} ${theme.size['16']}`};
`;

const Image = styled.div`
  display: flex;
  justify-content: center;
  width: calc(${({ theme }) => theme.size['40']} * 3);
  height: calc(${({ theme }) => theme.size['40']} * 3);

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`;

const Text = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['4']};
  width: 100%;
`;

const Title = styled.p<{ $size: EmptyStateSize }>`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.accent};
  ${({ $size, theme }) =>
    $size === 'large'
      ? css`
          font: ${theme.typography.headline.h3};
        `
      : css`
          font: ${theme.typography.text['s-12-strong']};
        `}
`;

const Subtitle = styled.p<{ $size: EmptyStateSize }>`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ $size, theme }) => ($size === 'large' ? theme.typography.text['m-14-base'] : theme.typography.caption['10-base'])};
`;

const Actions = styled.div`
  width: 100%;
`;

/**
 * Порожній стан: немає даних, помилка, розділ недоступний. Figma: «🧩 Components» → empty-state (20815:7518).
 * Ілюстрація декоративна (alt=""), зміст передають заголовок і підзаголовок.
 */
export function EmptyState({ size = 'large', image, title, subtitle, actions, ...rest }: EmptyStateProps) {
  const text = (title || subtitle) && (
    <Text>
      {title && <Title $size={size}>{title}</Title>}
      {subtitle && <Subtitle $size={size}>{subtitle}</Subtitle>}
    </Text>
  );

  if (size === 'small') {
    return (
      <Root $size="small" {...rest}>
        {text}
      </Root>
    );
  }

  return (
    <Root $size="large" {...rest}>
      <Content>
        {image && <Image>{typeof image === 'string' ? <img src={image} alt="" /> : image}</Image>}
        {text}
      </Content>
      {actions && <Actions>{actions}</Actions>}
    </Root>
  );
}
