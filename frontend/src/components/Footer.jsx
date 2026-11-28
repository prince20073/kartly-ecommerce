import { Link } from 'react-router-dom';
import { FiShoppingCart, FiMail, FiMapPin } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container pt-5 pb-4">
        <div className="row g-4">
          <div className="col-lg-4">
            <Link to="/" className="brand mb-3"><span className="brand-mark"><FiShoppingCart size={19} /></span>Kartly</Link>
            <p className="mt-3" style={{ maxWidth: 340 }}>A college demonstration e-commerce platform built with React, Node.js, Express and MongoDB.</p>
            <div className="small"><FiMapPin className="me-2" />Lucknow, Uttar Pradesh</div>
            <div className="small mt-1"><FiMail className="me-2" />support@example.com</div>
          </div>
          <div className="col-6 col-lg-2">
            <h6>Shop</h6>
            <Link to="/products">All products</Link>
            <Link to="/products?sort=discount">Top deals</Link>
            <Link to="/products?sort=newest">New arrivals</Link>
            <Link to="/products?featured=true">Featured</Link>
          </div>
          <div className="col-6 col-lg-2">
            <h6>Account</h6>
            <Link to="/account">My profile</Link>
            <Link to="/account?tab=orders">Order history</Link>
            <Link to="/wishlist">Wishlist</Link>
            <Link to="/cart">Cart</Link>
          </div>
          <div className="col-lg-4">
            <h6>About this project</h6>
            <p className="small mb-0">Payments are simulated and no real transactions take place. Product images are provided by Unsplash.</p>
          </div>
        </div>
      </div>
      <div className="footer-bottom py-3">
        <div className="container small d-flex flex-column flex-md-row justify-content-between gap-1">
          <span>© {new Date().getFullYear()} Kartly. College project demo.</span>
          <span>React · Node.js · Express · MongoDB · MySQL</span>
        </div>
      </div>
    </footer>
  );
}
