import { describe, it, expect } from 'vitest';
import { createClientSchema } from '../validators/client.schema.js';
import { createLeadSchema, updateLeadStatusSchema, assignLeadTechnicianSchema } from '../validators/lead.schema.js';
import { createQuoteSchema, convertQuoteSchema } from '../validators/quote.schema.js';
import { createJobSchema, updateJobStatusSchema, updateJobComplianceSchema, assignTechnicianSchema } from '../validators/job.schema.js';
import { createEntrySchema } from '../validators/calendar.schema.js';
import { createReminderSchema } from '../validators/reminder.schema.js';

describe('Client Schema', () => {
  it('accepts valid SA phone number with +27', () => {
    const result = createClientSchema.safeParse({
      firstName: 'Themba',
      lastName: 'Dlamini',
      phone: '+27621234567',
      clientType: 'RESIDENTIAL',
    });
    expect(result.success).toBe(true);
  });

  it('accepts valid SA phone number with 0', () => {
    const result = createClientSchema.safeParse({
      firstName: 'Themba',
      lastName: 'Dlamini',
      phone: '0621234567',
      clientType: 'RESIDENTIAL',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid phone', () => {
    const result = createClientSchema.safeParse({
      firstName: 'Themba',
      lastName: 'Dlamini',
      phone: '123',
      clientType: 'RESIDENTIAL',
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid client type', () => {
    const result = createClientSchema.safeParse({
      firstName: 'Themba',
      lastName: 'Dlamini',
      phone: '0621234567',
      clientType: 'GOVERNMENT',
    });
    expect(result.success).toBe(false);
  });
});

describe('Lead Schema', () => {
  const validLead = {
    clientId: '550e8400-e29b-41d4-a716-446655440000',
    serviceType: 'ELECTRICAL',
    title: 'New installation',
    priority: 3,
  };

  it('accepts valid lead', () => {
    expect(createLeadSchema.safeParse(validLead).success).toBe(true);
  });

  it('rejects invalid service type', () => {
    expect(createLeadSchema.safeParse({ ...validLead, serviceType: 'HVAC' }).success).toBe(false);
  });

  it('rejects priority out of range', () => {
    expect(createLeadSchema.safeParse({ ...validLead, priority: 6 }).success).toBe(false);
    expect(createLeadSchema.safeParse({ ...validLead, priority: 0 }).success).toBe(false);
  });

  describe('updateLeadStatusSchema', () => {
    it('accepts valid status transitions', () => {
      const statuses = ['NEW', 'CONTACTED', 'QUOTE_SENT', 'IN_PROGRESS', 'COMPLETED', 'LOST'];
      statuses.forEach((status) => {
        expect(updateLeadStatusSchema.safeParse({ status }).success).toBe(true);
      });
    });

    it('rejects invalid status', () => {
      expect(updateLeadStatusSchema.safeParse({ status: 'DELETED' }).success).toBe(false);
    });
  });

  describe('assignLeadTechnicianSchema', () => {
    it('accepts valid UUID', () => {
      expect(
        assignLeadTechnicianSchema.safeParse({
          technicianId: '550e8400-e29b-41d4-a716-446655440000',
        }).success
      ).toBe(true);
    });

    it('rejects non-UUID', () => {
      expect(
        assignLeadTechnicianSchema.safeParse({ technicianId: 'not-a-uuid' }).success
      ).toBe(false);
    });
  });
});

describe('Quote Schema', () => {
  const validQuote = {
    clientId: '550e8400-e29b-41d4-a716-446655440000',
    serviceType: 'SOLAR',
    description: 'Solar panel installation',
    siteAddress: '123 Main St, Tembisa',
    validUntil: '2026-04-01T00:00:00.000Z',
    lineItems: [
      { description: 'Solar panel 400W', quantity: 10, unitPrice: 2500, total: 25000 },
    ],
  };

  it('accepts valid quote', () => {
    expect(createQuoteSchema.safeParse(validQuote).success).toBe(true);
  });

  it('requires at least one line item', () => {
    expect(
      createQuoteSchema.safeParse({ ...validQuote, lineItems: [] }).success
    ).toBe(false);
  });

  it('rejects line items with missing description', () => {
    expect(
      createQuoteSchema.safeParse({
        ...validQuote,
        lineItems: [{ description: '', quantity: 1, unitPrice: 100, total: 100 }],
      }).success
    ).toBe(false);
  });

  describe('convertQuoteSchema', () => {
    it('accepts valid conversion data', () => {
      expect(
        convertQuoteSchema.safeParse({
          scheduledDate: '2026-04-15',
          technicianId: '550e8400-e29b-41d4-a716-446655440000',
        }).success
      ).toBe(true);
    });

    it('requires scheduled date', () => {
      expect(convertQuoteSchema.safeParse({}).success).toBe(false);
    });
  });
});

describe('Job Schema', () => {
  describe('updateJobStatusSchema', () => {
    it('accepts all valid statuses', () => {
      ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD'].forEach((status) => {
        expect(updateJobStatusSchema.safeParse({ status }).success).toBe(true);
      });
    });

    it('rejects invalid status', () => {
      expect(updateJobStatusSchema.safeParse({ status: 'CANCELLED' }).success).toBe(false);
    });
  });

  describe('updateJobComplianceSchema', () => {
    it('accepts COC fields', () => {
      expect(
        updateJobComplianceSchema.safeParse({ cocIssued: true, sansCompliant: true }).success
      ).toBe(true);
    });

    it('accepts partial compliance update', () => {
      expect(updateJobComplianceSchema.safeParse({ cocIssued: true }).success).toBe(true);
    });
  });

  describe('assignTechnicianSchema', () => {
    it('requires valid UUID', () => {
      expect(
        assignTechnicianSchema.safeParse({
          technicianId: '550e8400-e29b-41d4-a716-446655440000',
        }).success
      ).toBe(true);
    });

    it('rejects non-UUID', () => {
      expect(
        assignTechnicianSchema.safeParse({ technicianId: 'abc' }).success
      ).toBe(false);
    });
  });
});

describe('Calendar Schema', () => {
  it('accepts valid entry', () => {
    expect(
      createEntrySchema.safeParse({
        jobId: '550e8400-e29b-41d4-a716-446655440000',
        technicianId: '550e8400-e29b-41d4-a716-446655440001',
        startTime: '2026-04-01T09:00:00.000Z',
        endTime: '2026-04-01T17:00:00.000Z',
      }).success
    ).toBe(true);
  });

  it('rejects missing required fields', () => {
    expect(createEntrySchema.safeParse({}).success).toBe(false);
  });
});

describe('Reminder Schema', () => {
  it('accepts valid reminder', () => {
    expect(
      createReminderSchema.safeParse({
        type: 'MAINTENANCE',
        title: 'Follow up with client',
        dueDate: '2026-04-15',
        userId: '550e8400-e29b-41d4-a716-446655440000',
      }).success
    ).toBe(true);
  });

  it('rejects invalid reminder type', () => {
    expect(
      createReminderSchema.safeParse({
        type: 'INVALID_TYPE',
        title: 'Test',
        dueDate: '2026-04-15',
        userId: '550e8400-e29b-41d4-a716-446655440000',
      }).success
    ).toBe(false);
  });

  it('requires title', () => {
    expect(
      createReminderSchema.safeParse({
        type: 'FOLLOW_UP',
        title: '',
        dueDate: '2026-04-15',
        userId: '550e8400-e29b-41d4-a716-446655440000',
      }).success
    ).toBe(false);
  });
});
