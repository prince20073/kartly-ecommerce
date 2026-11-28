import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiFilter, FiX, FiSearch } from 'react-icons/fi';
import api, { errMsg } from '../services/api';
import ProductCard from '../components/ProductCard';
import { GridSkeleton } from '../components/Skeletons';
import EmptyState from '../components/EmptyState';
import Rating from '../components/Rating';

const SORTS = [['newest', 'Newest'], ['popularity', 'Popularity'], ['price_asc', 'Price: low to high'], ['price_desc', 'Price: high to low'], ['discount', 'Biggest discount'], ['rating', 'Top rated']];
const PRESETS = [['Under ₹1,000', '', 1000], ['₹1,000 – ₹5,000', 1000, 5000], ['₹5,000 – ₹20,000', 5000, 20000], ['Above ₹20,000', 20000, '']];

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [cats, setCats] = useState([]);
  const [data, setData] = useState({ products: [], pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [price, setPrice] = useState({ min: params.get('minPrice') || '', max: params.get('maxPrice') || '' });

  const q = Object.fromEntries(params.entries());
  const page = parseInt(q.page || '1', 10);

  useEffect(() => { api.get('/categories').then((r) => setCats(r.data.categories)).catch(() => {}); }, []);
  useEffect(() => { setPrice({ min: q.minPrice || '', max: q.maxPrice || '' }); }, [q.minPrice, q.maxPrice]); // eslint-disable-line

  useEffect(() => {
    let live = true;
    setLoading(true); setError('');
    api.get('/products', { params: { ...q, limit: 12 } })
      .then((r) => live && setData(r.data))
      .catch((e) => live && setError(errMsg(e)))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [params]); // eslint-disable-line

  const set = (patch) => {
    const next = { ...q, ...patch };
    if (!('page' in patch)) delete next.page;
    Object.keys(next).forEach((k) => (next[k] === '' || next[k] == null) && delete next[k]);
    setParams(next);
  };
  const clearAll = () => setParams(q.search ? { search: q.search } : {});
  const activeCat = cats.find((c) => c.slug === q.category || c._id === q.category);
  const hasFilters = q.category || q.minPrice || q.maxPrice || q.rating || q.featured;
  const applyPrice = (e) => { e.preventDefault(); set({ minPrice: price.min, maxPrice: price.max }); };

  const Filters = (
    <div className="card-soft filter-card">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h5 className="mb-0">Filters</h5>
        {hasFilters && <button className="btn btn-sm btn-light-brand" onClick={clearAll}>Clear all</button>}
      </div>
      <h6>Category</h6>
      <div className="form-check mb-1"><input className="form-check-input" type="radio" id="cat-all" checked={!q.category} onChange={() => set({ category: '' })} /><label className="form-check-label" htmlFor="cat-all">All categories</label></div>
      {cats.map((c) => (
        <div className="form-check mb-1" key={c._id}>
          <input className="form-check-input" type="radio" id={`cat-${c._id}`} checked={q.category === c.slug} onChange={() => set({ category: c.slug })} />
          <label className="form-check-label d-flex justify-content-between" htmlFor={`cat-${c._id}`}>{c.name}<span className="muted small">{c.productCount}</span></label>
        </div>
      ))}
      <h6>Price range</h6>
      <form onSubmit={applyPrice} className="d-flex gap-2 mb-2">
        <input type="number" min="0" className="form-control" placeholder="Min" value={price.min} onChange={(e) => setPrice({ ...price, min: e.target.value })} aria-label="Minimum price" />
        <input type="number" min="0" className="form-control" placeholder="Max" value={price.max} onChange={(e) => setPrice({ ...price, max: e.target.value })} aria-label="Maximum price" />
        <button className="btn btn-navy" type="submit">Go</button>
      </form>
      <div className="d-flex flex-wrap gap-2">
        {PRESETS.map(([label, min, max]) => <button key={label} className="chip" onClick={() => set({ minPrice: min, maxPrice: max })}>{label}</button>)}
      </div>
      <h6>Customer rating</h6>
      {[4, 3, 2].map((r) => (
        <div className="form-check mb-1" key={r}>
          <input className="form-check-input" type="radio" id={`r-${r}`} checked={q.rating === String(r)} onChange={() => set({ rating: r })} />
          <label className="form-check-label d-flex align-items-center gap-2" htmlFor={`r-${r}`}><Rating value={r} size={12} /> & up</label>
        </div>
      ))}
      {q.rating && <button className="btn btn-sm btn-link p-0 mt-1" onClick={() => set({ rating: '' })}>Reset rating</button>}
    </div>
  );

  const pages = Array.from({ length: data.pages }, (_, i) => i + 1).filter((n) => n === 1 || n === data.pages || Math.abs(n - page) <= 1);

  return (
    <div className="container section">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
        <div>
          <h2 className="mb-1">{q.search ? `Results for “${q.search}”` : activeCat ? activeCat.name : q.featured ? 'Featured products' : 'All products'}</h2>
          <div className="muted">{loading ? 'Loading…' : `${data.total} product${data.total === 1 ? '' : 's'} found`}</div>
        </div>
        <div className="d-flex gap-2 align-items-center">
          <button className="btn btn-ghost d-lg-none d-flex align-items-center gap-2" onClick={() => setShowFilters((s) => !s)}>{showFilters ? <FiX /> : <FiFilter />} Filters</button>
          <label className="visually-hidden" htmlFor="sort">Sort by</label>
          <select id="sort" className="form-select" style={{ minWidth: 190 }} value={q.sort || 'newest'} onChange={(e) => set({ sort: e.target.value })}>
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>

      <div className="row g-4">
        <aside className={`col-lg-3 ${showFilters ? '' : 'd-none'} d-lg-block`}>{Filters}</aside>
        <div className="col-lg-9">
          {(q.search || hasFilters) && (
            <div className="d-flex flex-wrap gap-2 mb-3">
              {q.search && <button className="chip" onClick={() => set({ search: '' })}>“{q.search}” <FiX /></button>}
              {activeCat && <button className="chip" onClick={() => set({ category: '' })}>{activeCat.name} <FiX /></button>}
              {(q.minPrice || q.maxPrice) && <button className="chip" onClick={() => set({ minPrice: '', maxPrice: '' })}>₹{q.minPrice || 0} – {q.maxPrice ? `₹${q.maxPrice}` : 'any'} <FiX /></button>}
              {q.rating && <button className="chip" onClick={() => set({ rating: '' })}>{q.rating}★ & up <FiX /></button>}
              {q.featured && <button className="chip" onClick={() => set({ featured: '' })}>Featured <FiX /></button>}
            </div>
          )}
          {error ? (
            <div className="alert alert-danger">{error}</div>
          ) : loading ? (
            <GridSkeleton n={9} cols="col-6 col-md-4" />
          ) : data.products.length === 0 ? (
            <EmptyState icon={FiSearch} title="No products match your filters" text="Try removing a filter or searching for something else." actionLabel="Clear filters" onAction={() => setParams({})} />
          ) : (
            <>
              <div className="row g-3">{data.products.map((p) => <div key={p._id} className="col-6 col-md-4"><ProductCard p={p} /></div>)}</div>
              {data.pages > 1 && (
                <div className="pager mt-4">
                  <button disabled={page <= 1} onClick={() => set({ page: page - 1 })}>‹</button>
                  {pages.map((n, i) => (
                    <span key={n} className="d-contents">
                      {i > 0 && pages[i - 1] !== n - 1 && <span className="align-self-center muted">…</span>}
                      <button className={n === page ? 'active' : ''} onClick={() => set({ page: n })}>{n}</button>
                    </span>
                  ))}
                  <button disabled={page >= data.pages} onClick={() => set({ page: page + 1 })}>›</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
