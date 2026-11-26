import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import http from 'node:http';
import { app } from '../app.js';

describe('Smart Campus Express Server API Integration Suite', () => {
  let server: http.Server;
  let baseUrl: string;

  before(async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const address = server.address();
        if (typeof address === 'object' && address !== null) {
          baseUrl = `http://127.0.0.1:${address.port}`;
        }
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise<void>((resolve) => {
      server.close(() => resolve());
    });
  });

  it('GET /api/health returns 200 and healthy status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.strictEqual(res.status, 200);
    const data = (await res.json()) as any;
    assert.strictEqual(data.status, 'healthy');
    assert.strictEqual(data.service, 'smart-campus-api-server');
  });

  it('GET /api/v1/health returns 200 and healthy status', async () => {
    const res = await fetch(`${baseUrl}/api/v1/health`);
    assert.strictEqual(res.status, 200);
    const data = (await res.json()) as any;
    assert.strictEqual(data.status, 'healthy');
  });

  it('GET /api/v1/fees/methods returns supported payment methods', async () => {
    const res = await fetch(`${baseUrl}/api/v1/fees/methods`);
    assert.strictEqual(res.status, 200);
    const data = (await res.json()) as any;
    assert.strictEqual(data.success, true);
    assert.ok(Array.isArray(data.data.methods));
    assert.ok(data.data.methods.length > 0);
  });

  it('POST /api/v1/fees/charge executes valid payment and issues receipt', async () => {
    const payload = {
      customerEmail: 'test.student@smartcampus.edu',
      studentName: 'Test Student',
      rollNumber: 'SC20260099',
      invoiceId: 'INV-2026-TEST-01',
      subtotal: 5000,
      discount: 0,
      tax: 0,
      amount: 5000,
      currency: 'INR',
      method: 'UPI',
      details: { upiId: 'teststudent@upi' },
      simulateDecline: false,
    };
    const res = await fetch(`${baseUrl}/api/v1/fees/charge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.strictEqual(res.status, 200);
    const data = (await res.json()) as any;
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.transaction.status, 'succeeded');
    assert.ok(data.receipt.receiptNumber.startsWith('RCPT-'));
  });

  it('GET /api/v1/ai/status returns provider status and capabilities', async () => {
    const res = await fetch(`${baseUrl}/api/v1/ai/status`);
    assert.strictEqual(res.status, 200);
    const data = (await res.json()) as any;
    assert.strictEqual(data.success, true);
    assert.ok(data.data.provider);
  });

  it('GET /api/v1/unknown-endpoint returns 404 with error payload', async () => {
    const res = await fetch(`${baseUrl}/api/v1/unknown-endpoint`);
    assert.strictEqual(res.status, 404);
    const data = (await res.json()) as any;
    assert.strictEqual(data.success, false);
    assert.ok(data.error.includes('Endpoint not found'));
  });
});
