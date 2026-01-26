export const POINTS_PER_PRESENTATION = 10;

export const POINTS_PACKAGES = [
  { id: 'starter', name: '入门包', points: 100, priceCents: 990, currency: 'CNY' },
  { id: 'plus', name: '进阶包', points: 300, priceCents: 2490, currency: 'CNY' },
  { id: 'pro', name: '专业包', points: 800, priceCents: 5990, currency: 'CNY' },
];

export const findPointsPackage = (packageId: string) =>
  POINTS_PACKAGES.find((pkg) => pkg.id === packageId) || null;
