import { ArrowUpRight, Check, ExternalLink } from 'lucide-react';
import { useState } from 'react';

import { Framed } from '@/cards/Frame';
import { DataCard, Link, list } from '@/cards/shared';
import { siteHost } from '@/cards/text';
import { useArteeCards, useCardActions, useReadOnly } from '@/context';
import type { PropsOf } from '@/core/specs';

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
 * One of our products: what it does, how we sell it, a demo request (left
 * out in a read-only chat) and its page, with the page's featured image when
 * the page gives one; a skeleton while its Query loads.
 *
 * @param props      The card.
 * @param props.card The product, from its Query.
 */
export function Product({ card }: { card: PropsOf<'Product'> }) {
  const { book } = useCardActions();
  const readOnly = useReadOnly();
  const product = card.data;
  const image = useArteeCards().image?.(product?.url ?? '');
  const features = list(product?.features);
  return (
    <DataCard kind="product" empty={!product?.name}>
      {() =>
        product && (
          <Framed kind="product">
            <div className={`aipwc-product${image ? ' has-image' : ''}`}>
              <div className="aipwc-product__body">
                <p className="aipwc-product__name">
                  <ProductMark name={product.name} logo={product.logo} />
                  {product.name}
                </p>
                <p className="aipwc-product__promise">{product.promise}</p>
                {features.length > 0 && (
                  <ul className="aipwc-ticks">
                    {features.map((feature, index) => (
                      <li key={index}>
                        <Check className="aipwc-ticks__icon" aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {product.packaging && <p className="aipwc-product__pack">{product.packaging}</p>}
                <div className="aipwc-product__actions">
                  {!readOnly && (
                    <button
                      type="button"
                      className="aipwc-button aipwc-button--primary aipwc-button--sm"
                      onClick={() => book(`I’d like a demo of ${product.name}.`)}
                    >
                      Book a demo
                    </button>
                  )}
                  {product.url && (
                    <Link className="aipwc-button aipwc-button--sm" href={product.url}>
                      {`See ${product.name}`}
                    </Link>
                  )}
                </div>
              </div>
              {image && (
                <div className="aipwc-product__visual">
                  <img src={image} alt="" loading="lazy" decoding="async" />
                </div>
              )}
            </div>
          </Framed>
        )
      }
    </DataCard>
  );
}

/**
 * Every one of our products, each with its logo and what it does; picking one
 * asks about it (off in a read-only chat), and its link opens its page. A
 * skeleton while its Query loads.
 *
 * @param props      The card.
 * @param props.card The products, from their Query.
 */
export function Products({ card }: { card: PropsOf<'Products'> }) {
  const { send } = useCardActions();
  const readOnly = useReadOnly();
  const items = list(card.data?.items);
  return (
    <DataCard kind="products" empty={items.length === 0}>
      {() => (
        <Framed kind="products" title="Our products">
          <ul className="aipwc-products" aria-label="Our products">
            {items.map((item, index) => (
              <li key={index} className="aipwc-products__item">
                <button
                  type="button"
                  className="aipwc-products__pick"
                  disabled={readOnly}
                  onClick={() => send(`Tell me about ${item.name}.`)}
                >
                  <ProductMark name={item.name ?? ''} logo={item.logo} />
                  <span className="aipwc-products__text">
                    <span className="aipwc-products__name">{item.name}</span>
                    <span className="aipwc-products__promise">{item.promise}</span>
                  </span>
                </button>
                {item.url && (
                  <Link
                    className="aipwc-products__link"
                    href={item.url}
                    label={`See ${item.name}, opens in a new tab`}
                  >
                    <ArrowUpRight className="aipwc-icon aipwc-icon--sm" aria-hidden="true" />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </Framed>
      )}
    </DataCard>
  );
}

/**
 * A topic that lives on another site: the site, why it lives there and the
 * link to it; a skeleton while its Query loads.
 *
 * @param props      The card.
 * @param props.card The other site, from its Query.
 */
export function Redirect({ card }: { card: PropsOf<'Redirect'> }) {
  const site = card.data;
  return (
    <DataCard kind="redirect" empty={!site?.url}>
      {() =>
        site && (
          <Framed kind="redirect">
            <div className="aipwc-redirect">
              <span className="aipwc-redirect__mark" aria-hidden="true">
                {(site.name ?? '').charAt(0).toUpperCase()}
              </span>
              <div className="aipwc-redirect__text">
                <p className="aipwc-redirect__name">
                  {site.name}
                  <span className="aipwc-redirect__host">{siteHost(site.url)}</span>
                </p>
                <p className="aipwc-redirect__reason">{site.reason}</p>
              </div>
              <Link className="aipwc-button aipwc-button--primary aipwc-button--sm" href={site.url}>
                {`Open ${siteHost(site.url)}`}
                <ExternalLink className="aipwc-icon aipwc-icon--sm" aria-hidden="true" />
              </Link>
            </div>
          </Framed>
        )
      }
    </DataCard>
  );
}
