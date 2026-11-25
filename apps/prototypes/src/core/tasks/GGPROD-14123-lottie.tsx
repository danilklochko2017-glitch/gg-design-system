'use client';

import { Button, Tabs, useToast } from '@gg/ui';
import type { AnimationItem } from 'lottie-web';
import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';

// GGPROD-14123 · передача анімації подарунка в розробку: Lottie-файл (варіант «Струс і вибух», грає один раз), перегляд по кадрах,
// характеристики, правила вбудовування й код для вебу, Android та iOS. Файл збирає scripts/gift-lottie.mjs з тих самих чисел,
// що й анімація в GGPROD-14123-gift.tsx.

const FILE = '/core/bonus/gift-open.json';

/** Секунди з комою, як в українському тексті: 2,55. */
const seconds = (value: number) => value.toFixed(2).replace('.', ',');
/** Полотно файлу й подарунок у ньому, px. */
const CANVAS = 240;
const GIFT = 48;

const Page = styled.main`
  min-height: 100vh;
  padding: ${({ theme }) => `${theme.size['40']} ${theme.size['16']}`};
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Column = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['24']};
  max-width: calc(${({ theme }) => theme.size['8']} * 111);
  margin: 0 auto;
`;

const Head = styled.header`
  display: grid;
  gap: ${({ theme }) => theme.size['8']};

  h1 {
    margin: 0;
    font: ${({ theme }) => theme.typography.headline.h1};
  }

  p {
    margin: 0;
    font: ${({ theme }) => theme.typography.text['m-14-base']};
    color: ${({ theme }) => theme.content.usual.regular};
  }
`;

const Card = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.size['16']};
  padding: ${({ theme }) => theme.size['24']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface.base};

  h2 {
    margin: 0;
    font: ${({ theme }) => theme.typography.headline.h3};
  }

  p,
  li {
    margin: 0;
    font: ${({ theme }) => theme.typography.text['m-14-base']};
    color: ${({ theme }) => theme.content.usual.regular};
  }

  ul {
    display: grid;
    gap: ${({ theme }) => theme.size['8']};
    margin: 0;
    padding-left: ${({ theme }) => theme.size['20']};
  }

  b {
    color: ${({ theme }) => theme.content.usual.accent};
    font-weight: 700;
  }
`;

const Preview = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.size['24']};
  align-items: center;
`;

/** Плеєр із підписом; ширина — розмір полотна, на вузькому екрані — уся ширина. */
const PlayerBox = styled.div<{ $size: number }>`
  display: grid;
  gap: ${({ theme }) => theme.size['8']};
  width: min(${({ $size }) => $size}px, 100%);
`;

/** Полотно файлу, пунктир — місце подарунка 48×48 на банері. */
const Player = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.surface['sunken-2']};

  & > div {
    position: absolute;
    inset: 0;
  }
`;

const GiftSpot = styled.span<{ $scale: number }>`
  position: absolute;
  left: 50%;
  top: 50%;
  width: ${({ $scale }) => GIFT * $scale}px;
  height: ${({ $scale }) => GIFT * $scale}px;
  translate: -50% -50%;
  border: 1px dashed ${({ theme }) => theme.border.usual['raised-5']};
  pointer-events: none;
`;

const Caption = styled.span`
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.regular};
`;

const Controls = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['12']};
  flex: 1 1 calc(${({ theme }) => theme.size['40']} * 6);
`;

const Buttons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.size['8']};
`;

const Scrub = styled.label`
  display: grid;
  gap: ${({ theme }) => theme.size['4']};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.regular};

  input {
    width: 100%;
    accent-color: ${({ theme }) => theme.bg.action.brand};
  }
`;

/** Характеристики й таймлайн: назва — значення. */
const Facts = styled.dl`
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: ${({ theme }) => `${theme.size['8']} ${theme.size['24']}`};
  margin: 0;
  font: ${({ theme }) => theme.typography.text['m-14-base']};

  dt {
    color: ${({ theme }) => theme.content.usual.regular};
  }

  dd {
    margin: 0;
  }
`;

const Code = styled.pre`
  margin: 0;
  padding: ${({ theme }) => theme.size['16']};
  overflow-x: auto;
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  color: ${({ theme }) => theme.content.usual.accent};
`;

const CodeHead = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['8']};
`;

type Platform = 'web' | 'android' | 'ios';

