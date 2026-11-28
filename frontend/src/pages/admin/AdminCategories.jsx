import { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import api, { errMsg } from '../../services/api';
import Modal, { ConfirmModal } from '../../components/Modal';
import ProductImage from '../../components/ProductImage';
import { Spinner } from '../../components/Skeletons';
import { useToast } from '../../context/ToastContext';

const blank = { name: '', description: '', image: '' };

export default function AdminCategories() {
  const toast = useToast();
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const load = () => api.get('/categories').then((r) => setList(r.data.categories)).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { load(); }, []); // eslint-disable-line

  const save = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const { _id, name, description, image } = editing;
      if (_id) await api.put(`/categories/${_id}`, { name, description, image }); else await api.post('/categories', { name, description, image });
      toast.success(_id ? 'Category updated' : 'Category added');
      setEditing(null); load();
    } catch (e2) { setErr(errMsg(e2)); } finally { setBusy(false); }
  };

  const remove = async () => {
    setBusy(true);
    try { await api.delete(`/categories/${deleting._id}`); toast.success('Category deleted'); setDeleting(null); load(); }
    catch (e) { toast.error(errMsg(e)); setDeleting(null); } finally { setBusy(false); }
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div><h3 className="mb-1">Categories</h3><div className="muted">Organise your catalogue</div></div>
        <button className="btn btn-brand d-flex align-items-center gap-2" onClick={() => { setErr(''); setEditing({ ...blank }); }}><FiPlus /> Add category</button>
      </div>
      {!list ? <Spinner /> : (
        <div className="card-soft">
          <div className="table-responsive">
            <table className="table mb-0">
              <thead><tr><th>Category</th><th>Description</th><th>Products</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {list.length === 0 && <tr><td colSpan="4" className="text-center muted py-4">No categories yet.</td></tr>}
                {list.map((c) => (
                  <tr key={c._id}>
                    <td><div className="d-flex align-items-center gap-3"><ProductImage src={c.image} alt={c.name} className="thumb" /><div><div className="fw-semibold">{c.name}</div><div className="small muted">/{c.slug}</div></div></div></td>
                    <td className="muted">{c.description || '—'}</td>
                    <td>{c.productCount}</td>
                    <td className="text-end text-nowrap">
                      <button className="btn btn-sm btn-ghost me-2" onClick={() => { setErr(''); setEditing({ ...c }); }} aria-label={`Edit ${c.name}`}><FiEdit2 /></button>
                      <button className="btn btn-sm btn-ghost text-danger" onClick={() => setDeleting(c)} aria-label={`Delete ${c.name}`}><FiTrash2 /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {editing && (
        <Modal size="md" title={editing._id ? 'Edit category' : 'Add category'} onClose={() => setEditing(null)} footer={<><button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button><button className="btn btn-brand" form="cat-form" disabled={busy}>{busy ? 'Saving…' : 'Save category'}</button></>}>
          <form id="cat-form" onSubmit={save} className="d-grid gap-3">
            {err && <div className="alert alert-danger py-2 mb-0">{err}</div>}
            <div><label className="form-label">Name</label><input className="form-control" required minLength={2} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
            <div><label className="form-label">Description</label><textarea rows="2" className="form-control" value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>
            <div><label className="form-label">Image URL</label><input className="form-control" placeholder="https://…" value={editing.image || ''} onChange={(e) => setEditing({ ...editing, image: e.target.value })} /></div>
          </form>
        </Modal>
      )}
      {deleting && <ConfirmModal title="Delete category?" message={`“${deleting.name}” will be permanently removed. Categories that still contain products cannot be deleted.`} busy={busy} onConfirm={remove} onClose={() => setDeleting(null)} />}
    </>
  );
}
