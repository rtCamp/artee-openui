import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ArteeCards, type ArteeCardsProps } from '@/ArteeCards';

import { CARDS, ask, compare, handoff } from './fixtures';

function render(props: Omit<ArteeCardsProps, 'onAction'>): string {
  return renderToStaticMarkup(<ArteeCards {...props} onAction={() => undefined} />);
}

describe('a reply drawn by ArteeCards', () => {
  it('draws a comparison in its frame, the recommended column marked', () => {
    const html = render({ cards: [compare] });
    expect(html).toContain('class="artee-cards"');
    expect(html).toContain('aipwc-show aipwc-show--compare');
    expect(html).toContain('<h3 class="aipwc-show__head">AEM and WordPress</h3>');
    expect(html).toContain('class="is-recommended"');
    expect(html).toContain('(recommended)');
  });

  it('draws an open question with its options, and nothing once answered', () => {
    const open = render({ cards: [ask] });
    expect(open).toContain('aipwc-next__question');
    expect(open).toContain('Which platform does your website run on today?');
    expect(open).toContain('<span class="aipwc-next__label">Another CMS</span>');
    expect(open).toContain('data-ask="q1"');
    expect(render({ cards: [ask], questions: { q1: { answer: 'WordPress' } } })).not.toContain(
      'aipwc-next',
    );
    expect(render({ cards: [ask], questions: { q1: { open: false } } })).not.toContain(
      'aipwc-next',
    );
    expect(render({ cards: [ask], questions: { q1: { disabled: true } } })).toContain('disabled');
  });

  it('draws a readiness check, then its score once answered', () => {
    expect(render({ cards: [CARDS.ready] })).toContain('0 of 2 answered');
    const done = render({
      cards: [CARDS.ready],
      questions: { r1: { answer: 'Readiness score: 80 of 100, Ready.' } },
    });
    expect(done).toContain('aipwc-ready--done');
    expect(done).toContain('<p class="aipwc-gauge__band">Ready</p>');
  });

  it('draws the site cards with their own markup', () => {
    const html = render({
      cards: [CARDS.services, CARDS.product, CARDS.redirect, CARDS.meme],
      mascot: 'https://example.com/mascot.webp',
    });
    expect(html).toContain('aipwc-service is-focus');
    expect(html).toContain('Fits what you told us');
    expect(html).toContain('Book a demo');
    expect(html).toContain('Open example.org/video');
    expect(html).toContain('src="https://example.com/mascot.webp"');
  });

  it("places the page's handoff form under the brief, and draws nothing without one", () => {
    expect(render({ cards: [handoff] })).not.toContain('aipwc-handoff');
    const html = render({
      cards: [handoff],
      team: { name: 'Sam', responseTime: 'We reply within a day.' },
      renderHandoffForm: (card) => <form className="page-form">{card.rows.length} rows</form>,
    });
    expect(html).toContain('Sam reads every message.');
    expect(html).toContain('Move a news site to WordPress');
    expect(html).toContain('<form class="page-form">2 rows</form>');
    const sent = render({
      cards: [handoff],
      sent: ['h1'],
      renderHandoffForm: (_card, state) => (state.sent ? <p>Book a call</p> : null),
    });
    expect(sent).toContain('Message sent');
    expect(sent).toContain('<p>Book a call</p>');
  });

  it("leaves the whole open handoff card to a page's form that draws it", () => {
    const html = render({
      cards: [handoff],
      handoffFormCard: true,
      renderHandoffForm: (card) => <form className="page-card">{card.id}</form>,
    });
    expect(html).toContain('<form class="page-card">h1</form>');
    expect(html).not.toContain('aipwc-handoff');
  });

  it('turns suggestions off while the reply streams', () => {
    const suggestions = { kind: 'suggestions', items: [{ label: 'How long does it take?' }] };
    expect(render({ cards: [suggestions] })).not.toContain('disabled');
    expect(render({ cards: [suggestions], streaming: true })).toContain('disabled');
  });

  it('draws nothing for a kind it does not model', () => {
    expect(render({ cards: [{ kind: 'pattern', pattern: 'hero', data: {} }] })).toContain(
      '<div class="artee-cards"></div>',
    );
  });
});
