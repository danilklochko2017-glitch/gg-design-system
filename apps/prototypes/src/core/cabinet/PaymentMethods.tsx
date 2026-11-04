'use client';

import { Accordion, ActionGroup, DocumentUpload, Icons, ListCell, Modal, PaymentMethodCard, useToast, type FileUploadFile, type PaymentMethodStatus } from '@gg/ui';
import { useState } from 'react';
import styled from 'styled-components';
import { TextLink } from '../auth/parts';
import { useFlow, useFlowData, type FlowStep } from '../flow';
import { CabinetChrome } from '../shared';
import { CabinetTitle } from './parts';

const { CardVerifDefaultIcon, FullscreenOnIcon } = Icons;

// Figma «Верифікація» → Payment methods v.2 / Desktop (14255:70127): сітка методів, вимоги до документів,
// меню ⋯ з поясненнями, завантаження виписки (DocumentUpload), інструкції банків.

const logo = (file: string) => <img src={`/core/payments/${file}.svg`} alt="" />;

const METHODS: { id: string; file: string; name: string; number: string; status: PaymentMethodStatus }[] = [
  { id: 'visa', file: 'visa', name: 'Visa', number: '**** **** **** 5678', status: 'verify' },
  { id: 'apay', file: 'apay', name: 'Apple Pay', number: '**** **** **** 3213', status: 'approved' },
  { id: 'gpay', file: 'gpay', name: 'Google Pay', number: '**** **** **** 5542', status: 'verifying' },
  { id: 'iban', file: 'iban', name: 'IBAN', number: '**** **** **** 4321', status: 'approved' },
  { id: 'mc', file: 'mastercard', name: 'Mastercard', number: '**** **** **** 6541', status: 'verify' },
  { id: 'card', file: 'visa', name: 'Card', number: '**** **** **** 4321', status: 'approved' },
];

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(calc(${({ theme }) => theme.size['40']} * 7), 1fr));
  gap: ${({ theme }) => theme.size['16']};
