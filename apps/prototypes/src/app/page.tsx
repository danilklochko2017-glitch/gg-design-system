import { redirect } from 'next/navigation';

// Корінь прототипів веде одразу на задачі команди Core — це головна сторінка роботи.
export default function Home() {
  redirect('/core');
}
