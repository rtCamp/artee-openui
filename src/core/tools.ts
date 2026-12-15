import type { ToolSpec } from '@openuidev/lang-core';
import { z } from 'zod';

import { metric } from '@/core/content';
import {
  casesData,
  clientsData,
  productData,
  productsData,
  quoteData,
  readingData,
  readyData,
  redirectData,
  servicesData,
} from '@/core/data';

export const TOOLS = {
  case_studies: {
    args: z.object({
      items: z.array(z.object({ id: z.string(), metrics: z.array(metric).optional() })),
    }),
    result: casesData,
    empty: { items: [] },
    description: 'Case studies by id, each with its published metrics, for Cases.',
  },
  quote: {
    args: z.object({ name: z.string().optional(), case: z.string().optional() }),
    result: quoteData,
    empty: null,
    description: "A client's testimonial, by the person's name or a case study id, for Quote.",
  },
  reading: {
    args: z.object({ title: z.string().optional(), items: z.array(z.string()) }),
    result: readingData,
    empty: { items: [] },
    description: 'Pages of the site by URL, with their type and reading time, for Reading.',
  },
  clients: {
    args: z.object({
      title: z.string().optional(),
      industry: z.string().optional(),
      names: z.array(z.string()).optional(),
    }),
    result: clientsData,
    empty: { items: [] },
    description: 'Clients, all or by industry or names, each with its case study, for Clients.',
  },
  services: {
    args: z.object({ focus: z.array(z.string()).optional() }),
    result: servicesData,
    empty: { items: [] },
    description: 'The service lines, the focused ones marked, for Services.',
  },
  product: {
    args: z.object({ name: z.string() }),
    result: productData,
    empty: null,
    description: 'One product by name, with its features and page, for Product.',
  },
  products: {
    args: z.object({}),
    result: productsData,
    empty: { items: [] },
    description: 'Every product, each with what it does and its page, for Products.',
  },
  redirect: {
    args: z.object({ name: z.string() }),
    result: redirectData,
    empty: null,
    description: 'Another site by name, with why the topic lives there, for Redirect.',
  },
  ready: {
    args: z.object({ title: z.string() }),
    result: readyData,
    empty: null,
    description: 'A readiness check with its questions and score bands, for Ready.',
  },
} as const;

export type ToolName = keyof typeof TOOLS;

export type ToolArgs = { [N in ToolName]: z.infer<(typeof TOOLS)[N]['args']> };

export type ToolResults = {
  [N in ToolName]: z.infer<(typeof TOOLS)[N]['result']> | (typeof TOOLS)[N]['empty'];
};

export const TOOL_NAMES = Object.keys(TOOLS) as ToolName[];

/**
 * Pure: a tool's result schema as it can come back: null for a tool whose
 * empty value is null (nothing found), else its result.
 *
 * @param name The tool's name.
 */
export function toolOutput(name: ToolName): z.ZodType {
  const { result, empty } = TOOLS[name];
  return empty === null ? result.nullable() : result;
}

/**
 * Pure: the tool descriptors for OpenUI's prompt: each tool's name, what it
 * returns, its arguments and its result, as JSON Schema. A tool that finds
 * nothing returns its empty value, which is also the Query default to write.
 */
export function toolSpecs(): ToolSpec[] {
  return TOOL_NAMES.map((name) => ({
    name,
    description: TOOLS[name].description,
    inputSchema: z.toJSONSchema(TOOLS[name].args),
    outputSchema: z.toJSONSchema(toolOutput(name)),
    annotations: { readOnlyHint: true },
  }));
}

export const TOOL_SPECS = toolSpecs();
