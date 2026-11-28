import { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext();
export const useWishlist = () => useContext(WishlistContext);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [ids, setIds] = useState([]);

  useEffect(() => { setIds(user?.wishlist || []); }, [user?._id]); // eslint-disable-line

  const has = (id) => ids.includes(String(id));

  const toggle = async (id) => {
    if (!user) {
      toast.info('Please log in to use your wishlist');
      navigate('/login', { state: { from: window.location.pathname + window.location.search } });
      return;
    }
    try {
      const { data } = await api.post(`/users/wishlist/${id}`);
      setIds(data.wishlist);
      toast.success(data.added ? 'Added to wishlist' : 'Removed from wishlist');
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return <WishlistContext.Provider value={{ ids, has, toggle }}>{children}</WishlistContext.Provider>;
}
