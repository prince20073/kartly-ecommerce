import { useEffect, useState } from 'react';
import { FiHeart } from 'react-icons/fi';
import api, { errMsg } from '../services/api';
import ProductCard from '../components/ProductCard';
import EmptyState from '../components/EmptyState';
import { GridSkeleton } from '../components/Skeletons';
import { useWishlist } from '../context/WishlistContext';

export default function Wishlist() {
  const { ids } = useWishlist();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/users/wishlist').then((r) => setProducts(r.data.products)).catch((e) => setError(errMsg(e))).finally(() => setLoading(false));
  }, []);

  const visible = products.filter((p) => ids.includes(p._id)); // un-hearting removes the card immediately

  return (
    <div className="container section">
      <h2 className="mb-1">My wishlist</h2>
      <p className="muted mb-4">Products you've saved for later</p>
      {error ? <div className="alert alert-danger">{error}</div> : loading ? <GridSkeleton n={4} cols="col-6 col-lg-3" /> : visible.length === 0 ? (
        <EmptyState icon={FiHeart} title="Your wishlist is empty" text="Tap the heart on any product to save it here." actionLabel="Discover products" to="/products" />
      ) : <div className="row g-3">{visible.map((p) => <div key={p._id} className="col-6 col-lg-3"><ProductCard p={p} /></div>)}</div>}
    </div>
  );
}