const SNIPPETS: Record<Platform, { file: string; code: string }> = {
  web: {
    file: 'lottie-web — npm i lottie-web',
    code: `import lottie from 'lottie-web';
import gift from './gift-open.json';

// Контейнер 240×240 по центру іконки подарунка: pointer-events: none, aria-hidden="true".
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
lottie.loadAnimation({
  container: el,
  renderer: 'svg',
  loop: false,
  autoplay: !reduce, // зменшити рух — лишається кадр 0, закритий подарунок
  animationData: gift,
});`,
  },
  android: {
    file: 'com.airbnb.android:lottie-compose · файл — res/raw/gift_open.json',
    code: `val composition by rememberLottieComposition(LottieCompositionSpec.RawRes(R.raw.gift_open))
val progress by animateLottieCompositionAsState(
    composition,
    iterations = 1,
    isPlaying = !reduceMotion, // зменшити рух — кадр 0
)
LottieAnimation(
    composition,
    { progress },
    modifier = Modifier
        .size(240.dp) // по центру іконки подарунка, поверх сусідів
        .semantics { invisibleToUser() },
)`,
  },
  ios: {
    file: 'lottie-ios (SwiftUI) · файл — gift-open.json у бандлі',
    code: `LottieView(animation: .named("gift-open"))
    .playbackMode(
        reduceMotion
            ? .paused(at: .frame(0)) // зменшити рух — закритий подарунок
            : .playing(.toProgress(1, loopMode: .playOnce))
    )
    .frame(width: 240, height: 240) // по центру іконки подарунка
    .allowsHitTesting(false)
    .accessibilityHidden(true)`,
  },
};

/** Ключові моменти анімації, с — ті самі, що в прототипі. */
const TIMELINE = [
  ['0–0,84', 'Подарунок тремтить'],
  ['0,82', 'Кришка злітає вбік, спалах'],
  ['0,8–2,55', 'Конфеті й монети розлітаються'],
  ['0,59–2,34', 'Монета бонусу виринає з коробки й ховається'],
  ['2,1–2,4', 'Кришка повертається — подарунок знову закритий'],
] as const;

interface FileInfo {
  frames: number;
  fps: number;
  kb: number;
}

