import { tagSchemaId } from '@openuidev/lang-core';
import { reactive } from '@openuidev/lang-core/runtime';
import { z } from 'zod';

import { metric } from '@/core/content';

export const caseStudy = z.object({
  url: z.string(),
  title: z.string(),
  client: z.string(),
  industry: z.string().optional(),
  summary: z.string().optional(),
  metrics: z.array(metric),
  match: z.string().optional(),
});

export const casesData = z.object({ items: z.array(caseStudy) });

export const quoteData = z.object({
  text: z.string(),
  name: z.string(),
  role: z.string().optional(),
  url: z.string(),
});

export const readingItem = z.object({
  url: z.string(),
  title: z.string(),
  type: z.string(),
  minutes: z.number().optional(),
});

export const readingData = z.object({
  title: z.string().optional(),
  items: z.array(readingItem),
});

export const clientItem = z.object({
  name: z.string(),
  url: z.string().optional(),
  industry: z.string().optional(),
});

export const clientsData = z.object({
  title: z.string().optional(),
  items: z.array(clientItem),
});

export const servicesData = z.object({
  items: z.array(z.object({ name: z.string(), line: z.string() })),
  focus: z.array(z.string()).optional(),
});

export const productData = z.object({
  name: z.string(),
  promise: z.string(),
  features: z.array(z.string()),
  packaging: z.string().optional(),
  url: z.string(),
  logo: z.string().optional(),
});

export const productsData = z.object({
  items: z.array(
    z.object({
      name: z.string(),
      promise: z.string(),
      url: z.string(),
      logo: z.string().optional(),
    }),
  ),
});

export const redirectData = z.object({
  name: z.string(),
  url: z.string(),
  reason: z.string(),
});

export const readyData = z.object({
  id: z.string(),
  question: z.string(),
  questions: z.array(z.object({ text: z.string(), weight: z.number() })),
  bands: z.array(z.object({ min: z.number(), label: z.string(), meaning: z.string() })),
});

const NAMES: [z.ZodObject, string][] = [
  [casesData, 'CasesData'],
  [quoteData, 'QuoteData'],
  [readingData, 'ReadingData'],
  [clientsData, 'ClientsData'],
  [servicesData, 'ServicesData'],
  [productData, 'ProductData'],
  [productsData, 'ProductsData'],
  [redirectData, 'RedirectData'],
  [readyData, 'ReadyData'],
];

for (const [schema, name] of NAMES) {
  tagSchemaId(schema, name);
}

export const casesProps = z.object({ data: casesData });

export const quoteProps = z.object({ data: quoteData.nullable() });

export const readingProps = z.object({ data: readingData });

export const clientsProps = z.object({
  data: clientsData,
  industry: reactive(z.string().optional()),
});

export const servicesProps = z.object({ data: servicesData });

export const productProps = z.object({ data: productData.nullable() });

export const productsProps = z.object({ data: productsData });

export const redirectProps = z.object({ data: redirectData.nullable() });

export const readyProps = z.object({ data: readyData.nullable() });
