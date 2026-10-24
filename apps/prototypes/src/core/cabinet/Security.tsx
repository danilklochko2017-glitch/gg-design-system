'use client';

import { ActionGroup, Badge, Callout, Icons, InlineAlert, ListCell, Modal, SectionHeader, useToast } from '@gg/ui';

const { EmailIcon, PhoneIcon } = Icons;
import { useState, type ReactNode } from 'react';
import { Stack, TextLink } from '../auth/parts';
import type { FlowStep } from '../flow';
import { CabinetChrome } from '../shared';
import { Block, CabinetTitle, Caption, Lead, Panel } from './parts';

// Figma «Кабінет — Персональні дані» → Profile / Activating Email 2FA (5033:83522). Рядок методу — ListCell з бейджем стану й перемикачем.

type Method = 'email' | 'sms';

const METHODS: Record<Method, { title: string; icon: ReactNode; description: string; contact: string; field: string }> = {
  email: { title: 'Email', icon: <EmailIcon />, description: 'Receive a 2FA code at your verified email address.', contact: 'smeasure@syneforge.com', field: 'email' },
  sms: { title: 'SMS', icon: <PhoneIcon />, description: 'Receive a 2FA code via text message (SMS) on your verified phone.', contact: '+380 50 *** ** 88', field: 'phone number' },
};

function MethodCard({
  method,
  verified,
  active,
  onToggle,
}: {
  method: Method;
  verified: boolean;
  active: boolean;
  onToggle: (next: boolean) => void;
}) {
  const m = METHODS[method];
  return (
    <Panel>
      <Block $gap="8">
        <ListCell
          ghost
          title={m.title}
          icon={m.icon}
          badge={
            <Badge variant={active ? 'success' : 'neutral'} lowContrast>
              {active ? 'Active' : 'Deactivated'}
            </Badge>
          }
          switchChecked={active}
          onSwitchChange={verified ? onToggle : undefined}
          disabled={!verified}
        />
        <Caption>{m.description}</Caption>
      </Block>
      <Block $gap="8">
        {verified ? (
          <Caption>{m.contact}</Caption>
        ) : (
          <InlineAlert
            variant="warning"
            title={
              <>
                To enable this method, please verify your {m.field} in <TextLink href="#personal">Personal information</TextLink>
              </>
            }
          />
        )}
      </Block>
    </Panel>
  );
}

function Security({ emailVerified = true, phoneVerified = false, initialEmail = false, confirmDisable = false }) {
  const toast = useToast();
  const [email, setEmail] = useState(initialEmail);
  const [sms, setSms] = useState(false);
  const [disabling, setDisabling] = useState<Method | null>(confirmDisable ? 'email' : null);

  const toggle = (method: Method, set: (v: boolean) => void) => (next: boolean) => {
    if (!next) return setDisabling(method);
    set(true);
    toast.show({ variant: 'success', title: 'Verification method has been successfully activated.' });
  };

  return (
    <CabinetChrome current="security">
      <CabinetTitle title="Two-Factor Authentication (2FA)" />
      <Lead>Protect your account and funds with an extra layer of security. A verification code will be required each time you log in.</Lead>
      <SectionHeader title="Select your preferred 2FA method" />
      <MethodCard method="email" verified={emailVerified} active={email} onToggle={toggle('email', setEmail)} />
      <MethodCard method="sms" verified={phoneVerified} active={sms} onToggle={toggle('sms', setSms)} />
      <Modal
        open={disabling !== null}
        onClose={() => setDisabling(null)}
        title="Disable Two-Factor Authentication (2FA)?"
        closeLabel="Close" backLabel="Back"
        actions={
          <ActionGroup
            primary={{ label: 'Secure account', onClick: () => setDisabling(null) }}
            secondary={{
              label: 'Disable',
              onClick: () => {
                if (disabling === 'email') setEmail(false);
                if (disabling === 'sms') setSms(false);
                setDisabling(null);
              },
            }}
          />
        }
      >
        <Stack $gap="12">
          <Callout variant="warning" title="Disabling 2FA removes an extra layer of security." />
          Keep 2FA enabled to secure your account and funds.
        </Stack>
      </Modal>
    </CabinetChrome>
  );
}



/** Пошта підтверджена — метод можна увімкнути; телефон ні — підказка, де підтвердити. */
function DefaultState() {
  return <Security />;
}


/** Немає жодного підтвердженого контакту. */
function NoVerifiedContactsState() {
  return <Security emailVerified={false} />;
}


/** Email-2FA увімкнено. */
function EmailActiveState() {
  return <Security initialEmail />;
}


/** Вимкнення 2FA: confirm-модалка. */
function DisableConfirmState() {
  return <Security initialEmail confirmDisable />;
}


/** Кроки флоу: стартові стани екрана, далі — взаємодія на самому екрані. */
export const steps: FlowStep[] = [
  { id: 'default', label: 'Типовий стан', note: 'Пошта підтверджена — метод можна увімкнути; телефон ні — підказка, де підтвердити.', Component: DefaultState },
  { id: 'no-verified-contacts', label: 'Немає підтверджених контактів', note: 'Немає жодного підтвердженого контакту.', Component: NoVerifiedContactsState },
  { id: 'email-active', label: 'Пошту ввімкнено', note: 'Email-2FA увімкнено.', Component: EmailActiveState },
  { id: 'disable-confirm', label: 'Підтвердження вимкнення', note: 'Вимкнення 2FA: confirm-модалка.', Component: DisableConfirmState },
];
