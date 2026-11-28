import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

export default function Rating({ value = 0, count, size = 13 }) {
  const stars = [1, 2, 3, 4, 5].map((i) =>
    value >= i - 0.25 ? <FaStar key={i} size={size} /> : value >= i - 0.75 ? <FaStarHalfAlt key={i} size={size} /> : <FaRegStar key={i} size={size} />
  );
  return (
    <span className="d-inline-flex align-items-center gap-2">
      <span className="stars" aria-label={`${value} out of 5`}>{stars}</span>
      {count !== undefined && <span className="small muted">({Number(count).toLocaleString('en-IN')})</span>}
    </span>
  );
}
