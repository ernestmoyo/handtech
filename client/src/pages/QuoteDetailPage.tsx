import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Copy, FileCheck, Printer } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ServiceTypeBadge } from '@/components/shared/ServiceTypeBadge';
import { useQuote, useUpdateQuoteStatus, useConvertQuoteToJob, useDuplicateQuote, useUpdateQuote } from '@/hooks/useQuotes';
import QuoteForm, { type QuoteFormValues } from '@/components/quotes/QuoteForm';
import { formatZAR, formatDate } from '@/lib/utils';
import { QUOTE_STATUSES } from '@/lib/constants';

export default function QuoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: quote, isLoading } = useQuote(id);
  const updateStatus = useUpdateQuoteStatus();
  const convertToJob = useConvertQuoteToJob();
  const duplicateQuote = useDuplicateQuote();
  const updateQuote = useUpdateQuote();
  const [showEdit, setShowEdit] = useState(false);

  if (isLoading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!quote) return <div className="p-8 text-center text-gray-500">Quote not found</div>;

  const lineItems = (quote.lineItems as any[]) ?? [];

  const handleConvert = async () => {
    const result = await convertToJob.mutateAsync(quote.id);
    navigate(`/jobs/${result.id}`);
  };

  const handleDuplicate = async () => {
    const result = await duplicateQuote.mutateAsync(quote.id);
    navigate(`/quotes/${result.id}`);
  };

  const handleUpdate = async (values: QuoteFormValues) => {
    const items = values.lineItems.map((li) => ({ ...li, total: li.quantity * li.unitPrice }));
    await updateQuote.mutateAsync({ id: quote.id, ...values, lineItems: items, validUntil: new Date(values.validUntil).toISOString() });
    setShowEdit(false);
  };

  return (
    <div>
      <Button variant="ghost" size="sm" onClick={() => navigate('/quotes')} className="mb-4 gap-1">
        <ArrowLeft className="h-4 w-4" /> Back to Quotes
      </Button>

      <PageHeader title={quote.quoteNumber} subtitle={quote.description} actions={
        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge status={quote.status} type="quote" />
          <ServiceTypeBadge type={quote.serviceType} />
          {quote.status === 'DRAFT' && <Button variant="outline" size="sm" onClick={() => setShowEdit(true)}>Edit</Button>}
          <Button variant="outline" size="sm" onClick={handleDuplicate} className="gap-1"><Copy className="h-3.5 w-3.5" /> Duplicate</Button>
          <Button variant="ghost" size="sm" onClick={() => window.print()} className="gap-1"><Printer className="h-3.5 w-3.5" /> Print</Button>
        </div>
      } />

      <div className="mt-4 flex flex-wrap gap-2">
        {QUOTE_STATUSES.filter((s) => s.value !== quote.status).map((s) => (
          <Button key={s.value} variant="outline" size="sm" onClick={() => updateStatus.mutateAsync({ id: quote.id, status: s.value })} disabled={updateStatus.isPending}>
            Mark as {s.label}
          </Button>
        ))}
        {quote.status === 'ACCEPTED' && !(quote as any).job && (
          <Button size="sm" onClick={handleConvert} disabled={convertToJob.isPending} className="gap-1 bg-green-600 hover:bg-green-700">
            <FileCheck className="h-3.5 w-3.5" /> Convert to Job
          </Button>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-sm">Client</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-1">
            <p className="font-medium"><Link to={`/clients/${quote.clientId}`} className="text-navy hover:underline">{(quote as any).client?.firstName} {(quote as any).client?.lastName}</Link></p>
            {(quote as any).client?.companyName && <p className="text-gray-500">{(quote as any).client.companyName}</p>}
            {(quote as any).client?.phone && <p className="text-gray-500">{(quote as any).client.phone}</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Details</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-2">
            <div className="flex justify-between"><span className="text-gray-500">Site Address</span><span className="text-right max-w-[60%]">{quote.siteAddress}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Valid Until</span><span>{formatDate(quote.validUntil)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Created</span><span>{formatDate(quote.createdAt)}</span></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Totals</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-2">
            <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span className="tabular-nums">{formatZAR(Number(quote.subtotal))}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">VAT ({Number(quote.vatRate)}%)</span><span className="tabular-nums">{formatZAR(Number(quote.vatAmount))}</span></div>
            <div className="flex justify-between border-t pt-2 font-semibold text-base"><span>Total</span><span className="tabular-nums">{formatZAR(Number(quote.totalAmount))}</span></div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader><CardTitle>Line Items</CardTitle></CardHeader>
        <CardContent>
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Description</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Qty</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Unit Price</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {lineItems.map((item: any, i: number) => (
                <tr key={i}>
                  <td className="px-4 py-3 text-sm">{item.description}</td>
                  <td className="px-4 py-3 text-sm text-right tabular-nums">{item.quantity}</td>
                  <td className="px-4 py-3 text-sm text-right tabular-nums">{formatZAR(item.unitPrice)}</td>
                  <td className="px-4 py-3 text-sm text-right font-medium tabular-nums">{formatZAR(item.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {quote.notes && (
        <Card className="mt-6">
          <CardHeader><CardTitle className="text-sm">Notes</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-gray-600 whitespace-pre-wrap">{quote.notes}</p></CardContent>
        </Card>
      )}

      <Dialog open={showEdit} onOpenChange={setShowEdit}>
        <DialogContent className="max-w-3xl">
          <DialogHeader><DialogTitle>Edit Quote</DialogTitle></DialogHeader>
          <QuoteForm quote={quote} onSubmit={handleUpdate} onCancel={() => setShowEdit(false)} isSubmitting={updateQuote.isPending} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
