import type { Evidence } from '@domain/types';

interface PathStage {
  id: string;
  title: string;
  activities: readonly string[];
}

interface PathUnit {
  id: string;
  subject: 'العربية' | 'الحساب' | 'التفكير';
  title: string;
  stages: readonly PathStage[];
}

export const FOUNDATION_UNITS: readonly PathUnit[] = [
  {
    id: 'letters', subject: 'العربية', title: 'الحرف والكلمة',
    stages: [
      { id: 'ra', title: 'حرف الراء', activities: ['g1.ar.ra.write.01', 'g1.ar.ra.drag.01'] },
      { id: 'ba', title: 'حرف الباء', activities: ['g1.ar.ba.write.01', 'g1.ar.ba.drag.01'] },
    ],
  },
  {
    id: 'number', subject: 'الحساب', title: 'العدّ والمقارنة',
    stages: [
      { id: 'count', title: 'من ١ إلى ٩', activities: ['g1.math.count1.drag.01', 'g1.math.count6.listen.01'] },
      { id: 'compare', title: 'أكثر وأقل', activities: ['g1.math.compare.listen.01'] },
      { id: 'teens', title: 'الأعداد بعد العشرة', activities: ['g1.math.teens.drag.01'] },
    ],
  },
  {
    id: 'operations', subject: 'الحساب', title: 'نجمع ونطرح',
    stages: [
      { id: 'operations', title: 'نضيف ونأخذ', activities: ['g1.math.add.balance.01', 'g1.math.sub.balance.01'] },
      { id: 'ten', title: 'نكوّن العشرة', activities: ['g1.math.ten.balance.01'] },
    ],
  },
  {
    id: 'shapes', subject: 'التفكير', title: 'الأشكال والأنماط',
    stages: [
      { id: 'shapes', title: 'نميّز الشكل ونقسمه', activities: ['g1.math.shapes.listen.01', 'g1.math.halves.trace.01'] },
      { id: 'patterns', title: 'نكمّل النمط', activities: ['g1.math.patterns.choose.01', 'g1.math.patterns.choose.02'] },
    ],
  },
];

const day = (time: number) => new Date(time).toDateString();

export function pathProgress(evidence: readonly Evidence[], now: number) {
  const solved = new Set<string>();
  const lastSeen = new Map<string, number>();
  const independentDays = new Map<string, Set<string>>();
  for (const entry of evidence) {
    lastSeen.set(entry.itemId, Math.max(lastSeen.get(entry.itemId) ?? 0, entry.at));
    if (entry.kind !== 'exposed_only') solved.add(entry.itemId);
    if (entry.kind === 'independent') {
      const days = independentDays.get(entry.itemId) ?? new Set<string>();
      days.add(day(entry.at));
      independentDays.set(entry.itemId, days);
    }
  }

  function due(id: string): boolean {
    const last = lastSeen.get(id);
    if (!solved.has(id) || last === undefined || last >= now) return false;
    const days = independentDays.get(id)?.size ?? 0;
    const reviewDate = new Date(last);
    reviewDate.setHours(0, 0, 0, 0);
    reviewDate.setDate(reviewDate.getDate() + (days >= 3 ? 7 : days === 2 ? 3 : 1));
    return reviewDate.getTime() <= now;
  }

  return { solved, due };
}
