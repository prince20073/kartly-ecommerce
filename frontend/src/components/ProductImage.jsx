import { useState } from 'react';
import { assetUrl } from '../services/api';

// Inline SVG fallback so a broken/blocked image URL never leaves an empty box.
const fallback = (label = '') => {
  const t = (label || 'Product').slice(0, 1).toUpperCase();
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#dfe9ff'/><stop offset='1' stop-color='#b9cdfb'/></linearGradient></defs><rect width='600' height='600' fill='url(#g)'/><text x='50%' y='54%' font-family='Arial' font-size='220' font-weight='700' fill='#2563eb' fill-opacity='.55' text-anchor='middle'>${t}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export default function ProductImage({ src, alt = '', className = '', ...rest }) {
  const [broken, setBroken] = useState(false);
  return (
    <img
      src={broken || !src ? fallback(alt) : assetUrl(src)}
      alt={alt}
      loading="lazy"
      className={className}
      onError={() => setBroken(true)}
      {...rest}
    />
  );
}
