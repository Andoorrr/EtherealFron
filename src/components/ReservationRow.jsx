// src/components/ReservationRow.jsx
const statusStyles = {
  CONFIRMED: 'bg-[var(--color-primary-container)] text-[var(--color-primary)]',
  PENDING:   'bg-[var(--color-tertiary-container)] text-[var(--color-tertiary)]',
  CANCELLED: 'bg-red-100 text-red-600',
};

const statusLabels = {
  CONFIRMED: 'Confirmada',
  PENDING:   'Pendiente',
  CANCELLED: 'Cancelada',
};

export function ReservationRow({ reservation }) {
  return (
    <>
      <td className="px-8 py-5">
        <div className="flex items-center gap-3">
          <img
            src={reservation.guestAvatar}
            alt={reservation.guestName}
            className="w-8 h-8 rounded-full border border-[var(--color-outline-variant)]"
          />
          <span className="font-semibold text-sm text-[var(--color-on-surface)]">{reservation.guestName}</span>
        </div>
      </td>
      <td className="px-8 py-5 text-sm text-[var(--color-secondary)]">{reservation.stayDates}</td>
      <td className="px-8 py-5 text-sm font-medium text-[var(--color-on-surface)]">{reservation.property}</td>
      <td className="px-8 py-5">
        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${statusStyles[reservation.status]}`}>
          {statusLabels[reservation.status]}
        </span>
      </td>
      <td className="px-8 py-5 text-right">
        <button className="text-[var(--color-primary)] font-bold text-xs hover:underline">
          {reservation.status === 'PENDING' ? 'Revisar' : 'Gestionar'}
        </button>
      </td>
    </>
  );
}