`;

// Figma «modal - monobank info» (14255:70207): крок — M-14 сірий, під ним знімок 482×315 у рамці w-base, rounded M,
// праворуч угорі — «на весь екран». Між кроками 16.
const Steps = styled.ol`
  display: grid;
  gap: ${({ theme }) => theme.size['16']};
  margin: 0;
  padding-left: ${({ theme }) => theme.size['20']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
`;

const Shot = styled.div`
  position: relative;
  overflow: hidden;
  /* Figma: 482×315 (40 × 12 + 2 — токена немає; ширина обмежена, висота за пропорцією макета). */
  width: min(100%, calc(${({ theme }) => theme.size['40']} * 12 + ${({ theme }) => theme.size['2']}));
  aspect-ratio: 482 / 315;
  margin-top: ${({ theme }) => theme.size['16']};
  margin-left: calc(-1 * ${({ theme }) => theme.size['20']});
  border: 1px solid ${({ theme }) => theme.border.usual['w-base']};
  border-radius: ${({ theme }) => theme.rounded.m};

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  a {
    position: absolute;
    top: ${({ theme }) => theme.size['16']};
    right: ${({ theme }) => theme.size['16']};
    display: inline-flex;
    color: ${({ theme }) => theme.content.usual.accent};

    svg {
      width: ${({ theme }) => theme.size['24']};
      height: ${({ theme }) => theme.size['24']};
    }
  }

  a:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

/** Список причин у «Why do we ask for documents?». */
const Reasons = styled.ul`
  margin: ${({ theme }) => theme.size['8']} 0 0;
  padding-left: ${({ theme }) => theme.size['20']};
`;

/** Список банків — рядки list-cell/common/without-bg з лінією, між рядками 8 (Figma 14255:70191). */
const Banks = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['8']};
`;

/** Знімок екрана банку. position — яку частину високого знімка показати (як кадрування в Figma). */
function BankShot({ src, alt, position }: { src: string; alt: string; position: string }) {
  return (
    <Shot>
      <img src={src} alt={alt} style={{ objectPosition: position }} />
      <a href={src} target="_blank" rel="noreferrer" aria-label={`Open full size: ${alt}`}>
        <FullscreenOnIcon />
      </a>
    </Shot>
  );
}

type Info = 'why' | 'no-access' | 'banks' | 'monobank' | null;

const BANKS = ['Monobank', 'PrivatBank', 'Oschadbank', 'PUMB'];

/** Модалки: чому просимо документи, немає доступу до картки, як отримати виписку, кроки банку. */
function InfoModals({ open, onOpen, onClose }: { open: Info; onOpen: (i: Info) => void; onClose: () => void }) {
  const close = <ActionGroup primary={{ label: 'Close', onClick: onClose }} />;
  return (
    <>
      <Modal open={open === 'why'} onClose={onClose} title="Why do we ask for documents?" closeLabel="Close" backLabel="Back" actions={close}>
        We operate officially and strictly follow all security regulations and Ukrainian laws:
        <Reasons>
          <li>Law No. 768-IX prohibits deposits from third parties. This ensures your game balance stays secure with your own payment methods only.</li>
          <li>Under Law No. 361-IX, we perform due diligence on all payments. This is a standard safety procedure that protects your funds and ensures smooth payouts.</li>
        </Reasons>
      </Modal>
      <Modal open={open === 'no-access'} onClose={onClose} title="No access to the card?" closeLabel="Close" backLabel="Back" actions={close}>
        If you’re having trouble accessing your card or banking app, please <TextLink href="#support">contact support</TextLink>. We’ll guide you on what to do next.
      </Modal>
      <Modal open={open === 'banks'} onClose={onClose} size="lg" title="How to get a bank statement" closeLabel="Close" backLabel="Back" actions={close}>
        <Banks>
          {BANKS.map((bank, i) => (
            <ListCell key={bank} ghost divider={i < BANKS.length - 1} title={bank} chevron onClick={() => onOpen(bank === 'Monobank' ? 'monobank' : 'banks')} />
          ))}
        </Banks>
      </Modal>
      <Modal open={open === 'monobank'} onClose={onClose} size="lg" onBack={() => onOpen('banks')} backLabel="Back" title="Monobank" closeLabel="Close" actions={close}>
        <Steps>
          <li>
            On the main screen, select the card for which you need a statement.
            <BankShot src="/core/banks/monobank-1.png" alt="Monobank: card on the main screen" position="0 20.5%" />
          </li>
          <li>
            Scroll down and select “Card statement”.
            <BankShot src="/core/banks/monobank-2.png" alt="Monobank: Card statement in the card menu" position="0 97.4%" />
          </li>
        </Steps>
      </Modal>
    </>
  );
}

/** Сторінка методів. Відкрите вікно — крок флоу (info), закриття повертає до сітки. */
function MethodsPage({ info = null }: { info?: Info }) {
  const { go } = useFlow();
  // Метод, для якого надіслали виписку, — «Verifying…» до кінця флоу.
  const [submitted] = useFlowData<string[]>('submitted', []);
  const [, setMethod] = useFlowData<string>('method', 'visa');
  const open = (i: Info) => go(i ?? 'methods');
  return (
    <CabinetChrome current="payment-methods" badges={{ 'payment-methods': 'Verify info' }}>
      <CabinetTitle title="Payment methods" />
      <Accordion title="Document requirements for verification" icon={<Icons.InfoIcon />}>
        To verify your payment method, you need a bank statement with your full name, your card number, and the transaction to ggbet.ua clearly visible. Receipts and
        payment confirmations are not accepted.{' '}
        <TextLink href="#banks" onClick={(e) => (e.preventDefault(), open('banks'))}>
          How to get a bank statement
        </TextLink>
      </Accordion>
      <Grid>
        {METHODS.map((m) => (
          <PaymentMethodCard
            key={m.id}
            logo={logo(m.file)}
            methodName={m.name}
            number={m.number}
            status={submitted.includes(m.id) ? 'verifying' : m.status}
            labels={{ verify: 'Verify method', 'try-again': 'Verify again', verifying: 'Verifying…', rejected: 'Rejected', approved: 'Verified' }}
            onVerify={() => {
              setMethod(m.id);
              go('verify');
            }}
            menuLabel="Method actions"
            menuItems={[
              { label: 'Why do we ask for documents?', onSelect: () => open('why') },
              { label: 'No access to the card?', onSelect: () => open('no-access') },
            ]}
          />
        ))}
      </Grid>
      <InfoModals open={info} onOpen={open} onClose={() => go('methods')} />
    </CabinetChrome>
  );
}

/** Виписка для картки, завантаження й «Submit document» (активна після успішного завантаження). onSubmit — після тоста. */
export function VerifyForm({ method = METHODS[0]!, onSubmit }: { method?: (typeof METHODS)[number]; onSubmit: () => void }) {
  const toast = useToast();
  const [file, setFile] = useState<FileUploadFile | null>(null);
  const [info, setInfo] = useState<Info>(null);
  return (
    <>
      <DocumentUpload
        title="Upload your bank statement"
        badge={{ icon: <CardVerifDefaultIcon />, label: method.number }}
        guide={{
          text: (
            <>
              <p>To verify that you personally made this deposit, please provide a bank statement.</p>
              <p>Make sure it shows:</p>
              <ul>
                <li>your full name</li>
                <li>your card number in the format *XXXX</li>
                <li>the deposit transaction (date and amount of your payment to ggbet.ua)</li>
              </ul>
              <p>Please note: upload a bank statement only. A payment receipt or fiscal receipt from ggbet.ua won’t be accepted.</p>
              <p>
                Not sure how to get a bank statement?{' '}
                <TextLink href="#banks" onClick={(e) => (e.preventDefault(), setInfo('banks'))}>
                  See instructions for your bank
                </TextLink>
              </p>
            </>
          ),
        }}
        upload={{
          title: 'Choose a file or drag it here',
          hint: 'Only one PDF file up to 5 MB is allowed',
          accept: '.pdf',
          deleteLabel: 'Delete file',
          successText: 'Successfully uploaded',
          errorText: 'Upload error. Delete the file and try again.',
          file,
          onSelect: (picked) => {
            setFile({ name: picked.name, status: 'loading' });
            const ok = picked.size <= 5 * 1024 * 1024 && picked.name.toLowerCase().endsWith('.pdf');
            setTimeout(() => setFile({ name: picked.name, status: ok ? 'success' : 'error' }), 1500);
          },
          onDelete: () => setFile(null),
        }}
        submitDisabled={file?.status !== 'success'}
        onSubmit={() => {
          toast.show({ variant: 'success', title: 'Document submitted. We’ll review it within 24 hours.' });
          onSubmit();
        }}
        submitLabel="Submit document"
      />
      <InfoModals open={info} onOpen={setInfo} onClose={() => setInfo(null)} />
    </>
  );
}

/** Сторінка «Verify payment method» у кабінеті. */
function VerifyPage({ method }: { method: (typeof METHODS)[number] }) {
  const { go } = useFlow();
  const [submitted, setSubmitted] = useFlowData<string[]>('submitted', []);
  return (
    <CabinetChrome current="payment-methods" badges={{ 'payment-methods': 'Verify info' }}>
      <CabinetTitle title="Verify payment method" onBack={() => go('methods')} />
      <VerifyForm
        method={method}
        onSubmit={() => {
          setSubmitted([...submitted, method.id]);
          go('methods');
        }}
      />
    </CabinetChrome>
  );
}

/** Завантаження для картки, на якій натиснули «Verify method» (напряму — Visa). */
function VerifyStep() {
  const [id] = useFlowData<string>('method', 'visa');
  return <VerifyPage method={METHODS.find((m) => m.id === id) ?? METHODS[0]!} />;
}

const infoStep = (info: Info) => () => <MethodsPage info={info} />;

/** Кроки флоу в порядку проходження. */
export const steps: FlowStep[] = [
  {
    id: 'methods',
    label: 'Платіжні методи',
    note: '«Verify method» → завантаження виписки. Меню ⋯ — пояснення. Після надсилання метод стає «Verifying…».',
    Component: infoStep(null),
  },
  {
    id: 'verify',
    label: 'Підтвердження методу · завантаження',
    note: 'Лише один PDF до 5 МБ: інший файл — помилка завантаження. «Submit document» активна після успішного завантаження → тост і сітка.',
    Component: VerifyStep,
  },
  { id: 'why', label: 'Чому документи?', note: 'Меню ⋯ → «Why do we ask for documents?».', Component: infoStep('why') },
  { id: 'no-access', label: 'Немає доступу до картки?', note: 'Меню ⋯ → «No access to the card?».', Component: infoStep('no-access') },
  { id: 'banks', label: 'Як отримати виписку', note: 'Список банків; Monobank → кроки.', Component: infoStep('banks') },
  { id: 'monobank', label: 'Кроки Monobank', note: '«Back» — до списку банків.', Component: infoStep('monobank') },
];
