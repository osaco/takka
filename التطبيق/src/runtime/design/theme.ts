/**
 * تكة — نظام واجهة مستوحى من ألعاب التعلّم ذات المسارات الواضحة.
 * أخضر تكة للخطوة التالية، وأبيض للمحتوى، مع الإبقاء على عالم الجزيرة وشخصياتها.
 */
export const theme = {
  color: {
    paper: '#F4F8F4',
    ink: '#24352C',
    journey: '#48B875',
    journeyDeep: '#2D965B',
    journeySoft: '#E6F7EC',
    accentPurple: '#7858C8',
    apricot: '#F4AD4E',
    gold: '#F5C84C',
    gentle: '#F48765',
    card: '#FFFFFF',
    sky: '#DFF2F5',
    sand: '#D9E8DD',
    leaf: '#72C983',
    fog: '#EAF2EC',
  },
  font: {
    family: "'Tajawal','Readex Pro','Segoe UI',Tahoma,Arial,sans-serif",
    title: 28,
    section: 24,
    instruction: 20,
    hint: 18,
    small: 16,
    lineHeight: 1.6,
  },
  touch: {
    action: 72,
    actionMin: 56,
    dragMin: 56,
    safeEdge: 16,
  },
  radius: { sm: 12, md: 18, lg: 26 },
} as const;

export type Theme = typeof theme;
