import { useEffect, useRef, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiUpload } from 'react-icons/fi';
import api, { errMsg } from '../../services/api';
import Modal, { ConfirmModal } from '../../components/Modal';
import ProductImage from '../../components/ProductImage';
import { Spinner } from '../../components/Skeletons';
import { useToast } from '../../context/ToastContext';
import { money } from '../../utils/format';

const blank = { name: '', brand: '', category: '', price: '', originalPrice: '', stock: '', rating: '', featured: false, description: '', image: '', specsText: '' };
const toSpecsText = (s = []) => s.map((x) => `${x.key}: ${x.value}`).join('\n');
const fromSpecsText = (t) => t.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const i = l.indexOf(':'); return i > 0 ? { key: l.slice(0, i).trim(), value: l.slice(i + 1).trim() } : null; }).filter(Boolean);

export default function AdminProducts() {
  const toast = useToast();
  const fileRef = useRef(null);
  const [products, setProducts] = useState(null);
  const [cats, setCats] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [editing, setEditing] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const load = () => api.get('/products', { params: { search, page, limit: 10 } })
    .then((r) => { setProducts(r.data.products); setPages(r.data.pages); }).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { api.get('/categories').then((r) => setCats(r.data.categories)); }, []);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [search, page]); // eslint-disable-line

  const openNew = () => { setErr(''); setFile(null); setPreview(''); setEditing({ ...blank, category: cats[0]?._id || '' }); };
  const openEdit = (p) => {
    setErr(''); setFile(null); setPreview('');
    setEditing({ ...p, category: p.category?._id || '', specsText: toSpecsText(p.specifications), rating: p.rating ?? '' });
  };
  const set = (k) => (e) => setEditing({ ...editing, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 3 * 1024 * 1024) { toast.error('Image must be 3 MB or smaller'); return; }
    setFile(f); setPreview(URL.createObjectURL(f));
  };

  const save = async (e) => {
    e.preventDefault();
    setErr('');
    const fd = new FormData();
    ['name', 'brand', 'category', 'price', 'originalPrice', 'stock', 'rating', 'description'].forEach((k) => fd.append(k, editing[k] ?? ''));
    fd.append('featured', editing.featured ? 'true' : 'false');
    fd.append('specifications', JSON.stringify(fromSpecsText(editing.specsText)));
    if (file) fd.append('imageFile', file); else fd.append('image', editing.image || '');
    setBusy(true);
    try {
      if (editing._id) await api.put(`/products/${editing._id}`, fd); else await api.post('/products', fd);
      toast.success(editing._id ? 'Product updated' : 'Product added');
      setEditing(null); load();
    } catch (e2) { setErr(errMsg(e2)); } finally { setBusy(false); }
  };

  const quickStock = async (p, stock) => {
    if (stock < 0 || Number.isNaN(stock) || stock === p.stock) return;
    try {
      const fd = new FormData();
      fd.append('name', p.name); fd.append('description', p.description || 'Product'); fd.append('price', p.price); fd.append('stock', stock); fd.append('category', p.category?._id);
      await api.put(`/products/${p._id}`, fd);
      setProducts((list) => list.map((x) => (x._id === p._id ? { ...x, stock } : x)));
      toast.success('Stock updated');
    } catch (e) { toast.error(errMsg(e)); load(); }
  };

  const remove = async () => {
    setBusy(true);
    try { await api.delete(`/products/${deleting._id}`); toast.success('Product deleted'); setDeleting(null); load(); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div><h3 className="mb-1">Products</h3><div className="muted">Add, edit and manage stock</div></div>
        <button className="btn btn-brand d-flex align-items-center gap-2" onClick={openNew} disabled={!cats.length}><FiPlus /> Add product</button>
      </div>
      <div className="card-soft">
        <div className="p-3 border-bottom"><div className="search-box" style={{ maxWidth: 380 }}><input placeholder="Search products…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} aria-label="Search products" /><button type="button" tabIndex={-1} aria-hidden><FiSearch /></button></div></div>
        {!products ? <Spinner /> : (
          <div className="table-responsive">
            <table className="table mb-0">
              <thead><tr><th>Product</th><th>Category</th><th>Price</th><th style={{ width: 120 }}>Stock</th><th>Featured</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {products.length === 0 && <tr><td colSpan="6" className="text-center muted py-4">No products found.</td></tr>}
                {products.map((p) => (
                  <tr key={p._id}>
                    <td><div className="d-flex align-items-center gap-3"><ProductImage src={p.image} alt={p.name} className="thumb" /><div style={{ maxWidth: 260 }}><div className="fw-semibold text-truncate">{p.name}</div><div className="small muted">{p.brand}</div></div></div></td>
                    <td>{p.category?.name}</td>
                    <td><div className="fw-semibold">{money(p.price)}</div>{p.discountPercent > 0 && <div className="small muted"><s>{money(p.originalPrice)}</s> · {p.discountPercent}%</div>}</td>
                    <td><input type="number" min="0" defaultValue={p.stock} key={p.stock} className={`form-control form-control-sm ${p.stock <= 5 ? 'border-warning' : ''}`} onBlur={(e) => quickStock(p, parseInt(e.target.value, 10))} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} aria-label={`Stock for ${p.name}`} /></td>
                    <td>{p.featured ? <span className="badge text-bg-primary">Featured</span> : <span className="muted">—</span>}</td>
                    <td className="text-end text-nowrap">
                      <button className="btn btn-sm btn-ghost me-2" onClick={() => openEdit(p)} aria-label={`Edit ${p.name}`}><FiEdit2 /></button>
                      <button className="btn btn-sm btn-ghost text-danger" onClick={() => setDeleting(p)} aria-label={`Delete ${p.name}`}><FiTrash2 /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {pages > 1 && <div className="p-3"><div className="pager"><button disabled={page <= 1} onClick={() => setPage(page - 1)}>‹</button><button className="active" disabled>{page} / {pages}</button><button disabled={page >= pages} onClick={() => setPage(page + 1)}>›</button></div></div>}
      </div>

      {editing && (
        <Modal title={editing._id ? 'Edit product' : 'Add product'} onClose={() => setEditing(null)} footer={<><button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button><button className="btn btn-brand" form="prod-form" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button></>}>
          <form id="prod-form" onSubmit={save} className="row g-3">
            {err && <div className="col-12"><div className="alert alert-danger py-2 mb-0">{err}</div></div>}
            <div className="col-md-8"><label className="form-label">Product name</label><input className="form-control" required value={editing.name} onChange={set('name')} /></div>
            <div className="col-md-4"><label className="form-label">Brand</label><input className="form-control" value={editing.brand || ''} onChange={set('brand')} /></div>
            <div className="col-md-4"><label className="form-label">Category</label><select className="form-select" required value={editing.category} onChange={set('category')}><option value="">Select…</option>{cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
            <div className="col-6 col-md-2"><label className="form-label">Price (₹)</label><input type="number" min="1" required className="form-control" value={editing.price} onChange={set('price')} /></div>
            <div className="col-6 col-md-2"><label className="form-label">MRP (₹)</label><input type="number" min="0" className="form-control" value={editing.originalPrice || ''} onChange={set('originalPrice')} /></div>
            <div className="col-6 col-md-2"><label className="form-label">Stock</label><input type="number" min="0" required className="form-control" value={editing.stock} onChange={set('stock')} /></div>
            <div className="col-6 col-md-2"><label className="form-label">Rating</label><input type="number" min="0" max="5" step="0.1" className="form-control" value={editing.rating} onChange={set('rating')} /></div>
            <div className="col-12"><label className="form-label">Description</label><textarea rows="3" required className="form-control" value={editing.description} onChange={set('description')} /></div>
            <div className="col-md-7">
              <label className="form-label">Product image</label>
              <input className="form-control mb-2" placeholder="Image URL (https://…)" value={editing.image || ''} onChange={(e) => { setFile(null); setPreview(''); set('image')(e); }} />
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={pickFile} />
              <button type="button" className="btn btn-light-brand d-flex align-items-center gap-2" onClick={() => fileRef.current.click()}><FiUpload /> {file ? file.name : 'Or upload an image (max 3 MB)'}</button>
            </div>
            <div className="col-md-5 d-flex align-items-end"><ProductImage src={preview || editing.image} alt={editing.name || 'Preview'} style={{ width: 110, height: 110, borderRadius: 14, objectFit: 'cover' }} /></div>
            <div className="col-12"><label className="form-label">Specifications <span className="muted fw-normal">(one per line, “Key: Value”)</span></label><textarea rows="4" className="form-control" value={editing.specsText} onChange={set('specsText')} placeholder={'Battery: 40 hours\nWeight: 250 g'} /></div>
            <div className="col-12"><div className="form-check"><input id="feat" type="checkbox" className="form-check-input" checked={!!editing.featured} onChange={set('featured')} /><label htmlFor="feat" className="form-check-label">Show on the homepage as a featured product</label></div></div>
          </form>
        </Modal>
      )}
      {deleting && <ConfirmModal title="Delete product?" message={`“${deleting.name}” will be removed from the store permanently.`} busy={busy} onConfirm={remove} onClose={() => setDeleting(null)} />}
    </>
  );
}
