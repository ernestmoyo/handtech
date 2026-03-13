import { useState } from 'react';
import { Bell, Plus, Clock, CheckCircle, Trash2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { useReminders, useCreateReminder, useDismissReminder, useDeleteReminder } from '@/hooks/useReminders';
import { formatDate } from '@/lib/utils';

const REMINDER_TYPES = [
  { value: 'MAINTENANCE', label: 'Maintenance', icon: '🔧' },
  { value: 'FOLLOW_UP', label: 'Follow-up', icon: '📞' },
  { value: 'QUOTE_EXPIRY', label: 'Quote Expiry', icon: '📄' },
  { value: 'JOB_UPCOMING', label: 'Upcoming Job', icon: '📅' },
];

export default function RemindersPage() {
  const [tab, setTab] = useState<'all' | 'upcoming' | 'dismissed'>('all');
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('FOLLOW_UP');
  const [dueDate, setDueDate] = useState('');

  const filters = tab === 'dismissed' ? { dismissed: true } : tab === 'upcoming' ? { dismissed: false } : {};
  const { data: reminders, isLoading } = useReminders(filters);
  const createReminder = useCreateReminder();
  const dismissReminder = useDismissReminder();
  const deleteReminder = useDeleteReminder();

  const now = new Date();
  const isOverdue = (date: string) => new Date(date) < now;

  const handleCreate = async () => {
    if (!title || !dueDate) return;
    await createReminder.mutateAsync({ title, message, type, dueDate: new Date(dueDate).toISOString() });
    setShowForm(false);
    setTitle(''); setMessage(''); setDueDate('');
  };

  const sel = 'h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy/20';
  const tabCls = (active: boolean) => `px-4 py-2 text-sm font-medium rounded-lg transition-colors ${active ? 'bg-navy text-white' : 'text-gray-600 hover:bg-gray-100'}`;

  return (
    <div>
      <PageHeader title="Reminders" subtitle="Follow-ups and maintenance reminders" actions={
        <Button onClick={() => setShowForm(true)} className="gap-2"><Plus className="h-4 w-4" />Add Reminder</Button>
      } />

      <div className="mt-4 flex gap-2">
        <button className={tabCls(tab === 'all')} onClick={() => setTab('all')}>All</button>
        <button className={tabCls(tab === 'upcoming')} onClick={() => setTab('upcoming')}>Upcoming</button>
        <button className={tabCls(tab === 'dismissed')} onClick={() => setTab('dismissed')}>Dismissed</button>
      </div>

      {isLoading ? (
        <div className="mt-8 text-center text-gray-500">Loading...</div>
      ) : !reminders?.length ? (
        <div className="mt-8"><EmptyState icon={Bell} title="No reminders" description="Create reminders for follow-ups and maintenance" /></div>
      ) : (
        <div className="mt-4 space-y-3">
          {reminders.map((r) => {
            const overdue = !r.isDismissed && isOverdue(r.dueDate);
            const typeInfo = REMINDER_TYPES.find((t) => t.value === r.type);
            return (
              <div key={r.id} className={`rounded-lg border p-4 flex items-start gap-4 ${overdue ? 'border-red-200 bg-red-50' : r.isDismissed ? 'border-gray-100 bg-gray-50 opacity-60' : 'border-gray-200 bg-white'}`}>
                <div className="text-2xl">{typeInfo?.icon ?? '🔔'}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className={`font-medium ${r.isDismissed ? 'text-gray-400 line-through' : 'text-gray-900'}`}>{r.title}</h3>
                    {overdue && <span className="flex items-center gap-1 text-xs text-red-600 font-medium"><AlertTriangle className="h-3 w-3" />Overdue</span>}
                  </div>
                  {r.message && <p className="text-sm text-gray-500 mt-0.5">{r.message}</p>}
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{formatDate(r.dueDate)}</span>
                    <span>{typeInfo?.label ?? r.type}</span>
                    {r.job && <span>Job: {r.job.jobNumber}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {!r.isDismissed && (
                    <Button variant="ghost" size="icon" onClick={() => dismissReminder.mutateAsync(r.id)} title="Dismiss">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => deleteReminder.mutateAsync(r.id)} title="Delete">
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Reminder</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select value={type} onChange={(e) => setType(e.target.value)} className={sel + ' w-full'}>
                {REMINDER_TYPES.map((t) => <option key={t.value} value={t.value}>{t.icon} {t.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Reminder title" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={2} placeholder="Additional details..." className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy/20" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date *</label>
              <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button onClick={handleCreate} loading={createReminder.isPending} disabled={!title || !dueDate}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