/** Крок: усе, що потрібно розробці для анімації подарунка. */
export function GiftLottieHandoffPage() {
  const toast = useToast();
  const small = useRef<HTMLDivElement>(null);
  const large = useRef<HTMLDivElement>(null);
  const players = useRef<AnimationItem[]>([]);
  const [info, setInfo] = useState<FileInfo>();
  const [frame, setFrame] = useState(0);
  const [platform, setPlatform] = useState<Platform>('web');

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const [{ default: lottie }, text] = await Promise.all([import('lottie-web'), fetch(FILE).then((r) => r.text())]);
      if (cancelled) return;
      const data = JSON.parse(text) as { op: number; fr: number };
      setInfo({ frames: data.op, fps: data.fr, kb: Math.round(new Blob([text]).size / 1024) });
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      players.current = [small.current, large.current].flatMap((container) =>
        // Кожному плеєру — свої дані: lottie-web змінює їх під час завантаження.
        container ? [lottie.loadAnimation({ container, renderer: 'svg', loop: false, autoplay: !reduce, animationData: JSON.parse(text) })] : [],
      );
      players.current[0]?.addEventListener('enterFrame', () => setFrame(Math.round(players.current[0]?.currentFrame ?? 0)));
    })();
    return () => {
      cancelled = true;
      players.current.forEach((p) => p.destroy());
      players.current = [];
    };
  }, []);

  const play = () => players.current.forEach((p) => p.goToAndPlay(0, true));
  const seek = (value: number) => {
    setFrame(value);
    players.current.forEach((p) => p.goToAndStop(value, true));
  };
  const download = () => {
    const a = document.createElement('a');
    a.href = FILE;
    a.download = 'gift-open.json';
    a.click();
  };
  const copy = async () => {
    await navigator.clipboard?.writeText(SNIPPETS[platform].code);
    toast.show({ variant: 'success', title: 'Код скопійовано' });
  };

  const last = info ? info.frames - 1 : 0;
  const ms = info ? Math.round((frame / info.fps) * 1000) : 0;

  return (
    <Page>
      <Column>
        <Head>
          <h1>Анімація подарунка · Lottie</h1>
          <p>
            Для розробки: файл gift-open.json — відкриття подарунка на банері бонусу (варіант «Струс і вибух»). Один файл для вебу, Android
            та iOS, картинки вбудовані. Анімація збігається з прототипом.
          </p>
        </Head>

        <Card aria-labelledby="lottie-preview">
          <h2 id="lottie-preview">Перегляд</h2>
          <Preview>
            <PlayerBox $size={CANVAS}>
              <Player aria-hidden>
                <div ref={small} />
                <GiftSpot $scale={1} />
              </Player>
              <Caption>1× — як на банері</Caption>
            </PlayerBox>
            <PlayerBox $size={CANVAS * 2}>
              <Player aria-hidden>
                <div ref={large} />
                <GiftSpot $scale={2} />
              </Player>
              <Caption>2× — деталі</Caption>
            </PlayerBox>
          </Preview>
          <Controls>
            <Buttons>
              <Button variant="primary" size="md" onClick={play}>
                Запустити
              </Button>
              <Button variant="secondary" size="md" onClick={download}>
                Скачати gift-open.json
              </Button>
            </Buttons>
            <Scrub>
              Кадр {frame} з {last} · {seconds(ms / 1000)} с
              <input type="range" min={0} max={last} value={frame} onChange={(e) => seek(Number(e.target.value))} disabled={!info} />
            </Scrub>
          </Controls>
        </Card>

        <Card aria-labelledby="lottie-file">
          <h2 id="lottie-file">Файл</h2>
          <Facts>
            <dt>Файл</dt>
            <dd>gift-open.json (Lottie 5.12)</dd>
            <dt>Полотно</dt>
            <dd>
              {CANVAS}×{CANVAS}, подарунок {GIFT}×{GIFT} посередині
            </dd>
            <dt>Тривалість</dt>
            <dd>{info ? `${seconds(info.frames / info.fps)} с · ${info.frames} кадрів · ${info.fps} fps` : '…'}</dd>
            <dt>Розмір</dt>
            <dd>{info ? `${info.kb} КБ, PNG вбудовані` : '…'}</dd>
            <dt>Перший кадр</dt>
            <dd>Закритий подарунок — можна ставити замість статичної картинки</dd>
          </Facts>
          <h2>Таймлайн, с</h2>
          <Facts>
            {TIMELINE.map(([time, what]) => (
              <div key={time} style={{ display: 'contents' }}>
                <dt>{time}</dt>
                <dd>{what}</dd>
              </div>
            ))}
          </Facts>
        </Card>

        <Card aria-labelledby="lottie-rules">
          <h2 id="lottie-rules">Як вбудувати</h2>
          <ul>
            <li>
              <b>Розмір і місце.</b> В'ю {CANVAS}×{CANVAS} по центру іконки подарунка {GIFT}×{GIFT}; поверх сусідніх елементів, без обрізання
              банером, не перехоплює дотики. Інший розмір подарунка — масштабувати пропорційно (96 → в'ю 480).
            </li>
            <li>
              <b>Запуск.</b> Один раз, коли банер з'явився на екрані; без повтору (loop вимкнено).
            </li>
            <li>
              <b>Зменшити рух.</b> Якщо в системі ввімкнено — не запускати, лишити кадр 0.
            </li>
            <li>
              <b>Доступність.</b> Анімація декоративна — сховати від скринрідера.
            </li>
            <li>
              <b>Свічення.</b> Помаранчевого свічення навколо подарунка у файлі немає — його малює банер, як у статичної іконки.
            </li>
            <li>
              <b>Монети.</b> Оберт монет у 3D передано стисканням по ширині — на 12–24 px різниці з прототипом не видно.
            </li>
          </ul>
        </Card>

        <Card aria-labelledby="lottie-code">
          <h2 id="lottie-code">Код</h2>
          <Tabs
            variant="underline"
            aria-label="Платформа"
            value={platform}
            onChange={(v) => setPlatform(v as Platform)}
            items={[
              { value: 'web', label: 'Веб' },
              { value: 'android', label: 'Android' },
              { value: 'ios', label: 'iOS' },
            ]}
          />
          <CodeHead>
            <Caption>{SNIPPETS[platform].file}</Caption>
            <Button variant="tertiary" size="md" onClick={() => void copy()}>
              Скопіювати
            </Button>
          </CodeHead>
          <Code>{SNIPPETS[platform].code}</Code>
        </Card>
      </Column>
    </Page>
  );
}
