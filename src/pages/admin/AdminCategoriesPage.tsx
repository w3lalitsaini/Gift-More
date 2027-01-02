import { ImagePlus, Pencil, Plus, Trash2 } from 'lucide-react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/ToastContext';
import { useAdminAuth } from '@/features/admin/auth/AdminAuthContext';
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  updateAdminCategory,
  uploadAdminImage,
} from '@/services/admin.api';
import { Category } from '@/types/category';
import { getApiErrorMessage } from '@/utils/error';

export default function AdminCategoriesPage() {
  const { admin } = useAdminAuth();
  const { showToast } = useToast();
  const isOwner = admin?.role === 'owner';

  const [categories, setCategories] = React.useState<Category[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = React.useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Category | null>(null);
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [displayOrder, setDisplayOrder] = React.useState('0');
  const [isActive, setIsActive] = React.useState(true);
  const [image, setImage] = React.useState<{ url: string; publicId: string } | undefined>();
  const [isUploading, setIsUploading] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchAdminCategories();
      setCategories(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setDisplayOrder('0');
    setIsActive(true);
    setImage(undefined);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description || '');
    setDisplayOrder(String(cat.displayOrder));
    setIsActive(cat.isActive);
    setImage(cat.image);
    setFormError(null);
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setFormError(null);
    try {
      const uploaded = await uploadAdminImage(file);
      setImage(uploaded);
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Image upload failed.'));
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsSaving(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim() || undefined,
        displayOrder: Number(displayOrder) || 0,
        isActive,
        image,
      };
      if (editing) {
        await updateAdminCategory(editing._id, payload);
      } else {
        await createAdminCategory(payload);
      }
      setModalOpen(false);
      showToast(editing ? 'Category updated.' : 'Category created.');
      await load();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Could not save category.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteAdminCategory(deleteTarget._id);
      setDeleteTarget(null);
      showToast('Category deleted.');
      await load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete category.'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-espresso">Categories</h1>
          <p className="mt-1 text-sm text-cocoa">Organize your gift catalog collections.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Category
        </Button>
      </div>

      {error && <p className="text-sm text-terracotta">{error}</p>}

      {isLoading ? (
        <div className="h-48 animate-pulse rounded-xl bg-sand" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-sand-border bg-ivory">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-sand-border text-xs text-cocoa">
                <th className="p-4 font-medium">Category</th>
                <th className="p-4 font-medium">Order</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-border">
              {categories.map((cat) => (
                <tr key={cat._id}>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-sand">
                        {cat.image?.url && (
                          <img src={cat.image.url} alt="" className="h-full w-full object-cover" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-espresso">{cat.name}</p>
                        <p className="text-xs text-cocoa">{cat.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 tabular-nums">{cat.displayOrder}</td>
                  <td className="p-4">
                    <Badge variant={cat.isActive ? 'success' : 'default'}>
                      {cat.isActive ? 'Active' : 'Hidden'}
                    </Badge>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex gap-1">
                      <Button variant="ghost" size="icon" aria-label="Edit category" onClick={() => openEdit(cat)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      {isOwner && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete category"
                          onClick={() => setDeleteTarget(cat)}
                        >
                          <Trash2 className="h-4 w-4 text-terracotta" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'New Category'}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="cat-name" className="mb-1 block text-sm font-medium">Name</label>
            <Input id="cat-name" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div>
            <label htmlFor="cat-desc" className="mb-1 block text-sm font-medium">Description</label>
            <Input id="cat-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="cat-order" className="mb-1 block text-sm font-medium">Display Order</label>
              <Input
                id="cat-order"
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
              />
            </div>
            <div className="flex items-end pb-2">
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
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Category Image</label>
            <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-dashed border-sand-border bg-cream px-3 py-2 text-xs font-medium">
              <ImagePlus className="h-4 w-4 text-rose-dark" />
              {isUploading ? 'Uploading...' : 'Upload Image'}
              <input type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" />
            </label>
            {image?.url && (
              <img src={image.url} alt="" className="mt-2 h-16 w-16 rounded-lg object-cover" />
            )}
          </div>

          {formError && <p className="text-sm text-terracotta">{formError}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSaving || isUploading}>
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        description={`Delete "${deleteTarget?.name}"? Categories with assigned products cannot be deleted.`}
        confirmLabel="Delete Category"
        isConfirming={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
