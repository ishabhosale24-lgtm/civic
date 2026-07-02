const STYLES = {
  pending: 'bg-civic-amber/15 text-civic-amber border-civic-amber/30',
  acknowledged: 'bg-civic-slate/15 text-civic-slate border-civic-slate/30',
  in_progress: 'bg-civic-navy/15 text-civic-navy border-civic-navy/30',
  resolved: 'bg-civic-moss/15 text-civic-moss border-civic-moss/30',
  rejected: 'bg-civic-rust/15 text-civic-rust border-civic-rust/30',
};

const LABELS = {
  pending: 'Pending',
  acknowledged: 'Acknowledged',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  rejected: 'Rejected',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${STYLES[status] || ''}`}
    >
      {LABELS[status] || status}
    </span>
  );
}
