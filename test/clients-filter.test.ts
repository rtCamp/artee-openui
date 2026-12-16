import { describe, expect, it } from 'vitest';

import { byIndustry } from '@/cards/Clients';

const items = [
  { name: 'Grist', industry: 'Publication and Media' },
  { name: 'Private Media', industry: 'Publication and Media' },
  { name: 'Manheim', industry: 'Automotive' },
  { name: 'Nutrabay', industry: 'eCommerce' },
];

const names = (list: readonly { name: string }[]) => list.map((item) => item.name);

describe('byIndustry', () => {
  it('shows every client when no industry is picked', () => {
    expect(names(byIndustry(items, ''))).toEqual(['Grist', 'Private Media', 'Manheim', 'Nutrabay']);
  });

  it('keeps the clients of an industry named exactly', () => {
    expect(names(byIndustry(items, 'Automotive'))).toEqual(['Manheim']);
  });

  it('matches an industry the model named in other words', () => {
    expect(names(byIndustry(items, 'media and publishing'))).toEqual(['Grist', 'Private Media']);
    expect(names(byIndustry(items, 'ECOMMERCE'))).toEqual(['Nutrabay']);
  });

  it('shows the whole wall rather than nothing when no industry shares a word', () => {
    expect(names(byIndustry(items, 'Healthcare'))).toEqual(names(items));
  });
});
