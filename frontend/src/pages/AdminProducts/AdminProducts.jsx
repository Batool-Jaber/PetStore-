import { useState, useEffect, useMemo } from 'react'
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../../services/productService'
import { getCategories } from '../../services/categoryService'
import Modal from '../../components/common/Modal'
import { getBrands } from '../../services/brandService'

const inputClass =
  'w-full h-11 px-4 rounded-lg border border-outline-variant bg-surface focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none'

const emptyForm = {
  name: '',
  description: '',
  price: '',
  stockQuantity: '',
  imageUrl: '',
  categoryId: '',
  brandId: '',
  isActive: true,
}
const LOW_STOCK_THRESHOLD = 5

function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [filterCategoryId, setFilterCategoryId] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null) // null = وضع إضافة
  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [formLoading, setFormLoading] = useState(false)

const fetchAll = async () => {
  try {
    const [productsData, categoriesData, brandsData] = await Promise.all([
      getProducts(),
      getCategories(),
      getBrands(),
    ])
    setProducts(productsData)
    setCategories(categoriesData)
    setBrands(brandsData)
  } catch (err) {
    setError('تعذر تحميل البيانات')
  } finally {
    setLoading(false)
  }
}

  useEffect(() => {
    fetchAll()
  }, [])

  const categoryNameById = useMemo(() => {
    const map = {}
    categories.forEach((c) => (map[c.id] = c.name))
    return map
  }, [categories])

  const stats = useMemo(() => {
    const total = products.length
    const active = products.filter((p) => p.is_active).length
    const lowStock = products.filter(
      (p) => p.stock_quantity > 0 && p.stock_quantity < LOW_STOCK_THRESHOLD
    ).length
    return { total, active, lowStock }
  }, [products])

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase())
      const matchesCategory =
        !filterCategoryId || p.category_id === Number(filterCategoryId)
      return matchesSearch && matchesCategory
    })
  }, [products, search, filterCategoryId])

  const openAddModal = () => {
    setEditingId(null)
    setForm({
      ...emptyForm,
      categoryId: categories[0]?.id || '',
    })
    setFormError('')
    setModalOpen(true)
  }

  const openEditModal = (product) => {
    setEditingId(product.id)
    setForm({
      name: product.name,
      description: product.description || '',
      price: product.price,
      stockQuantity: product.stock_quantity,
      imageUrl: product.image_url || '',
      categoryId: product.category_id,
      brandId: product.brand_id || '',
      isActive: product.is_active,
    })
    setFormError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    if (formLoading) return
    setModalOpen(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setFormLoading(true)

    const payload = {
      name: form.name,
      description: form.description || null,
      price: parseFloat(form.price),
      stock_quantity: parseInt(form.stockQuantity) || 0,
      image_url: form.imageUrl || null,
      category_id: parseInt(form.categoryId),
      brand_id: form.brandId ? parseInt(form.brandId) : null,
      is_active: form.isActive,
    }

    try {
      if (editingId) {
        await updateProduct(editingId, payload)
      } else {
        await createProduct(payload)
      }
      setModalOpen(false)
      await fetchAll()
    } catch (err) {
      setFormError(err.response?.data?.detail || 'حدث خطأ، حاول مرة أخرى')
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (product) => {
    const confirmed = window.confirm(`هل أنتِ متأكدة من حذف "${product.name}"؟`)
    if (!confirmed) return

    try {
      await deleteProduct(product.id)
      setProducts((prev) => prev.filter((p) => p.id !== product.id))
    } catch (err) {
      alert(err.response?.data?.detail || 'تعذر حذف المنتج')
    }
  }

  if (loading)
    return <p className="text-on-surface-variant">جاري التحميل...</p>
  if (error) return <p className="text-error">{error}</p>

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary">إدارة المنتجات</h1>
          <p className="text-on-surface-variant text-sm">
            تصفح وتعديل وإضافة منتجات المتجر
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-primary text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold hover:opacity-90 active:scale-95 transition-all shadow-sm w-fit"
        >
          <span className="material-symbols-outlined">add</span>
          إضافة منتج جديد
        </button>
      </div>

      {/* Stats - بيانات حقيقية فقط */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-outline-variant/20">
          <span className="text-on-surface-variant text-sm">إجمالي المنتجات</span>
          <p className="text-2xl font-bold text-primary mt-2">{stats.total}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-outline-variant/20">
          <span className="text-on-surface-variant text-sm">المنتجات النشطة</span>
          <p className="text-2xl font-bold text-primary mt-2">{stats.active}</p>
        </div>
        <div className="bg-primary text-white p-5 rounded-xl shadow-sm">
          <span className="text-sm opacity-80">مخزون منخفض (أقل من {LOW_STOCK_THRESHOLD})</span>
          <p className="text-2xl font-bold mt-2">{stats.lowStock}</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-xl shadow-sm border border-outline-variant/10 p-4 mb-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">
            search
          </span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحثي باسم المنتج..."
            className="w-full h-11 pr-10 pl-4 rounded-lg bg-surface-container border-none focus:ring-2 focus:ring-primary/20 outline-none"
          />
        </div>
        <select
          value={filterCategoryId}
          onChange={(e) => setFilterCategoryId(e.target.value)}
          className="h-11 px-4 rounded-lg bg-surface-container border-none focus:ring-2 focus:ring-primary/20 outline-none"
        >
          <option value="">كل الفئات</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-outline-variant/10 overflow-hidden">
        {filteredProducts.length === 0 ? (
          <p className="p-8 text-center text-on-surface-variant">
            لا توجد منتجات مطابقة
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-surface-container/40 text-on-surface-variant text-sm">
                <tr>
                  <th className="px-4 py-3 font-semibold">الصورة</th>
                  <th className="px-4 py-3 font-semibold">الاسم</th>
                  <th className="px-4 py-3 font-semibold">الفئة</th>
                  <th className="px-4 py-3 font-semibold">السعر</th>
                  <th className="px-4 py-3 font-semibold">المخزون</th>
                  <th className="px-4 py-3 font-semibold">الحالة</th>
                  <th className="px-4 py-3 font-semibold text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-surface/60 transition-colors">
                    <td className="px-4 py-3">
                      <div className="w-11 h-11 rounded-lg bg-surface-container overflow-hidden flex items-center justify-center border border-outline-variant/20">
                        {p.image_url ? (
                          <img
                            className="w-full h-full object-cover"
                            src={p.image_url}
                            alt={p.name}
                          />
                        ) : (
                          <span className="material-symbols-outlined text-outline-variant">
                            pets
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-primary">{p.name}</td>
                    <td className="px-4 py-3 text-on-surface-variant text-sm">
                      {categoryNameById[p.category_id] || '—'}
                    </td>
                    
                    <td className="px-4 py-3 font-semibold">
                      {Number(p.price).toFixed(2)} د.أ
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          p.stock_quantity === 0
                            ? 'text-error font-semibold'
                            : p.stock_quantity < LOW_STOCK_THRESHOLD
                            ? 'text-secondary font-semibold'
                            : ''
                        }
                      >
                        {p.stock_quantity}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          p.is_active
                            ? 'bg-primary/10 text-primary'
                            : 'bg-surface-container-highest text-on-surface-variant'
                        }`}
                      >
                        {p.is_active ? 'نشط' : 'غير نشط'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-center gap-1">
                        <button
                          onClick={() => openEditModal(p)}
                          className="p-2 text-primary hover:bg-primary/5 rounded-lg transition-colors"
                        >
                          <span className="material-symbols-outlined text-lg">edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(p)}
                          className="p-2 text-error hover:bg-error/5 rounded-lg transition-colors"
                        >
                          <span className="material-symbols-outlined text-lg">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editingId ? 'تعديل المنتج' : 'إضافة منتج جديد'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="bg-error/10 text-error p-3 rounded-lg text-sm">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2 space-y-1">
              <label className="text-sm font-medium block px-1">اسم المنتج</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2 space-y-1">
              <label className="text-sm font-medium block px-1">الوصف (اختياري)</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none resize-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium block px-1">السعر (د.أ)</label>
              <input
                type="number"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
                className={inputClass}
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium block px-1">الكمية المتوفرة</label>
              <input
                type="number"
                value={form.stockQuantity}
                onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium block px-1">الفئة</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                required
                className={inputClass}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium block px-1">الماركة (اختياري)</label>
              <select
                value={form.brandId}
                onChange={(e) => setForm({ ...form, brandId: e.target.value })}
                className={inputClass}
              >
                <option value="">بدون ماركة</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              </div>
            <div className="space-y-1">
              <label className="text-sm font-medium block px-1">الحالة</label>
              <div className="flex gap-4 items-center h-11">
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input
                    type="radio"
                    checked={form.isActive === true}
                    onChange={() => setForm({ ...form, isActive: true })}
                  />
                  نشط
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input
                    type="radio"
                    checked={form.isActive === false}
                    onChange={() => setForm({ ...form, isActive: false })}
                  />
                  غير نشط
                </label>
              </div>
            </div>

            <div className="md:col-span-2 space-y-1">
              <label className="text-sm font-medium block px-1">رابط صورة المنتج (اختياري)</label>
              <input
                type="url"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://example.com/image.jpg"
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="px-6 py-3 rounded-lg font-semibold border border-outline-variant hover:bg-surface-container transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={formLoading}
              className="px-6 py-3 rounded-lg font-semibold bg-primary text-white hover:opacity-90 active:scale-95 disabled:opacity-60 transition-all"
            >
              {formLoading
                ? 'جاري الحفظ...'
                : editingId
                ? 'حفظ التعديلات'
                : 'حفظ المنتج'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default AdminProducts