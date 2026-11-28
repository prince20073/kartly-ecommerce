import { FiCompass } from 'react-icons/fi';
import EmptyState from '../components/EmptyState';

export default function NotFound() {
  return <div className="container section"><EmptyState icon={FiCompass} title="Page not found" text="The page you are looking for doesn't exist or has moved." actionLabel="Back to home" to="/" /></div>;
}
