import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { NextRequest } from 'next/server';

const findFirst = vi.fn();
const getPublic = vi.fn();
vi.mock('@/lib/db', () => ({ db: { tierCertificate: { findFirst } } }));
vi.mock('@/lib/dual-client', () => ({ objects: { getPublic } }));

const { GET } = await import('../../app/api/tier-certificates/[dualObjectId]/route');
const get = (id: string) => GET({} as NextRequest, { params: Promise.resolve({ dualObjectId: id }) });

beforeEach(() => {
  vi.stubEnv('DUAL_TIER_CERT_TEMPLATE_ID', 'tmpl');
  findFirst.mockReset();
  getPublic.mockReset().mockResolvedValue({ template_id: 'tmpl', custom: { tier: 'BUILDER', username: 'Naca', serial: '3' } });
});

describe('GET /api/tier-certificates/:id', () => {
  it('serves a certificate we issued', async () => {
    findFirst.mockResolvedValue({ id: 'row1' });
    const res = await get('obj1');
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ tier: 'BUILDER', username: 'Naca', serial: 3 });
    expect(findFirst.mock.calls[0][0].where).toEqual({ dualObjectId: 'obj1' });
  });

  it('rejects an object minted from our template by someone else', async () => {
    findFirst.mockResolvedValue(null);
    expect((await get('fake')).status).toBe(404);
  });
});
