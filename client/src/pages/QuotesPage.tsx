import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FileText, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ServiceTypeBadge } from '@/components/shared/ServiceTypeBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { useQuotes, useCreateQuote } from '@/hooks/useQuotes';
import QuoteForm, { type QuoteFormValues } from '@/components/quotes/QuoteForm';
import { formatZAR, formatDate } from '@/lib/utils';
import { SERVICE_TYPES, QUOTE_STATUSES } from '@/lib/constants';

export default function QuotesPage() {
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuotes({
    page, limit: 20,
    search: search || undefined,
    status: statusFilter || undefined,
    serviceType: serviceFilter || undefined,
  });
  const createQuote = useCreateQuote();
  const quotes = data?.data ?? [];
  const pagination = data?.pagination;

  const handleCreate = async (values: QuoteFormValues) => {
    const lineItems = values.lineItems.map((li) => ({ ...li, total: li.quantity * li.unitPrice }));
    await createQuote.mutateAsync({ ...values, lineItems, validUntil: new Date(values.validUntil).toISOString() });
    setShowForm(false);
  };

  const sel = 'h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy/20';

  return (
    <div>
      <PageHeader title="Quotes" subtitle="Create and manage quotations" actions={
        <Button onClick={() => setShowForm(true)} className="gap-2"><Plus className="h-4 w-4" />Create Quote</Button>
      } />

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input placeholder="Search quotes..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-10" />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className={sel}>
          <option value="">All Statuses</option>
          {QUOTE_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <select value={serviceFilter} onChange={(e) => { setServiceFilter(e.target.value); setPage(1); }} className={sel}>
          <option value="">All Services</option>
          {SERVICE_TYPES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="mt-8 text-center text-gray-500">Loading...</div>
      ) : quotes.length === 0 ? (
        <div className="mt-8"><EmptyState icon={FileText} title="No quotes yet" description="Create your first quote to get started" action={<Button onClick={() => setShowForm(true)}>Create Quote</Button>} /></div>
      ) : (
        <>
          <div className="mt-4 overflow-x-auto rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['Quote #', 'Client', 'Service', 'Status', 'Amount', 'Valid Until', 'Created'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {quotes.map((q: any) => (
                  <tr key={q.id} onClick={() => navigate(`/quotes/${q.id}`)} className="cursor-pointer hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-navy">{q.quoteNumber}</td>
                    <td className="px-4 py-3 text-sm">{q.client?.firstName} {q.client?.lastName}</td>
                    <td className="px-4 py-3"><ServiceTypeBadge type={q.serviceType} /></td>
                    <td className="px-4 py-3"><StatusBadge status={q.status} type="quote" /></td>
                    <td className="px-4 py-3 text-sm font-medium tabular-nums">{formatZAR(Number(q.totalAmount))}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{formatDate(q.validUntil)}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{formatDate(q.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination && pagination.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-gray-500">Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage((p) => p - 1)} disabled={page <= 1}>Previous</Button>
                <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={page >= pagination.totalPages}>Next</Button>
              </div>
            </div>
          )}
        </>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-3xl">
          <DialogHeader><DialogTitle>Create Quote</DialogTitle></DialogHeader>
          <QuoteForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} isSubmitting={createQuote.isPending} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
