import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  useLead,
  useUpdateLead,
  useDeleteLead,
  useUpdateLeadStatus,
  useAssignLead,
  useTechnicians,
  type UpdateLeadData,
} from '@/hooks/useLeads';
import { LEAD_STATUSES, SERVICE_TYPES, CLIENT_SOURCES } from '@/lib/constants';
import { formatZAR, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import LeadForm from '@/components/leads/LeadForm';
import {
  ArrowLeft,
  Calendar,
  DollarSign,
  Edit,
  FileText,
  Loader2,
  AlertCircle,
  MapPin,
  Phone,
  Mail,
  Trash2,
  User,
  UserPlus,
  X,
  Building2,
  Tag,
  Clock,
} from 'lucide-react';
import type { LeadStatus } from '@/types';

export default function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [lostReason, setLostReason] = useState('');
  const [showLostReasonModal, setShowLostReasonModal] = useState(false);

  const { data: lead, isLoading, error } = useLead(id);
  const updateLead = useUpdateLead();
  const deleteLead = useDeleteLead();
  const updateStatus = useUpdateLeadStatus();
  const assignLead = useAssignLead();
  const { data: techniciansData } = useTechnicians();
  const technicians = techniciansData?.data ?? [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-navy-600" />
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <AlertCircle className="h-12 w-12 text-red-400" />
        <p className="text-lg font-medium text-gray-600">Lead not found</p>
        <Button variant="outline" onClick={() => navigate('/leads')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Leads
        </Button>
      </div>
    );
  }

  const statusDef = LEAD_STATUSES.find((s) => s.value === lead.status);
  const serviceTypeDef = SERVICE_TYPES.find((s) => s.value === lead.serviceType);
  const sourceDef = CLIENT_SOURCES.find((s) => s.value === lead.source);
  const clientName = lead.client
    ? lead.client.companyName || `${lead.client.firstName} ${lead.client.lastName}`
    : 'Unknown Client';

  const handleStatusChange = (newStatus: LeadStatus) => {
    if (newStatus === 'LOST') {
      setShowLostReasonModal(true);
      return;
    }
    updateStatus.mutate({ id: lead.id, status: newStatus });
  };

  const handleLostConfirm = () => {
    updateStatus.mutate({
      id: lead.id,
      status: 'LOST',
      lostReason: lostReason || undefined,
    });
    setShowLostReasonModal(false);
    setLostReason('');
  };

  const handleEdit = (formData: UpdateLeadData) => {
    updateLead.mutate(
      { id: lead.id, ...formData },
      { onSuccess: () => setShowEditModal(false) }
    );
  };

  const handleDelete = () => {
    deleteLead.mutate(lead.id, {
      onSuccess: () => navigate('/leads'),
    });
  };

  const handleAssign = (technicianId: string) => {
    assignLead.mutate(
      { id: lead.id, technicianId: technicianId || null },
      { onSuccess: () => setShowAssignModal(false) }
    );
  };

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <button
        onClick={() => navigate('/leads')}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Leads
      </button>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">{lead.title}</h1>
            <Badge colorClasses={statusDef?.color}>{statusDef?.label}</Badge>
            <Badge
              colorClasses={`${serviceTypeDef?.color} text-white`}
            >
              {serviceTypeDef?.label}
            </Badge>
          </div>
          {lead.description && (
            <p className="text-sm text-gray-500">{lead.description}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowEditModal(true)}>
            <Edit className="mr-1.5 h-4 w-4" />
            Edit
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setShowDeleteConfirm(true)}
          >
            <Trash2 className="mr-1.5 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      {/* Status Change */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Change Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {LEAD_STATUSES.map((s) => (
              <button
                key={s.value}
                onClick={() => handleStatusChange(s.value as LeadStatus)}
                disabled={
                  lead.status === s.value || updateStatus.isPending
                }
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                  lead.status === s.value
                    ? `${s.color} ring-2 ring-offset-1 ring-gray-400`
                    : `${s.color} opacity-60 hover:opacity-100`
                } disabled:cursor-not-allowed`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Info Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Client Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="h-4 w-4 text-gray-400" />
              Client Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Link
                to={`/clients/${lead.clientId}`}
                className="text-sm font-medium text-navy-700 hover:underline"
              >
                {clientName}
              </Link>
              {lead.client?.clientType && (
                <p className="text-xs text-gray-400 mt-0.5">
                  {lead.client.clientType}
                </p>
              )}
            </div>
            {lead.client?.phone && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone className="h-4 w-4 text-gray-400" />
                {lead.client.phone}
              </div>
            )}
            {lead.client?.email && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Mail className="h-4 w-4 text-gray-400" />
                {lead.client.email}
              </div>
            )}
            {lead.client?.address && (
              <div className="flex items-start gap-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4 mt-0.5 text-gray-400" />
                <span>
                  {lead.client.address}
                  {lead.client.city && `, ${lead.client.city}`}
                  {lead.client.province && `, ${lead.client.province}`}
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Lead Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Tag className="h-4 w-4 text-gray-400" />
              Lead Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {lead.estimatedValue && (
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-gray-500">
                  <DollarSign className="h-4 w-4" />
                  Estimated Value
                </span>
                <span className="text-sm font-semibold text-gray-900">
                  {formatZAR(lead.estimatedValue)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-gray-500">
                <Tag className="h-4 w-4" />
                Priority
              </span>
              <span className="text-sm font-medium text-gray-900">
                {lead.priority} / 5
              </span>
            </div>
            {lead.source && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Source</span>
                <span className="text-sm text-gray-900">
                  {sourceDef?.label || lead.source}
                </span>
              </div>
            )}
            {lead.siteAddress && (
              <div className="flex items-start gap-2 text-sm">
                <MapPin className="h-4 w-4 mt-0.5 text-gray-400" />
                <span className="text-gray-600">{lead.siteAddress}</span>
              </div>
            )}
            {lead.followUpDate && (
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="h-4 w-4" />
                  Follow-up
                </span>
                <span className="text-sm text-gray-900">
                  {formatDate(lead.followUpDate)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-gray-500">
                <Clock className="h-4 w-4" />
                Created
              </span>
              <span className="text-sm text-gray-900">
                {formatDate(lead.createdAt)}
              </span>
            </div>
            {lead.closedAt && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Closed</span>
                <span className="text-sm text-gray-900">
                  {formatDate(lead.closedAt)}
                </span>
              </div>
            )}
            {lead.lostReason && (
              <div className="mt-2 rounded-md bg-red-50 p-3">
                <p className="text-xs font-medium text-red-800">Lost Reason:</p>
                <p className="mt-1 text-sm text-red-700">{lead.lostReason}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Assignment */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="h-4 w-4 text-gray-400" />
              Assignment
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAssignModal(true)}
            >
              <UserPlus className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {lead.technician?.user ? (
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-100 text-sm font-bold text-navy-700">
                  {lead.technician.user.firstName[0]}
                  {lead.technician.user.lastName[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {lead.technician.user.firstName}{' '}
                    {lead.technician.user.lastName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {lead.technician.employeeCode}
                  </p>
                  {lead.technician.specializations.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {lead.technician.specializations.map((spec) => {
                        const st = SERVICE_TYPES.find(
                          (s) => s.value === spec
                        );
                        return (
                          <Badge
                            key={spec}
                            colorClasses={`${st?.color} text-white`}
                            className="text-[9px] px-1 py-0"
                          >
                            {st?.label}
                          </Badge>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-400">
                No technician assigned yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Linked Quotes */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-4 w-4 text-gray-400" />
            Linked Quotes
          </CardTitle>
          <Link to={`/quotes?leadId=${lead.id}`}>
            <Button variant="outline" size="sm">
              View All
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {lead.quotes && lead.quotes.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {lead.quotes.map((quote) => {
                const qStatus = [
                  { value: 'DRAFT', color: 'bg-gray-100 text-gray-800' },
                  { value: 'SENT', color: 'bg-blue-100 text-blue-800' },
                  { value: 'ACCEPTED', color: 'bg-green-100 text-green-800' },
                  { value: 'DECLINED', color: 'bg-red-100 text-red-800' },
                ].find((s) => s.value === quote.status);

                return (
                  <Link
                    key={quote.id}
                    to={`/quotes/${quote.id}`}
                    className="flex items-center justify-between py-3 hover:bg-gray-50 -mx-2 px-2 rounded"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {quote.quoteNumber}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {quote.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge colorClasses={qStatus?.color}>
                        {quote.status}
                      </Badge>
                      <span className="text-sm font-medium text-gray-700">
                        {formatZAR(quote.totalAmount)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-400">
              No quotes linked to this lead yet.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowEditModal(false)}
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white p-6 shadow-xl mx-4">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Edit Lead</h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <LeadForm
              initialData={lead}
              onSubmit={handleEdit}
              onCancel={() => setShowEditModal(false)}
              isSubmitting={updateLead.isPending}
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowDeleteConfirm(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-xl bg-white p-6 shadow-xl mx-4">
            <h2 className="text-lg font-semibold text-gray-900">Delete Lead</h2>
            <p className="mt-2 text-sm text-gray-600">
              Are you sure you want to delete &quot;{lead.title}&quot;? This action
              cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                loading={deleteLead.isPending}
                onClick={handleDelete}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Lost Reason Modal */}
      {showLostReasonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowLostReasonModal(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-xl bg-white p-6 shadow-xl mx-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Mark Lead as Lost
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Optionally provide a reason for losing this lead.
            </p>
            <textarea
              className="mt-4 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20"
              rows={3}
              placeholder="Reason for losing this lead..."
              value={lostReason}
              onChange={(e) => setLostReason(e.target.value)}
            />
            <div className="mt-4 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setShowLostReasonModal(false);
                  setLostReason('');
                }}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                loading={updateStatus.isPending}
                onClick={handleLostConfirm}
              >
                Mark as Lost
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Technician Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowAssignModal(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-xl bg-white p-6 shadow-xl mx-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Assign Technician
              </h2>
              <button
                onClick={() => setShowAssignModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2">
              <button
                onClick={() => handleAssign('')}
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-left text-sm hover:bg-gray-50"
              >
                <span className="text-gray-500">Unassign</span>
              </button>
              {technicians.map((tech) => (
                <button
                  key={tech.id}
                  onClick={() => handleAssign(tech.id)}
                  className={`w-full rounded-lg border px-4 py-3 text-left text-sm hover:bg-gray-50 ${
                    lead.technicianId === tech.id
                      ? 'border-navy-500 bg-navy-50'
                      : 'border-gray-200'
                  }`}
                >
                  <p className="font-medium text-gray-900">
                    {tech.user?.firstName} {tech.user?.lastName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {tech.employeeCode} &middot;{' '}
                    {tech.specializations
                      .map(
                        (s) =>
                          SERVICE_TYPES.find((st) => st.value === s)?.label
                      )
                      .join(', ')}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
