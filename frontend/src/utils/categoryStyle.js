// أيقونة افتراضية لكل فئة حسب كلمات مفتاحية بالاسم (عربي/إنجليزي)
// أي فئة جديدة مش متعرفة بتاخد الأيقونة الافتراضية تلقائيًا
const CATEGORY_ICON_MAP = [
  { keywords: ['food', 'طعام', 'غذاء', 'أكل'], icon: 'restaurant' },
  { keywords: ['toy', 'لعب', 'ألعاب'], icon: 'toys' },
  { keywords: ['health', 'صحة', 'دواء', 'علاج'], icon: 'health_and_safety' },
  { keywords: ['groom', 'عناية', 'نظافة'], icon: 'clean_hands' },
  { keywords: ['dog', 'كلاب', 'كلب'], icon: 'pets' },
  { keywords: ['cat', 'قطط', 'قطة'], icon: 'pets' },
  { keywords: ['bird', 'طيور', 'طير'], icon: 'flutter_dash' },
  { keywords: ['accessor', 'اكسسوار', 'إكسسوار'], icon: 'checkroom' },
]
const DEFAULT_ICON = 'category'

export const CATEGORY_COLOR_STYLES = [
  'bg-primary/5 text-primary',
  'bg-secondary/10 text-secondary',
]

export function getCategoryIcon(name = '') {
  const lower = name.toLowerCase()
  const match = CATEGORY_ICON_MAP.find((entry) =>
    entry.keywords.some((k) => lower.includes(k))
  )
  return match ? match.icon : DEFAULT_ICON
}