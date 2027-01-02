import { Archive, ImagePlus, Pencil, Plus, RotateCcw } from 'lucide-react';
import * as React from 'react';
import { PriceDisplay } from '@/components/common/PriceDisplay';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/ToastContext';
import { useAdminAuth } from '@/features/admin/auth/AdminAuthContext';
import {
  archiveAdminProduct,
  createAdminProduct,
  deleteAdminImage,
  fetchAdminCategories,
  fetchAdminProducts,
  restoreAdminProduct,
  updateAdminProduct,
  updateAdminProductStock,
  uploadAdminImage,
} from '@/services/admin.api';
import { PaginationMeta } from '@/types/api';
import { Category } from '@/types/category';
import { CustomizationField, PricingType, Product, ProductImage } from '@/types/product';
import { getApiErrorMessage } from '@/utils/error';

export default function AdminProductsPage() {
  const { admin } = useAdminAuth();
  const { showToast } = useToast();
  const isOwner = admin?.role === 'owner';

  const [products, setProducts] = React.useState<Product[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [pagination, setPagination] = React.useState<PaginationMeta | null>(null);
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = React.useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Product | null>(null);
  const [name, setName] = React.useState('');
  const [shortDescription, setShortDescription] = React.useState('');
  const [categoryId, setCategoryId] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [pricingType, setPricingType] = React.useState<PricingType>('fixed');
  const [price, setPrice] = React.useState('');
  const [compareAtPrice, setCompareAtPrice] = React.useState('');
  const [stock, setStock] = React.useState('10');
  const [sku, setSku] = React.useState('');
  const [tagsInput, setTagsInput] = React.useState('');
  const [isCustomizable, setIsCustomizable] = React.useState(false);
  const [customizationFields, setCustomizationFields] = React.useState<CustomizationField[]>([]);
  const [isFeatured, setIsFeatured] = React.useState(false);
  const [isActive, setIsActive] = React.useState(true);
  const [images, setImages] = React.useState<ProductImage[]>([]);
  const [removedPublicIds, setRemovedPublicIds] = React.useState<string[]>([]);
  const [newlyUploadedIds, setNewlyUploadedIds] = React.useState<string[]>([]);
  const [isUploading, setIsUploading] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const loadData = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetchAdminProducts({ search: search || undefined, page, limit: 20 }),
        fetchAdminCategories(),
      ]);
      setProducts(prodRes.items);
      setPagination(prodRes.pagination);
      setCategories(catRes);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load products.'));
    } finally {
      setIsLoading(false);
    }
  }, [search, page]);

  React.useEffect(() => {
    void loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setShortDescription('');
    setCategoryId(categories[0]?._id || '');
    setDescription('');
    setPricingType('fixed');
    setPrice('');
    setCompareAtPrice('');
    setStock('10');
    setSku('');
    setTagsInput('');
    setIsCustomizable(false);
    setCustomizationFields([]);
    setIsFeatured(false);
    setIsActive(true);
    setImages([]);
    setRemovedPublicIds([]);
    setNewlyUploadedIds([]);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setName(p.name);
    setShortDescription(p.shortDescription || '');
    setCategoryId(typeof p.category === 'object' ? p.category._id : p.category);
    setDescription(p.description);
    setPricingType(p.pricingType);
    setPrice(p.price !== undefined ? String(p.price) : '');
    setCompareAtPrice(p.compareAtPrice !== undefined ? String(p.compareAtPrice) : '');
    setStock(String(p.stock));
    setSku(p.sku || '');
    setTagsInput((p.tags || []).join(', '));
    setIsCustomizable(p.isCustomizable);
    setCustomizationFields(p.customizationFields || []);
    setIsFeatured(p.isFeatured);
    setIsActive(p.isActive);
    setImages(p.images || []);
    setRemovedPublicIds([]);
    setNewlyUploadedIds([]);
    setFormError(null);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    // Clean up newly uploaded images that were never saved to DB
    for (const publicId of newlyUploadedIds) {
      void deleteAdminImage(publicId).catch(() => {});
    }
    setModalOpen(false);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setFormError(null);
    try {
      const uploaded = await uploadAdminImage(file);
      setImages((prev) => [...prev, { ...uploaded, alt: name || 'Gift image' }]);
      setNewlyUploadedIds((prev) => [...prev, uploaded.publicId]);
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Image upload failed.'));
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleRemoveImage = (publicId: string) => {
    setImages((prev) => prev.filter((i) => i.publicId !== publicId));
    setRemovedPublicIds((prev) => [...prev, publicId]);
  };

  const addCustomField = () => {
    setCustomizationFields((prev) => [
      ...prev,
      { label: '', type: 'text', required: false, options: [] },
    ]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsSaving(true);
    try {
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const payload: Record<string, unknown> = {
        name: name.trim(),
        shortDescription: shortDescription.trim() || undefined,
        category: categoryId,
        description: description.trim(),
        pricingType,
        price: pricingType === 'fixed' ? Number(price) : undefined,
        compareAtPrice:
          pricingType === 'fixed' && compareAtPrice ? Number(compareAtPrice) : undefined,
        stock: Number(stock) || 0,
        sku: sku.trim() || undefined,
        tags,
        isCustomizable,
        customizationFields: isCustomizable
          ? customizationFields
              .filter((f) => f.label.trim().length > 0)
              .map((f) => ({
                ...f,
                options: f.type === 'select' ? (f.options || []).filter(Boolean) : undefined,
              }))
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

      // Only delete removed images from Cloudinary AFTER DB save succeeds
      for (const publicId of removedPublicIds) {
        void deleteAdminImage(publicId).catch(() => {});
      }
      setNewlyUploadedIds([]);
      setModalOpen(false);
      showToast(editing ? 'Product updated.' : 'Product created.');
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
      showToast('Stock updated.');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleConfirmArchive = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await archiveAdminProduct(deleteTarget._id);
      setDeleteTarget(null);
      showToast('Product archived. Historical orders remain intact.');
      await loadData();
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleRestore = async (p: Product) => {
    try {
      await restoreAdminProduct(p._id);
      showToast(`"${p.name}" restored to active catalog.`);
      await loadData();
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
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
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search products..."
          aria-label="Search admin products"
        />
      </div>

      {error && <p className="text-sm text-terracotta">{error}</p>}

      {isLoading ? (
        <div className="h-56 animate-pulse rounded-xl bg-sand" />
      ) : (
        <>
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
                          aria-label={`Decrease stock for ${p.name}`}
                          onClick={() => void handleQuickStock(p._id, p.stock - 1)}
                          className="h-8 w-8 rounded border border-sand-border bg-cream text-xs font-semibold"
                        >
                          -
                        </button>
                        <span className="w-8 text-center tabular-nums font-medium">{p.stock}</span>
                        <button
                          type="button"
                          aria-label={`Increase stock for ${p.name}`}
                          onClick={() => void handleQuickStock(p._id, p.stock + 1)}
                          className="h-8 w-8 rounded border border-sand-border bg-cream text-xs font-semibold"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge variant={p.isActive ? 'success' : 'warning'}>
                        {p.isActive ? 'Active' : 'Archived'}
                      </Badge>
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex gap-1">
                        <Button variant="ghost" size="icon" aria-label="Edit product" onClick={() => openEdit(p)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        {isOwner && p.isActive && (
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Archive product"
                            onClick={() => setDeleteTarget(p)}
                          >
                            <Archive className="h-4 w-4 text-amber" />
                          </Button>
                        )}
                        {isOwner && !p.isActive && (
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Restore product"
                            onClick={() => void handleRestore(p)}
                          >
                            <RotateCcw className="h-4 w-4 text-sage" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="text-xs tabular-nums text-cocoa">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}

      <Dialog
        open={modalOpen}
        onClose={handleCloseModal}
        title={editing ? 'Edit Product' : 'New Product'}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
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
            <label htmlFor="p-short" className="mb-1 block text-sm font-medium">Short Description</label>
            <Input
              id="p-short"
              maxLength={220}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="One-line highlight shown under product title"
            />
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
            <div>
              <label htmlFor="p-sku" className="mb-1 block text-sm font-medium">SKU</label>
              <Input id="p-sku" value={sku} onChange={(e) => setSku(e.target.value)} placeholder="GM-MUG-01" />
            </div>
            <div>
              <label htmlFor="p-tags" className="mb-1 block text-sm font-medium">Tags (comma-separated)</label>
              <Input
                id="p-tags"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="birthday, mug, couple"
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
                <div key={idx} className="space-y-2 rounded-lg border border-sand-border/60 bg-ivory p-2.5">
                  <div className="grid gap-2 sm:grid-cols-12 sm:items-center">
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
                      <option value="select">Dropdown (Select)</option>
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
                      aria-label="Remove customization field"
                      onClick={() =>
                        setCustomizationFields((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-xs text-terracotta sm:col-span-1"
                    >
                      ×
                    </button>
                  </div>
                  {field.type === 'select' && (
                    <Input
                      placeholder="Comma-separated options (e.g., Dusty Rose, Soft Gold, Black)"
                      value={(field.options || []).join(', ')}
                      onChange={(e) => {
                        const next = [...customizationFields];
                        next[idx] = {
                          ...field,
                          options: e.target.value.split(',').map((o) => o.trim()),
                        };
                        setCustomizationFields(next);
                      }}
                    />
                  )}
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
                      aria-label="Remove image"
                      onClick={() => handleRemoveImage(img.publicId)}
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
            <Button variant="outline" onClick={handleCloseModal}>Cancel</Button>
            <Button type="submit" disabled={isSaving || isUploading}>
              {isSaving ? 'Saving...' : 'Save Product'}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Archive Product"
        description={`Archive "${deleteTarget?.name}"? It will be hidden from the public storefront and checkout, while preserving all historical orders, custom requests, and product images.`}
        confirmLabel="Archive Product"
        isConfirming={isDeleting}
        onConfirm={() => void handleConfirmArchive()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
