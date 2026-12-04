import type { Evidence } from './types';

const localDay = (time: number) => new Date(time).toDateString();
const itemId = (entry: Evidence) => entry.itemId.slice(entry.itemId.lastIndexOf('/') + 1);

export function availableFoundationItems<Item extends string>(
  evidence: readonly Evidence[],
  prefix: string,
  skillId: string,
  items: readonly Item[],
  now = new Date(),
): Item[] {
  const history = evidence.filter(entry => entry.itemId.startsWith(prefix));
  const lastSeen = new Map<string, number>();
  for (const entry of history) {
    const id = itemId(entry);
    lastSeen.set(id, Math.max(entry.at, lastSeen.get(id) ?? -Infinity));
  }
  const days = new Set(history.filter(entry => entry.skillId === skillId && entry.kind === 'independent').map(entry => localDay(entry.at)));
  const gap = days.size >= 3 ? 7 : days.size === 2 ? 3 : 1;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return items.filter(id => {
    const seen = lastSeen.get(id);
    if (seen === undefined) return true;
    const due = new Date(seen);
    due.setHours(0, 0, 0, 0);
    due.setDate(due.getDate() + gap);
    return due.getTime() <= today;
  }).sort((first, second) => {
    const older = lastSeen.get(first);
    const newer = lastSeen.get(second);
    if (older === newer) return 0;
    return (older ?? -Infinity) - (newer ?? -Infinity);
  });
}

/** Activity suggestions use recent evidence. Mastery is calculated elsewhere. */
export function nextFoundationItem<Item extends string>(
  evidence: readonly Evidence[],
  prefix: string,
  skillId: string,
  practice: readonly Item[],
  challenge: readonly Item[],
  transfer: Item,
  now = new Date(),
  practiceExamplesBeforeChallenge = 1,
): Item | null {
  const history = evidence.filter(entry => entry.skillId === skillId && entry.itemId.startsWith(prefix));
  const inChallenge = (entry: Evidence) => challenge.some(id => id === itemId(entry));
  const last = history.filter(entry => practice.some(id => id === itemId(entry)) || inChallenge(entry))
    .reduce<Evidence | undefined>((latest, entry) => !latest || entry.at >= latest.at ? entry : latest, undefined);
  const hasEarlierChallenge = history.some(entry => entry.kind === 'independent' &&
    inChallenge(entry) && localDay(entry.at) !== now.toDateString() && entry.at < now.getTime());
  const seenTransfer = evidence.some(entry => entry.itemId.startsWith(prefix) && itemId(entry) === transfer);
  if (hasEarlierChallenge && !seenTransfer) return transfer;

  const independentPractice = new Set(history.filter(entry =>
    entry.kind === 'independent' && practice.some(id => id === itemId(entry))).map(itemId));
  const harder = last && (inChallenge(last) ||
    (last.kind === 'independent' && independentPractice.size >= practiceExamplesBeforeChallenge));
  const ordered = harder ? [...challenge, ...practice] : [...practice, ...challenge];
  return availableFoundationItems(evidence, prefix, skillId, ordered, now)[0] ?? null;
}
