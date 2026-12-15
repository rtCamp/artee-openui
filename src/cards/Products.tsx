import { ArrowUpRight, Check, ExternalLink } from 'lucide-react';
import { useState } from 'react';

import { useArteeCards, useCardActions } from '../context.js';
import type { CardProps } from '../schemas.js';
import { Framed } from './Frame.js';
import { siteHost } from './text.js';

/**
 * A product's logo, or its first letter on a tile when it has none or the
 * image fails to load.
 *
 * @param props      The product.
 * @param props.name The product's name.
 * @param props.logo The logo's address.
 */
export function ProductMark({ name, logo }: { name: string; logo?: string | undefined }) {
  const [failed, setFailed] = useState(false);
  if (logo && !failed) {
    return (
      <span className="aipwc-product__mark has-logo" aria-hidden="true">
        <img src={logo} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} />
      </span>
    );
  }
  return (
    <span
      className="aipwc-product__mark"
      data-initial={name.trim().charAt(0).toUpperCase()}
      aria-hidden="true"
    />
  );
}

/**
 * One of our products: what it does, how we sell it, a demo request and its
 * page, with the page's featured image when the page gives one.
 *
 * @param props      The card.
 * @param props.card The product.
 */
export function Product({ card }: { card: CardProps<'product'> }) {
  const { book } = useCardActions();
  const image = useArteeCards().image?.(card.url);
  return (
    <Framed kind="product">
      <div className={`aipwc-product${image ? ' has-image' : ''}`}>
        <div className="aipwc-product__body">
          <p className="aipwc-product__name">
            <ProductMark name={card.name} logo={card.logo} />
            {card.name}
          </p>
          <p className="aipwc-product__promise">{card.promise}</p>
          {card.features.length > 0 && (
            <ul className="aipwc-ticks">
              {card.features.map((feature) => (
                <li key={feature}>
                  <Check className="aipwc-ticks__icon" aria-hidden="true" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          )}
          {card.packaging && <p className="aipwc-product__pack">{card.packaging}</p>}
          <div className="aipwc-product__actions">
            <button
              type="button"
              className="aipwc-button aipwc-button--primary aipwc-button--sm"
              onClick={() => book(`I’d like a demo of ${card.name}.`)}
            >
              Book a demo
            </button>
            <a
              className="aipwc-button aipwc-button--sm"
              href={card.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {`See ${card.name}`}
            </a>
          </div>
        </div>
        {image && (
          <div className="aipwc-product__visual">
            <img src={image} alt="" loading="lazy" decoding="async" />
          </div>
        )}
      </div>
    </Framed>
  );
}

/**
 * Every one of our products, each with its logo and what it does; picking one
 * asks about it, and its link opens its page.
 *
 * @param props      The card.
 * @param props.card The products.
 */
export function Products({ card }: { card: CardProps<'products'> }) {
  const { send } = useCardActions();
  return (
    <Framed kind="products" title="Our products">
      <ul className="aipwc-products" aria-label="Our products">
        {card.items.map((item) => (
          <li key={item.name} className="aipwc-products__item">
            <button
              type="button"
              className="aipwc-products__pick"
              onClick={() => send(`Tell me about ${item.name}.`)}
            >
              <ProductMark name={item.name} logo={item.logo} />
              <span className="aipwc-products__text">
                <span className="aipwc-products__name">{item.name}</span>
                <span className="aipwc-products__promise">{item.promise}</span>
              </span>
            </button>
            <a
              className="aipwc-products__link"
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`See ${item.name}, opens in a new tab`}
            >
              <ArrowUpRight className="aipwc-icon aipwc-icon--sm" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </Framed>
  );
}

/**
 * A topic that lives on another site: the site, why it lives there and the
 * link to it.
 *
 * @param props      The card.
 * @param props.card The other site.
 */
export function Redirect({ card }: { card: CardProps<'redirect'> }) {
  const host = siteHost(card.url);
  return (
    <Framed kind="redirect">
      <div className="aipwc-redirect">
        <span className="aipwc-redirect__mark" aria-hidden="true">
          {card.name.charAt(0).toUpperCase()}
        </span>
        <div className="aipwc-redirect__text">
          <p className="aipwc-redirect__name">
            {card.name}
            <span className="aipwc-redirect__host">{host}</span>
          </p>
          <p className="aipwc-redirect__reason">{card.reason}</p>
        </div>
        <a
          className="aipwc-button aipwc-button--primary aipwc-button--sm"
          href={card.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {`Open ${host}`}
          <ExternalLink className="aipwc-icon aipwc-icon--sm" aria-hidden="true" />
        </a>
      </div>
    </Framed>
  );
}
