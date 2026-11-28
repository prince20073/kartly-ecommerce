import { Link } from 'react-router-dom';

export default function EmptyState({ icon: Icon, title, text, actionLabel, to, onAction }) {
  return (
    <div className="empty">
      <div className="art">{Icon && <Icon size={52} />}</div>
      <h4 className="mb-2">{title}</h4>
      {text && <p className="muted mb-4 mx-auto" style={{ maxWidth: 420 }}>{text}</p>}
      {actionLabel && (to ? <Link to={to} className="btn btn-brand">{actionLabel}</Link> : <button className="btn btn-brand" onClick={onAction}>{actionLabel}</button>)}
    </div>
  );
}
