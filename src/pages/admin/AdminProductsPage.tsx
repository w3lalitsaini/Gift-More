import { ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import * as React from 'react';
import { PriceDisplay } from '@/components/common/PriceDisplay';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  createAdminProduct,
  deleteAdminImage,
  deleteAdminProduct,
  fetchAdminCategories,
  fetchAdminProducts,
  updateAdminProduct,
  updateAdminProductStock,
  uploadAdminImage,
} from '@/services/admin.api';
import { Category } from '@/types/category';
import { CustomizationField, PricingType, Product, ProductImage } from '@/types/product';
import { getApiErrorMessage } from '@/utils/error';

export default function AdminProductsPage() {
  const [products, setProducts] = React.useState<Product[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [search, setSearch] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Product | null>(null);
  const [name, setName] = React.useState('');
  const [categoryId, setCategoryId] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [pricingType, setPricingType] = React.useState<PricingType>('fixed');
  const [price, setPrice] = React.useState('');
  const [compareAtPrice, setCompareAtPrice] = React.useState('');
  const [stock, setStock] = React.useState('10');
  const [isCustomizable, setIsCustomizable] = React.useState(false);
  const [customizationFields, setCustomizationFields] = React.useState<CustomizationField[]>([]);
  const [isFeatured, setIsFeatured] = React.useState(false);
  const [isActive, setIsActive] = React.useState(true);
  const [images, setImages] = React.useState<ProductImage[]>([]);
  const [isUploading, setIsUploading] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const loadData = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetchAdminProducts({ search: search || undefined, limit: 50 }),
        fetchAdminCategories(),
      ]);
      setProducts(prodRes.items);
      setCategories(catRes);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load products.'));
    } finally {
      setIsLoading(false);
    }
  }, [search]);

  React.useEffect(() => {
    void loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setCategoryId(categories[0]?._id || '');
    setDescription('');
    setPricingType('fixed');
    setPrice('');
    setCompareAtPrice('');
    setStock('10');
    setIsCustomizable(false);
    setCustomizationFields([]);
    setIsFeatured(false);
    setIsActive(true);
    setImages([]);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setName(p.name);
    setCategoryId(typeof p.category === 'object' ? p.category._id : p.category);
    setDescription(p.description);
    setPricingType(p.pricingType);
    setPrice(p.price !== undefined ? String(p.price) : '');
    setCompareAtPrice(p.compareAtPrice !== undefined ? String(p.compareAtPrice) : '');
    setStock(String(p.stock));
    setIsCustomizable(p.isCustomizable);
    setCustomizationFields(p.customizationFields || []);
    setIsFeatured(p.isFeatured);
    setIsActive(p.isActive);
    setImages(p.images || []);
    setFormError(null);
    setModalOpen(true);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setFormError(null);
    try {
      const uploaded = await uploadAdminImage(file);
      setImages((prev) => [...prev, { ...uploaded, alt: name || 'Gift image' }]);
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Image upload failed.'));
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleRemoveImage = async (publicId: string) => {
    setImages((prev) => prev.filter((i) => i.publicId !== publicId));
    try {
      await deleteAdminImage(publicId);
    } catch {
      // Ignore cleanup failure if already removed
    }
  };

  const addCustomField = () => {
    setCustomizationFields((prev) => [
      ...prev,
      { label: '', type: 'text', required: false },
    ]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsSaving(true);
    try {
      const payload: Record<string, unknown> = {
        name: name.trim(),
        category: categoryId,
        description: description.trim(),
        pricingType,
        price: pricingType === 'fixed' ? Number(price) : undefined,
        compareAtPrice:
          pricingType === 'fixed' && compareAtPrice ? Number(compareAtPrice) : undefined,
        stock: Number(stock) || 0,
        isCustomizable,
        customizationFields: isCustomizable
          ? customizationFields.filter((f) => f.label.trim().length > 0)
          : [],
        isFeatured,
        isActive,
        images,
      };
      if (editing) {
        await updateAdminProduct(editing._id, payload);
      } else {
        await createAdminProduct(payload);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Could not save product.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickStock = async (id: string, nextStock: number) => {
    if (nextStock < 0) return;
    try {
      const updated = await updateAdminProductStock(id, nextStock);
      setProducts((prev) => prev.map((p) => (p._id === id ? updated : p)));
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this product permanently?')) return;
    try {
      await deleteAdminProduct(id);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-espresso">Products &amp; Inventory</h1>
          <p className="mt-1 text-sm text-cocoa">Manage catalog items, pricing, stock, and customization fields.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Product
        </Button>
      </div>

      <div className="max-w-sm">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          aria-label="Search admin products"
        />
      </div>

      {error && <p className="text-sm text-terracotta">{error}</p>}

      {isLoading ? (
        <div className="h-56 animate-pulse rounded-xl bg-sand" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-sand-border bg-ivory">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-sand-border text-xs text-cocoa">
                <th className="p-4 font-medium">Product</th>
                <th className="p-4 font-medium">Price</th>
                <th className="p-4 font-medium">Stock</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-border">
              {products.map((p) => (
                <tr key={p._id}>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-10 shrink-0 overflow-hidden rounded bg-sand">
                        {p.images[0]?.url && (
                          <img src={p.images[0].url} alt="" className="h-full w-full object-cover" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-espresso">{p.name}</p>
                        <p className="text-xs text-cocoa">
                          {typeof p.category === 'object' ? p.category.name : '—'}
                          {p.isCustomizable ? ' • Customizable' : ''}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <PriceDisplay pricingType={p.pricingType} price={p.price} size="sm" />
                  </td>
                  <td className="p-4">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleQuickStock(p._id, p.stock - 1)}
                        className="h-7 w-7 rounded border border-sand-border bg-cream text-xs font-semibold"
                      >
                        -
                      </button>
                      <span className="w-8 text-center tabular-nums font-medium">{p.stock}</span>
                      <button
                        type="button"
                        onClick={() => void handleQuickStock(p._id, p.stock + 1)}
                        className="h-7 w-7 rounded border border-sand-border bg-cream text-xs font-semibold"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="p-4">
                    <Badge variant={p.isActive ? 'success' : 'default'}>
                      {p.isActive ? 'Active' : 'Draft'}
                    </Badge>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex gap-1">
                      <Button variant="ghost" size="icon" aria-label="Edit product" onClick={() => openEdit(p)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Delete product"
                        onClick={() => void handleDelete(p._id)}
                      >
                        <Trash2 className="h-4 w-4 text-terracotta" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/40 p-4" role="dialog" aria-modal="true">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-sand-border bg-ivory p-6 shadow-drawer">
            <div className="flex items-center justify-between border-b border-sand-border pb-3">
              <h2 className="font-serif text-2xl font-semibold text-espresso">
                {editing ? 'Edit Product' : 'New Product'}
              </h2>
              <Button variant="ghost" size="icon" aria-label="Close" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="p-name" className="mb-1 block text-sm font-medium">Name *</label>
                  <Input id="p-name" required value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="p-cat" className="mb-1 block text-sm font-medium">Category *</label>
                  <select
                    id="p-cat"
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="h-11 w-full rounded-lg border border-sand-border bg-ivory px-3 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="p-desc" className="mb-1 block text-sm font-medium">Description *</label>
                <textarea
                  id="p-desc"
                  required
                  minLength={5}
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-sand-border bg-ivory px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="p-ptype" className="mb-1 block text-sm font-medium">Pricing Type</label>
                  <select
                    id="p-ptype"
                    value={pricingType}
                    onChange={(e) => setPricingType(e.target.value as PricingType)}
                    className="h-11 w-full rounded-lg border border-sand-border bg-ivory px-3 text-sm"
                  >
                    <option value="fixed">Fixed Price (₹)</option>
                    <option value="price_on_request">Price on Request</option>
                  </select>
                </div>

                {pricingType === 'fixed' && (
                  <>
                    <div>
                      <label htmlFor="p-price" className="mb-1 block text-sm font-medium">Price (₹) *</label>
                      <Input
                        id="p-price"
                        type="number"
                        min={0}
                        required
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="p-cmp" className="mb-1 block text-sm font-medium">Compare At (₹)</label>
                      <Input
                        id="p-cmp"
                        type="number"
                        min={0}
                        value={compareAtPrice}
                        onChange={(e) => setCompareAtPrice(e.target.value)}
                      />
                    </div>
                  </>
                )}

                <div>
                  <label htmlFor="p-stock" className="mb-1 block text-sm font-medium">Stock *</label>
                  <Input
                    id="p-stock"
                    type="number"
                    min={0}
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={isCustomizable}
                    onChange={(e) => setIsCustomizable(e.target.checked)}
                    className="h-4 w-4 accent-rose-dark"
                  />
                  Customizable Product
                </label>
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="h-4 w-4 accent-rose-dark"
                  />
                  Featured on Home
                </label>
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 accent-rose-dark"
                  />
                  Active
                </label>
              </div>

              {isCustomizable && (
                <div className="space-y-3 rounded-xl border border-sand-border bg-cream p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">Customization Fields</span>
                    <Button type="button" variant="outline" size="sm" onClick={addCustomField}>
                      Add Field
                    </Button>
                  </div>
                  {customizationFields.map((field, idx) => (
                    <div key={idx} className="grid gap-2 sm:grid-cols-12 sm:items-center">
                      <Input
                        placeholder="Field Label (e.g., Name on Mug)"
                        value={field.label}
                        onChange={(e) => {
                          const next = [...customizationFields];
                          next[idx] = { ...field, label: e.target.value };
                          setCustomizationFields(next);
                        }}
                        className="sm:col-span-5"
                      />
                      <select
                        value={field.type}
                        onChange={(e) => {
                          const next = [...customizationFields];
                          next[idx] = {
                            ...field,
                            type: e.target.value as CustomizationField['type'],
                          };
                          setCustomizationFields(next);
                        }}
                        className="h-11 rounded-lg border border-sand-border bg-ivory px-2 text-xs sm:col-span-3"
                      >
                        <option value="text">Text</option>
                        <option value="textarea">Textarea</option>
                      </select>
                      <label className="flex items-center gap-1.5 text-xs sm:col-span-3">
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={(e) => {
                            const next = [...customizationFields];
                            next[idx] = { ...field, required: e.target.checked };
                            setCustomizationFields(next);
                          }}
                        />
                        Required
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setCustomizationFields((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-xs text-terracotta sm:col-span-1"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium">Product Images</label>
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-dashed border-sand-border bg-cream px-3 py-2 text-xs font-medium">
                  <ImagePlus className="h-4 w-4 text-rose-dark" />
                  {isUploading ? 'Uploading...' : 'Upload Image'}
                  <input type="file" accept="image/*" onChange={handleUploadImage} className="sr-only" />
                </label>

                {images.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {images.map((img) => (
                      <div key={img.publicId} className="relative h-20 w-16 overflow-hidden rounded-lg border border-sand-border">
                        <img src={img.url} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => void handleRemoveImage(img.publicId)}
                          className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-espresso/80 text-xs text-white"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {formError && <p className="text-sm text-terracotta">{formError}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={isSaving || isUploading}>
                  {isSaving ? 'Saving...' : 'Save Product'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
