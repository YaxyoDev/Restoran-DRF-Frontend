const STATUS_STYLES = {
  yangi: {
    bg: 'bg-status-new-bg',
    text: 'text-status-new-text',
    label: 'yangi',
  },
  tayyorlanmoqda: {
    bg: 'bg-status-preparing-bg',
    text: 'text-status-preparing-text',
    label: 'tayyorlanmoqda',
  },
  bekor_qilindi: {
    bg: 'bg-status-cancelled-bg',
    text: 'text-status-cancelled-text',
    label: 'bekor_qilindi',
  },
};

export function OrderStatusBadge({ status }) {
  const style = STATUS_STYLES[status] || {
    bg: 'bg-surface-container-low',
    text: 'text-on-surface-variant',
    label: status || 'unknown',
  };

  return (
    <span
      role="status"
      className={`inline-flex items-center px-2.5 py-1 rounded-full ${style.bg} ${style.text}`}
    >
      <span className="font-label text-label-sm">{style.label}</span>
    </span>
  );
}

export function PaymentStatusBadge({ isPaid }) {
  return isPaid ? (
    <span
      role="status"
      className="inline-flex items-center px-2.5 py-1 rounded-full bg-status-paid-bg text-status-paid-text"
    >
      <span className="font-label text-label-sm">Paid</span>
    </span>
  ) : (
    <span
      role="status"
      className="inline-flex items-center px-2.5 py-1 rounded-full bg-status-unpaid-bg text-status-unpaid-text"
    >
      <span className="font-label text-label-sm">Unpaid</span>
    </span>
  );
}
