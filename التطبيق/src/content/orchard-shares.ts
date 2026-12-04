import { nextFoundationItem } from '@domain/foundations';
import type { Evidence } from '@domain/types';

export const SHARE_SKILL = 'foundations.math.equal_shares';
export const SHARE_PRACTICE = ['six', 'eight'] as const;
export const SHARE_CHALLENGE = ['twelve', 'nine'] as const;
export const SHARE_TRANSFER = 'dates';

export const SHARE_ITEMS = {
  six: { fruits: 6, baskets: 2, text: 'وزّع ٦ حبّات بالتساوي على سلّتين' },
  eight: { fruits: 8, baskets: 2, text: 'وزّع ٨ حبّات بالتساوي على سلّتين' },
  twelve: { fruits: 12, baskets: 3, text: 'وزّع ١٢ حبّة بالتساوي على ٣ سلال' },
  nine: { fruits: 9, baskets: 3, text: 'وزّع ٩ حبّات بالتساوي على ٣ سلال' },
  dates: { fruits: 8, baskets: 4, text: 'وزّع ٨ تمرات بالتساوي على ٤ سلال' },
};

export type ShareItem = keyof typeof SHARE_ITEMS;

export function nextShareItem(evidence: readonly Evidence[], now = new Date()) {
  return nextFoundationItem(evidence, 'shares/', SHARE_SKILL, SHARE_PRACTICE, SHARE_CHALLENGE, SHARE_TRANSFER, now, 2);
}

export function equalShares(placements: readonly number[], basketCount: number): boolean {
  if (placements.length === 0 || basketCount < 2) return false;
  const expected = placements.length / basketCount;
  return Array.from({ length: basketCount }, (_, basket) => basket)
    .every(basket => placements.filter(value => value === basket).length === expected);
}
