export function ProductCardSkeleton() {
  return (
    <div className="product-card">
      <div className="skeleton" style={{ aspectRatio: '1/1', borderRadius: 0 }} />
      <div className="p-3">
        <div className="skeleton mb-2" style={{ height: 12, width: '40%' }} />
        <div className="skeleton mb-2" style={{ height: 16 }} />
        <div className="skeleton mb-3" style={{ height: 12, width: '60%' }} />
        <div className="skeleton" style={{ height: 40 }} />
      </div>
    </div>
  );
}

export function GridSkeleton({ n = 8, cols = 'col-6 col-md-4 col-xl-3' }) {
  return (
    <div className="row g-3">
      {Array.from({ length: n }).map((_, i) => <div key={i} className={cols}><ProductCardSkeleton /></div>)}
    </div>
  );
}

export const Spinner = ({ full }) => (
  <div className={`d-flex justify-content-center align-items-center ${full ? 'vh-100' : 'py-5'}`}>
    <div className="spinner-border text-primary" role="status"><span className="visually-hidden">Loading</span></div>
  </div>
);
