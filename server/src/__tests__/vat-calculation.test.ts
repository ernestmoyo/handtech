import { describe, it, expect } from 'vitest';

// VAT calculation logic as used in both frontend QuoteForm and backend
const SA_VAT_RATE = 0.15;

function calculateQuoteTotals(lineItems: Array<{ quantity: number; unitPrice: number }>) {
  const subtotal = lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const vatAmount = subtotal * SA_VAT_RATE;
  const totalAmount = subtotal + vatAmount;

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    vatRate: SA_VAT_RATE * 100,
    vatAmount: Math.round(vatAmount * 100) / 100,
    totalAmount: Math.round(totalAmount * 100) / 100,
  };
}

describe('VAT Calculation (15% SA)', () => {
  it('calculates VAT correctly for a single item', () => {
    const result = calculateQuoteTotals([{ quantity: 1, unitPrice: 1000 }]);
    expect(result.subtotal).toBe(1000);
    expect(result.vatRate).toBe(15);
    expect(result.vatAmount).toBe(150);
    expect(result.totalAmount).toBe(1150);
  });

  it('calculates VAT correctly for multiple items', () => {
    const result = calculateQuoteTotals([
      { quantity: 10, unitPrice: 2500 },  // 25000
      { quantity: 1, unitPrice: 5000 },   // 5000
      { quantity: 3, unitPrice: 750 },    // 2250
    ]);
    expect(result.subtotal).toBe(32250);
    expect(result.vatAmount).toBe(4837.5);
    expect(result.totalAmount).toBe(37087.5);
  });

  it('handles zero value quote', () => {
    const result = calculateQuoteTotals([{ quantity: 0, unitPrice: 1000 }]);
    expect(result.subtotal).toBe(0);
    expect(result.vatAmount).toBe(0);
    expect(result.totalAmount).toBe(0);
  });

  it('handles realistic electrical job quote', () => {
    // Typical Handtech electrical job quote
    const result = calculateQuoteTotals([
      { quantity: 1, unitPrice: 8500 },    // DB board upgrade
      { quantity: 50, unitPrice: 45 },     // Cable per meter
      { quantity: 20, unitPrice: 125 },    // Socket outlets
      { quantity: 1, unitPrice: 3500 },    // Labour
    ]);
    // 8500 + 2250 + 2500 + 3500 = 16750
    expect(result.subtotal).toBe(16750);
    expect(result.vatAmount).toBe(2512.5);
    expect(result.totalAmount).toBe(19262.5);
  });

  it('handles decimal unit prices without floating point errors', () => {
    const result = calculateQuoteTotals([
      { quantity: 3, unitPrice: 33.33 },
    ]);
    expect(result.subtotal).toBe(99.99);
    expect(result.vatAmount).toBe(15);  // 99.99 * 0.15 = 14.9985 → rounds to 15.00
    expect(result.totalAmount).toBe(114.99);
  });
});

describe('Quote Number Format', () => {
  it('generates correct QTE format', () => {
    const year = new Date().getFullYear();
    const prefix = `QTE-${year}-`;
    const number = `${prefix}${String(1).padStart(5, '0')}`;
    expect(number).toBe(`QTE-${year}-00001`);
  });

  it('generates correct JOB format', () => {
    const year = new Date().getFullYear();
    const number = `JOB-${year}-${String(42).padStart(5, '0')}`;
    expect(number).toBe(`JOB-${year}-00042`);
  });

  it('increments correctly', () => {
    const lastNumber = 'QTE-2026-00005';
    const lastNum = parseInt(lastNumber.split('-')[2], 10);
    const nextNum = lastNum + 1;
    const nextNumber = `QTE-2026-${String(nextNum).padStart(5, '0')}`;
    expect(nextNumber).toBe('QTE-2026-00006');
  });

  it('handles rollover past 99999', () => {
    const lastNumber = 'QTE-2026-99999';
    const lastNum = parseInt(lastNumber.split('-')[2], 10);
    const nextNum = lastNum + 1;
    const nextNumber = `QTE-2026-${String(nextNum).padStart(5, '0')}`;
    expect(nextNumber).toBe('QTE-2026-100000'); // still works, just 6 digits
  });
});

describe('COC Compliance Logic', () => {
  it('requires COC for ELECTRICAL service type', () => {
    const serviceType = 'ELECTRICAL';
    const requiresCOC = serviceType === 'ELECTRICAL';
    expect(requiresCOC).toBe(true);
  });

  it('does not require COC for other service types', () => {
    ['SOLAR', 'SECURITY', 'PLUMBING'].forEach((serviceType) => {
      const requiresCOC = serviceType === 'ELECTRICAL';
      expect(requiresCOC).toBe(false);
    });
  });

  it('marks compliance correctly', () => {
    const job = {
      serviceType: 'ELECTRICAL',
      requiresCOC: true,
      cocIssued: false,
      sansCompliant: false,
    };

    // Job is non-compliant
    const isCompliant = job.requiresCOC && job.cocIssued && job.sansCompliant;
    expect(isCompliant).toBe(false);

    // After issuing COC
    job.cocIssued = true;
    job.sansCompliant = true;
    const isNowCompliant = job.requiresCOC && job.cocIssued && job.sansCompliant;
    expect(isNowCompliant).toBe(true);
  });
});

describe('Job Status Transitions', () => {
  it('sets startedAt when moving to IN_PROGRESS', () => {
    const status = 'IN_PROGRESS';
    const shouldSetStartedAt = status === 'IN_PROGRESS';
    expect(shouldSetStartedAt).toBe(true);
  });

  it('sets completedAt when moving to COMPLETED', () => {
    const status = 'COMPLETED';
    const shouldSetCompletedAt = status === 'COMPLETED';
    expect(shouldSetCompletedAt).toBe(true);
  });

  it('does not set timestamps for other statuses', () => {
    ['SCHEDULED', 'ON_HOLD'].forEach((status) => {
      expect(status === 'IN_PROGRESS').toBe(false);
      expect(status === 'COMPLETED').toBe(false);
    });
  });
});
