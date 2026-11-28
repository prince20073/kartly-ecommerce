import { Link } from 'react-router-dom';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { FiShoppingCart } from 'react-icons/fi';
import ProductImage from './ProductImage';
import Rating from './Rating';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { money } from '../utils/format';

export default function ProductCard({ p }) {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const toast = useToast();
  const liked = has(p._id);
  const out = p.stock < 1;

  return (
    <div className="product-card">
      <Link to={`/products/${p._id}`} className="img-wrap">
        <ProductImage src={p.image} alt={p.name} />
        {p.discountPercent > 0 && <span className="badge-off">{p.discountPercent}% OFF</span>}
        {out && <span className="badge-out">Out of stock</span>}
      </Link>
      <button className={`wish-btn ${liked ? 'active' : ''}`} onClick={() => toggle(p._id)} aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}>
        {liked ? <FaHeart /> : <FaRegHeart />}
      </button>
      <div className="p-3 d-flex flex-column flex-grow-1">
        <div className="small muted">{p.category?.name}</div>
        <Link to={`/products/${p._id}`} className="p-name">{p.name}</Link>
        <div className="mb-2"><Rating value={p.rating} count={p.numReviews} /></div>
        <div className="mb-3">
          <span className="price">{money(p.price)}</span>
          {p.originalPrice > p.price && <span className="mrp">{money(p.originalPrice)}</span>}
        </div>
        <button
          className="btn btn-brand w-100 mt-auto d-flex align-items-center justify-content-center gap-2"
          disabled={out}
          onClick={() => { add(p, 1); toast.success('Added to cart'); }}
        >
          <FiShoppingCart /> {out ? 'Unavailable' : 'Add to cart'}
        </button>
      </div>
    </div>
  );
}
