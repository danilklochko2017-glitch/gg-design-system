'use client';

import { Button, Input, PhoneInput, RadioCard, Select } from '@gg/ui';
import { CabinetChrome, phoneCodes } from '../shared';
import { Block, CabinetTitle, Caption, Fields, Label, Lead, Panel, Row } from './parts';

// Figma «Кабінет — Персональні дані» → core/personal-info (10181:47624). Поля, вибори й кнопки — бібліотечні.

const social = {
  google: '/core/social/google.svg',
  steam: '/core/social/steam.svg',
  x: '/core/social/x.svg',
};

const days = Array.from({ length: 31 }, (_, i) => ({ value: String(i + 1), label: String(i + 1).padStart(2, '0') }));
const months = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: String(i + 1).padStart(2, '0') }));
const years = Array.from({ length: 80 }, (_, i) => ({ value: String(2008 - i), label: String(2008 - i) }));
const countries = [
  { value: 'ua', label: 'Ukraine' },
  { value: 'pl', label: 'Poland' },
];
const statuses = [
  { value: 'employed', label: 'Employed' },
  { value: 'self', label: 'Self-employed' },
  { value: 'student', label: 'Student' },
  { value: 'other', label: 'Other' },
];

function PersonalInformation({ verified }: { verified?: boolean }) {
  // Після верифікації ім'я, дата народження й стать заблоковані — змінює лише підтримка.
  const locked = verified;
  return (
    <CabinetChrome current="personal" badges={verified ? {} : { verification: 'Verify info' }}>
      <CabinetTitle title="Personal information" />
      <Lead>Protect your account and funds with an extra layer of security.</Lead>
      <Panel>
        <Block>
          <Fields>
            <Input label="ID" value="32432E32" readOnly copyable copyLabel="Copy ID" />
            <Input label="Display name" defaultValue="rar***" />
          </Fields>
        </Block>
        <Block>
          <Fields>
            <Input label="First name" defaultValue="Michael" disabled={locked} />
            <Fields $cols={3}>
              <Select label="Date of birth" aria-label="Day" options={days} defaultValue="15" disabled={locked} />
              <Select label={<span aria-hidden>&nbsp;</span>} aria-label="Month" options={months} defaultValue="1" disabled={locked} />
              <Select label={<span aria-hidden>&nbsp;</span>} aria-label="Year" options={years} defaultValue="1990" disabled={locked} />
            </Fields>
            <Input label="Last name" defaultValue="Brown" disabled={locked} />
            <div role="radiogroup" aria-label="Sex" style={{ display: 'grid', gap: 'var(--size-4)' }}>
              <Caption>Sex</Caption>
              <Fields>
                <RadioCard name="sex" label="Female" disabled={locked} />
                <RadioCard name="sex" label="Male" defaultChecked disabled={locked} />
              </Fields>
            </div>
          </Fields>
        </Block>
        <Block>
          <Fields>
            <Select label="Country" options={countries} defaultValue="ua" />
            <Input label="City / Town" defaultValue="Kyiv" />
          </Fields>
          <Input label="Address" defaultValue="22 Khreshchatyk St" />
        </Block>
        <Block>
          <Select label="Social status" options={statuses} defaultValue="employed" />
        </Block>
        <Block>
          <Fields>
            <PhoneInput
              label="Phone number"
              countries={phoneCodes}
              defaultCountry="ua"
              countryLabel="Country code"
              defaultValue="66 123 45 67"
              disabled
              helpText="To change your phone number, please contact our Customer Support team."
            />
            <Input label="E-mail" defaultValue="design@example.com" disabled helpText="To change your e-mail address, please contact our Customer Support team." />
          </Fields>
        </Block>
        <Block>
          <Row $justify="between">
            <div style={{ display: 'grid', gap: 'var(--size-8)' }}>
              <Label>Link your account to social networks:</Label>
              <Row>
                {(Object.keys(social) as (keyof typeof social)[]).map((key) => (
                  <Button key={key} variant="secondary" size="md" icon={<img src={social[key]} alt="" />} aria-label={`Link ${key === 'x' ? 'X' : key}`} />
                ))}
              </Row>
            </div>
            <Row>
              <Button variant="secondary" size="xl">
                Change password
              </Button>
              <Button variant="primary" size="xl">
                Save changes
              </Button>
            </Row>
          </Row>
        </Block>
      </Panel>
    </CabinetChrome>
  );
}



/** До верифікації: дані можна редагувати, у меню — бейдж «Verify info». */
function DefaultState() {
  return <PersonalInformation />;
}


/** Після верифікації: ім'я, дата народження й стать заблоковані. */
function VerifiedState() {
  return <PersonalInformation verified />;
}


/** Стани екрана для перемикача в прототипі. */
export const states = [
  { id: 'default', label: 'Default', note: 'До верифікації: дані можна редагувати, у меню — бейдж «Verify info».', Component: DefaultState },
  { id: 'verified', label: 'Verified', note: 'Після верифікації: ім\'я, дата народження й стать заблоковані.', Component: VerifiedState },
];
