export type GardenPath = {
  id: 'kitchen' | 'pollinator' | 'windowsill';
  number: string;
  title: string;
  description: string;
  href: string;
  categorySlug: 'vegetable-seeds' | 'flower-seeds' | 'herb-seeds';
};

export const gardenPaths: GardenPath[] = [
  {
    id: 'kitchen',
    number: '01',
    title: 'Kitchen Garden',
    description: 'Vegetables for everyday meals, from tomatoes to leafy greens.',
    href: '/shop?cat=vegetable-seeds',
    categorySlug: 'vegetable-seeds',
  },
  {
    id: 'pollinator',
    number: '02',
    title: 'Pollinator Patch',
    description: 'Flower seeds for color, cut stems, and garden visitors.',
    href: '/shop?cat=flower-seeds',
    categorySlug: 'flower-seeds',
  },
  {
    id: 'windowsill',
    number: '03',
    title: 'Windowsill Herbs',
    description: 'Culinary herbs sized for a bright sill or small container.',
    href: '/shop?cat=herb-seeds',
    categorySlug: 'herb-seeds',
  },
];

export const guideTeasers = [
  { title: 'Starting Tomatoes from Seed', readTime: '6 min read', href: '/garden-guide', categorySlug: 'vegetable-seeds' },
  { title: 'When to Plant Herbs', readTime: '4 min read', href: '/garden-guide', categorySlug: 'herb-seeds' },
  { title: 'Composting Basics', readTime: '8 min read', href: '/garden-guide', categorySlug: 'grow-supplies' },
] as const;
