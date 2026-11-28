import { FiCheck, FiX } from 'react-icons/fi';
import { STATUS_STEPS } from '../utils/format';

export default function OrderTimeline({ status }) {
  if (status === 'Cancelled') {
    return <div className="alert alert-danger d-flex align-items-center gap-2 mb-0"><FiX /> This order was cancelled.</div>;
  }
  const idx = STATUS_STEPS.indexOf(status);
  return (
    <div className="timeline">
      {STATUS_STEPS.map((s, i) => (
        <div key={s} className={`tl-step ${i <= idx ? 'done' : ''}`}>
          <div className="tl-dot">{i <= idx ? <FiCheck /> : i + 1}</div>
          {s}
        </div>
      ))}
    </div>
  );
}
