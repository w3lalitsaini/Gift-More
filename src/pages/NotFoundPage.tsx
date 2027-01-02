import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="The page you are looking for may have been moved or no longer exists."
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/">
              <Button>Go Home</Button>
            </Link>
            <Link to="/shop">
              <Button variant="outline">Browse Gifts</Button>
            </Link>
          </div>
        }
      />
    </section>
  );
}
