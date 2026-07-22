import { useState, useEffect } from 'react'
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../../services/categoryService'
import Modal from '../../components/common/Modal'

const inputClass =
  'w-full h-11 px-4 rounded-lg border border-outline-variant bg-surface focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none'

const emptyForm = { name: '', description: '' }

function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [formLoading, setFormLoading] = useState(false)

  const fetchAll = async () => {
    try {
      const data = await getCategories()
      setCategories(data)
    } catch (err) {
      setError('تعذر تحميل الفئات')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAll()
  }, [])

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  )

  const openAddModal = () => {
    setEditingId(null)
    setForm(emptyForm)
    setFormError('')
    setModalOpen(true)
  }

  const openEditModal = (cat) => {
    setEditingId(cat.id)
    setForm({ name: cat.name, description: cat.description || '' })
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

    const payload = { name: form.name, description: form.description || null }

    try {
      if (editingId) {
        await updateCategory(editingId, payload)
      } else {
        await createCategory(payload)
      }
      setModalOpen(false)
      await fetchAll()
    } catch (err) {
      setFormError(err.response?.data?.detail || 'حدث خطأ، حاول مرة أخرى')
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (cat) => {
    const confirmed = window.confirm(`هل أنتِ متأكدة من حذف "${cat.name}"؟`)
    if (!confirmed) return

    try {
      await deleteCategory(cat.id)
      setCategories((prev) => prev.filter((c) => c.id !== cat.id))
    } catch (err) {
      alert(err.response?.data?.detail || 'تعذر حذف الفئة')
    }
  }

  if (loading) return <p className="text-on-surface-variant">جاري التحميل...</p>
  if (error) return <p className="text-error">{error}</p>

  return (
    <div>
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary">إدارة الفئات</h1>
          <p className="text-on-surface-variant text-sm">
            تصفح وتعديل وإضافة فئات المنتجات
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-primary text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold hover:opacity-90 active:scale-95 transition-all shadow-sm w-fit"
        >
          <span className="material-symbols-outlined">add</span>
          إضافة فئة جديدة
        </button>
      </div>

      <div className="bg-white p-5 rounded-xl shadow-sm border border-outline-variant/20 mb-6 w-fit">
        <span className="text-on-surface-variant text-sm">إجمالي الفئات</span>
        <p className="text-2xl font-bold text-primary mt-2">{categories.length}</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-outline-variant/10 p-4 mb-4">
        <div className="relative">
          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">
            search
          </span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحثي باسم الفئة..."
            className="w-full h-11 pr-10 pl-4 rounded-lg bg-surface-container border-none focus:ring-2 focus:ring-primary/20 outline-none"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-outline-variant/10 overflow-hidden">
        {filteredCategories.length === 0 ? (
          <p className="p-8 text-center text-on-surface-variant">
            لا توجد فئات مطابقة
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-surface-container/40 text-on-surface-variant text-sm">
                <tr>
                  <th className="px-4 py-3 font-semibold">الاسم</th>
                  <th className="px-4 py-3 font-semibold">الوصف</th>
                  <th className="px-4 py-3 font-semibold text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10">
                {filteredCategories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-surface/60 transition-colors">
                    <td className="px-4 py-3 font-medium text-primary">{cat.name}</td>
                    <td className="px-4 py-3 text-on-surface-variant text-sm">
                      {cat.description || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-center gap-1">
                        <button
                          onClick={() => openEditModal(cat)}
                          className="p-2 text-primary hover:bg-primary/5 rounded-lg transition-colors"
                        >
                          <span className="material-symbols-outlined text-lg">edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(cat)}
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

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editingId ? 'تعديل الفئة' : 'إضافة فئة جديدة'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="bg-error/10 text-error p-3 rounded-lg text-sm">
              {formError}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-sm font-medium block px-1">اسم الفئة</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              className={inputClass}
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium block px-1">الوصف (اختياري)</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none resize-none"
            />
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
              {formLoading ? 'جاري الحفظ...' : editingId ? 'حفظ التعديلات' : 'حفظ الفئة'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default AdminCategories