'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';

// Головні дії екрана (ActionGroup) на телефоні не гортаються з вмістом, а зафіксовані знизу над Tab bar:
// у застосунку — завжди, у вебі — на mobile-адаптиві (вужче 780, де є Tab bar). На desktop вебу дії лишаються на місці у вмісті.

interface ActionsTarget {
  slot: HTMLElement | null;
  /** Завжди переносити в слот (застосунок); інакше — лише на mobile-адаптиві. */
  always: boolean;
}

const ActionsContext = createContext<ActionsTarget>({ slot: null, always: false });

/** Ширина, з якої в кабінеті є Tab bar (CabinetLayout: вужче 48.75em). */
const MOBILE = '(max-width: 48.74em)';

function useMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(MOBILE);
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return mobile;
}

/** Місце для дій над Tab bar: тло Tab bar, порожнє — не займає місця. */
const Slot = styled.div`
  background: ${({ theme }) => theme.bg.surface['sunken-2']};

  &:empty {
    display: none;
  }
`;

/** Каркас з місцем для дій: actions — куди ставити ActionsSlot (поруч із Tab bar), always — застосунок. */
export function ActionsProvider({ always = false, children }: { always?: boolean; children: (slot: ReactNode) => ReactNode }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  return <ActionsContext.Provider value={{ slot, always }}>{children(<Slot ref={setSlot} />)}</ActionsContext.Provider>;
}

/**
 * Головні дії екрана: на телефоні — зафіксовані над Tab bar, на desktop — на своєму місці у вмісті.
 * Ставиться там, де дії стоять на desktop. sticky — інший вигляд дій над Tab bar (ActionGroup на всю ширину),
 * коли на desktop вони інші (кнопка в рядку); без нього — ті самі children.
 */
export function StickyActions({ sticky, children }: { sticky?: ReactNode; children: ReactNode }) {
  const { slot, always } = useContext(ActionsContext);
  const mobile = useMobile();
  return slot && (always || mobile) ? createPortal(sticky ?? children, slot) : <>{children}</>;
}
