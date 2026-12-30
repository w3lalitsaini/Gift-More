import { Gift } from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { fetchPublicCategories } from '@/services/category.api';
import { Category } from '@/types/category';

export default function CategoriesPage() {
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadCategories = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchPublicCategories();
      setCategories(data);
    } catch {
      setError('Unable to load categories right now.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-sand-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-dark">
          Collections
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-espresso sm:text-4xl">
          Gift Categories
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-cocoa">
          Explore curated collections for birthdays, anniversaries, weddings, and everyday celebrations.
        </p>
      </div>

      <div className="mt-8">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-64 animate-pulse rounded-xl border border-sand-border bg-sand" />
            ))}
          </div>
        ) : error ? (
          <EmptyState
            icon={Gift}
            title="Could not load categories"
            description={error}
            action={<Button onClick={() => void loadCategories()}>Retry</Button>}
          />
        ) : categories.length === 0 ? (
          <EmptyState
            icon={Gift}
            title="No categories yet"
            description="Browse all available gifts in our shop or request a custom creation."
            action={
              <Link to="/shop">
                <Button>Browse Shop</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/shop?category=${cat.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-sand-border bg-ivory p-4 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-sand">
                  {cat.image?.url ? (
                    <img
                      src={cat.image.url}
                      alt={cat.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-rose-dark">
                      <Gift className="h-8 w-8" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <h2 className="mt-4 font-serif text-2xl font-semibold text-espresso">
                  {cat.name}
                </h2>
                {cat.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-cocoa">{cat.description}</p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
