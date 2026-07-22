import { useState, useEffect } from 'react'
import {
  getBrands,
  createBrand,
  updateBrand,
  deleteBrand,
} from '../../services/brandService'
import Modal from '../../components/common/Modal'

const inputClass =
  'w-full h-11 px-4 rounded-lg border border-outline-variant bg-surface focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none'

function AdminBrands() {
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [name, setName] = useState('')
  const [formError, setFormError] = useState('')
  const [formLoading, setFormLoading] = useState(false)

  const fetchAll = async () => {
    try {
      const data = await getBrands()
      setBrands(data)
    } catch (err) {
      setError('تعذر تحميل الماركات')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAll()
  }, [])

  const filteredBrands = brands.filter((b) =>
    b.name.toLowerCase().includes(search.toLowerCase())
  )

  const openAddModal = () => {
    setEditingId(null)
    setName('')
    setFormError('')
    setModalOpen(true)
  }

  const openEditModal = (brand) => {
    setEditingId(brand.id)
    setName(brand.name)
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

    try {
      if (editingId) {
        await updateBrand(editingId, { name })
      } else {
        await createBrand({ name })
      }
      setModalOpen(false)
      await fetchAll()
    } catch (err) {
      setFormError(err.response?.data?.detail || 'حدث خطأ، حاول مرة أخرى')
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (brand) => {
    const confirmed = window.confirm(`هل أنتِ متأكدة من حذف "${brand.name}"؟`)
    if (!confirmed) return

    try {
      await deleteBrand(brand.id)
      setBrands((prev) => prev.filter((b) => b.id !== brand.id))
    } catch (err) {
      alert(err.response?.data?.detail || 'تعذر حذف الماركة')
    }
  }

  if (loading) return <p className="text-on-surface-variant">جاري التحميل...</p>
  if (error) return <p className="text-error">{error}</p>

  return (
    <div>
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary">إدارة الماركات</h1>
          <p className="text-on-surface-variant text-sm">
            تصفح وتعديل وإضافة ماركات المنتجات
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-primary text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold hover:opacity-90 active:scale-95 transition-all shadow-sm w-fit"
        >
          <span className="material-symbols-outlined">add</span>
          إضافة ماركة جديدة
        </button>
      </div>

      <div className="bg-white p-5 rounded-xl shadow-sm border border-outline-variant/20 mb-6 w-fit">
        <span className="text-on-surface-variant text-sm">إجمالي الماركات</span>
        <p className="text-2xl font-bold text-primary mt-2">{brands.length}</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-outline-variant/10 p-4 mb-4">
        <div className="relative">
          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">
            search
          </span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحثي باسم الماركة..."
            className="w-full h-11 pr-10 pl-4 rounded-lg bg-surface-container border-none focus:ring-2 focus:ring-primary/20 outline-none"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-outline-variant/10 overflow-hidden">
        {filteredBrands.length === 0 ? (
          <p className="p-8 text-center text-on-surface-variant">
            لا توجد ماركات مطابقة
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-surface-container/40 text-on-surface-variant text-sm">
                <tr>
                  <th className="px-4 py-3 font-semibold">الاسم</th>
                  <th className="px-4 py-3 font-semibold text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10">
                {filteredBrands.map((brand) => (
                  <tr key={brand.id} className="hover:bg-surface/60 transition-colors">
                    <td className="px-4 py-3 font-medium text-primary">{brand.name}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-center gap-1">
                        <button
                          onClick={() => openEditModal(brand)}
                          className="p-2 text-primary hover:bg-primary/5 rounded-lg transition-colors"
                        >
                          <span className="material-symbols-outlined text-lg">edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(brand)}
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
        title={editingId ? 'تعديل الماركة' : 'إضافة ماركة جديدة'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="bg-error/10 text-error p-3 rounded-lg text-sm">
              {formError}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-sm font-medium block px-1">اسم الماركة</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className={inputClass}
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
              {formLoading ? 'جاري الحفظ...' : editingId ? 'حفظ التعديلات' : 'حفظ الماركة'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default AdminBrands