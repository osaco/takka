import type { HarborDeliveryCargo } from '@domain/types';

export interface HarborCargo { id: string; label: string; image: string }

export const HARBOR_CARGO: Record<HarborDeliveryCargo, HarborCargo> = {
  rishah: { id: 'rishah', label: 'رِيشَة', image: 'svg/ar/rishah.svg' },
  robot: { id: 'robot', label: 'رُوبُوت', image: 'svg/ar/robot.svg' },
  radio: { id: 'radio', label: 'رَادْيُو', image: 'svg/ar/radio.svg' },
  man: { id: 'man', label: 'رَجُل', image: 'svg/ar/man.svg' },
  ragheef: { id: 'ragheef', label: 'رَغِيف', image: 'svg/ar/ragheef.svg' },
  head: { id: 'head', label: 'رَأْس', image: 'svg/ar/head.svg' },
  sand: { id: 'sand', label: 'رَمْل', image: 'svg/ar/sand.svg' },
};

export const POMEGRANATE = { id: 'rumman', label: 'رُمّانَة', image: 'svg/ar/rumman.svg' };

// Original practice for g1.ar.letter.ra.recognize from the Arabic pack.
export const HARBOR_QUESTIONS: readonly { answer: HarborDeliveryCargo; distractors: readonly HarborCargo[] }[] = [
  { answer: 'rishah', distractors: [{ id: 'miftah', label: 'مِفْتَاح', image: 'svg/ar/miftah.svg' }] },
  { answer: 'robot', distractors: [{ id: 'bata', label: 'بَطَّة', image: 'svg/ar/bata.svg' }] },
  { answer: 'radio', distractors: [{ id: 'house', label: 'دَار', image: 'svg/ar/dar.svg' }] },
  { answer: 'man', distractors: [{ id: 'door', label: 'بَاب', image: 'svg/ar/bab.svg' }] },
  { answer: 'ragheef', distractors: [{ id: 'ball', label: 'كُرَة', image: 'svg/ar/ball.svg' }] },
  { answer: 'head', distractors: [{ id: 'plane', label: 'طَائِرَة', image: 'svg/ar/plane.svg' }] },
  { answer: 'sand', distractors: [{ id: 'rose', label: 'وَرْدَة', image: 'svg/ar/rose.svg' }, { id: 'camel', label: 'جَمَل', image: 'svg/ar/camel.svg' }] },
];

export const HARBOR_LISTEN_SKILL = 'g1.ar.letter.ra.recognize';
export const HARBOR_PRACTICE = ['rishah', 'robot', 'radio', 'man'] as const;
export const HARBOR_CHALLENGE = ['ragheef', 'head'] as const;
