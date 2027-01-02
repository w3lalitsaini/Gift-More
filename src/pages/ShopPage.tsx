import { Search, SlidersHorizontal, X } from 'lucide-react';
import * as React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { ProductCard } from '@/components/common/ProductCard';
import { ProductGridSkeleton } from '@/components/common/Skeletons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { fetchPublicCategories } from '@/services/category.api';
import { fetchPublicProducts } from '@/services/product.api';
import { PaginationMeta } from '@/types/api';
import { Category } from '@/types/category';
import { PricingType, Product } from '@/types/product';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [products, setProducts] = React.useState<Product[]>([]);
  const [pagination, setPagination] = React.useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const pricingType = (searchParams.get('pricingType') as PricingType | '') || '';
  const budget = searchParams.get('budget') || '';
  const sort = (searchParams.get('sort') as 'newest' | 'price_asc' | 'price_desc') || 'newest';
  const page = Number(searchParams.get('page') || '1');

  const [searchInput, setSearchInput] = React.useState(search);

  React.useEffect(() => {
    setSearchInput(search);
  }, [search]);

  React.useEffect(() => {
    fetchPublicCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  const loadProducts = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    let minPrice: number | undefined;
    let maxPrice: number | undefined;
    if (budget === 'under-500') maxPrice = 499;
    else if (budget === '500-1000') {
      minPrice = 500;
      maxPrice = 1000;
    } else if (budget === 'above-1000') minPrice = 1001;

    try {
      const res = await fetchPublicProducts({
        search: search || undefined,
        category: category || undefined,
        pricingType: pricingType || undefined,
        minPrice,
        maxPrice,
        sort,
        page,
        limit: 12,
      });
      setProducts(res.items);
      setPagination(res.pagination);
    } catch {
      setError('Unable to load gifts right now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [search, category, pricingType, budget, sort, page]);

  React.useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam('search', searchInput.trim());
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(search || category || pricingType || budget || sort !== 'newest');

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-sand-border pb-6">
        <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-2 text-xs text-cocoa">
          <Link to="/" className="hover:text-rose-dark">Home</Link>
          <span>/</span>
          <span className="font-medium text-espresso">Shop</span>
        </nav>
        <h1 className="font-serif text-3xl font-semibold text-espresso sm:text-4xl">
          Explore Our Gifts
        </h1>
      </div>

      {/* Search & Filters Bar */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <form onSubmit={handleSearchSubmit} className="flex w-full max-w-md gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa"
              aria-hidden="true"
            />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search mugs, frames, hampers..."
              aria-label="Search gifts"
              className="pl-10"
            />
          </div>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by budget"
            value={budget}
            onChange={(e) => updateParam('budget', e.target.value)}
            className="h-11 rounded-lg border border-sand-border bg-ivory px-3 text-sm text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-dark/40"
          >
            <option value="">All Budgets</option>
            <option value="under-500">Under ₹500</option>
            <option value="500-1000">₹500 – ₹1,000</option>
            <option value="above-1000">Above ₹1,000</option>
          </select>

          <select
            aria-label="Filter by pricing type"
            value={pricingType}
            onChange={(e) => updateParam('pricingType', e.target.value)}
            className="h-11 rounded-lg border border-sand-border bg-ivory px-3 text-sm text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-dark/40"
          >
            <option value="">All Pricing</option>
            <option value="fixed">Fixed Price</option>
            <option value="price_on_request">Price on Request</option>
          </select>

          <select
            aria-label="Sort products"
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="h-11 rounded-lg border border-sand-border bg-ivory px-3 text-sm text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-dark/40"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="h-4 w-4" aria-hidden="true" />
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Category Pills */}
      {categories.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => updateParam('category', '')}
            className={`min-h-[38px] rounded-full px-4 text-xs font-medium transition-colors ${
              !category
                ? 'bg-rose-dark text-white'
                : 'border border-sand-border bg-ivory text-espresso hover:bg-sand'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => updateParam('category', cat.slug)}
              className={`min-h-[38px] rounded-full px-4 text-xs font-medium transition-colors ${
                category === cat.slug
                  ? 'bg-rose-dark text-white'
                  : 'border border-sand-border bg-ivory text-espresso hover:bg-sand'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* Results */}
      <div className="mt-8">
        {isLoading ? (
          <ProductGridSkeleton count={8} />
        ) : error ? (
          <EmptyState
            icon={SlidersHorizontal}
            title="Could not load gifts"
            description={error}
            action={<Button onClick={() => void loadProducts()}>Retry</Button>}
          />
        ) : products.length === 0 ? (
          <EmptyState
            icon={SlidersHorizontal}
            title="No matching gifts found"
            description="Try clearing your filters or tell us what you are looking for via Customize a Gift."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                {hasActiveFilters && (
                  <Button variant="outline" onClick={clearFilters}>
                    Clear Filters
                  </Button>
                )}
                <Link to="/customize">
                  <Button>Customize a Gift</Button>
                </Link>
              </div>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => updateParam('page', String(pagination.page - 1))}
                >
                  Previous
                </Button>
                <span className="text-sm tabular-nums text-cocoa">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => updateParam('page', String(pagination.page + 1))}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
