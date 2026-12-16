import { describe, expect, it } from 'vitest';

import { TOOL_NAMES } from '@/core/tools';
import { arteeToolProvider, toolBody, toolUrl, type ToolFetch } from '@/toolProvider';
import { CASES } from './fixtures';

/**
 * A fetch that records its calls and answers with the given status and body.
 *
 * @param status The status to answer with.
 * @param body   The JSON body to answer with.
 */
function fakeFetch(status: number, body: unknown) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetcher: ToolFetch = async (url, init) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  };
  return { calls, fetcher };
}

describe('the tool provider', () => {
  it('has one function per data tool', () => {
    const provider = arteeToolProvider('https://service.example/', {}, fakeFetch(200, {}).fetcher);
    expect(Object.keys(provider)).toEqual(TOOL_NAMES);
  });

  it('posts the args and the conversation to the tool and resolves with its result', async () => {
    const { calls, fetcher } = fakeFetch(200, { result: CASES });
    const context = { sessionId: 's1', userId: 'u1' };
    const provider = arteeToolProvider('https://service.example', context, fetcher);
    await expect(provider.case_studies({ items: [{ id: 'c1' }] })).resolves.toEqual(CASES);
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe('https://service.example/openui/tools/case_studies');
    expect(calls[0]?.init.method).toBe('POST');
    expect(JSON.parse(String(calls[0]?.init.body))).toEqual({
      args: { items: [{ id: 'c1' }] },
      session_id: 's1',
      user_id: 'u1',
    });
  });

  it('sends the args alone when the page has no conversation yet', () => {
    expect(toolBody({ name: 'Sam' }, undefined)).toEqual({ args: { name: 'Sam' } });
    expect(toolBody({}, { sessionId: '', userId: 'u1' })).toEqual({ args: {}, user_id: 'u1' });
  });

  it('rejects on a failed request or a body without a result', async () => {
    const failed = arteeToolProvider('https://service.example/', {}, fakeFetch(429, {}).fetcher);
    await expect(failed.quote({ name: 'Sam' })).rejects.toThrow('status 429');
    const empty = arteeToolProvider('https://service.example/', {}, fakeFetch(200, {}).fetcher);
    await expect(empty.products({})).rejects.toThrow('no result');
    const nothing = arteeToolProvider(
      'https://service.example/',
      {},
      fakeFetch(200, { result: null }).fetcher,
    );
    await expect(nothing.quote({ name: 'Sam' })).resolves.toBeNull();
  });

  it('builds the endpoint with or without a trailing slash', () => {
    expect(toolUrl('https://a.example', 'ready')).toBe('https://a.example/openui/tools/ready');
    expect(toolUrl('https://a.example/', 'ready')).toBe('https://a.example/openui/tools/ready');
  });

  it('takes the tools from another path', async () => {
    expect(toolUrl('https://a.example/', 'ready', 'v1/openui/tools/')).toBe(
      'https://a.example/v1/openui/tools/ready',
    );
    expect(toolUrl('https://a.example/', 'ready', '/api/tools')).toBe(
      'https://a.example/api/tools/ready',
    );
    expect(toolUrl('https://a.example/tools/', 'ready', '')).toBe('https://a.example/tools/ready');
    const { calls, fetcher } = fakeFetch(200, { result: null });
    const provider = arteeToolProvider('https://a.example/', { path: 'data/' }, fetcher);
    await provider.ready({ title: 'Move' });
    expect(calls[0]?.url).toBe('https://a.example/data/ready');
  });

  it('answers the same call once, and fetches again after a failure', async () => {
    const { calls, fetcher } = fakeFetch(200, { result: CASES });
    const provider = arteeToolProvider('https://a.example/', {}, fetcher);
    await provider.case_studies({ items: [{ id: 'c1' }] });
    await provider.case_studies({ items: [{ id: 'c1' }] });
    expect(calls).toHaveLength(1);
    await provider.case_studies({ items: [{ id: 'c2' }] });
    expect(calls).toHaveLength(2);

    let status = 500;
    const flaky: ToolFetch = async () =>
      new Response(JSON.stringify({ result: CASES }), { status });
    const retried = arteeToolProvider('https://a.example/', {}, flaky);
    await expect(retried.case_studies({ items: [] })).rejects.toThrow('status 500');
    status = 200;
    await expect(retried.case_studies({ items: [] })).resolves.toEqual(CASES);
  });
});
