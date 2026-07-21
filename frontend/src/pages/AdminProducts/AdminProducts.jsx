import { useState, useEffect } from 'react'
import { createProduct } from '../../services/productService'
import { getCategories } from '../../services/categoryService'

function AdminProducts() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [stockQuantity, setStockQuantity] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories()
        setCategories(data)
        if (data.length > 0) setCategoryId(data[0].id)
      } catch (err) {
        setError('تعذر تحميل الفئات')
      }
    }
    fetchCategories()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)
    try {
      const newProduct = await createProduct({
        name,
        description: description || null,
        price: parseFloat(price),
        stock_quantity: parseInt(stockQuantity) || 0,
        category_id: parseInt(categoryId),
      })
      setMessage(`تم إنشاء المنتج "${newProduct.name}" بنجاح`)
      setName('')
      setDescription('')
      setPrice('')
      setStockQuantity('')
    } catch (err) {
      setError(err.response?.data?.detail || 'حدث خطأ، حاول مرة أخرى')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-2xl font-bold mb-6">إضافة منتج جديد</h1>
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-sm max-w-md">
        {message && (
          <div className="bg-green-100 text-green-700 p-3 rounded mb-4 text-sm">
            {message}
          </div>
        )}
        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <label className="block mb-2 text-sm font-medium">اسم المنتج</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full border border-gray-300 rounded p-2 mb-4"
        />

        <label className="block mb-2 text-sm font-medium">الوصف (اختياري)</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border border-gray-300 rounded p-2 mb-4"
        />

        <label className="block mb-2 text-sm font-medium">السعر</label>
        <input
          type="number"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
          className="w-full border border-gray-300 rounded p-2 mb-4"
        />

        <label className="block mb-2 text-sm font-medium">الكمية المتوفرة</label>
        <input
          type="number"
          value={stockQuantity}
          onChange={(e) => setStockQuantity(e.target.value)}
          className="w-full border border-gray-300 rounded p-2 mb-4"
        />

        <label className="block mb-2 text-sm font-medium">الفئة</label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          required
          className="w-full border border-gray-300 rounded p-2 mb-6"
        >
          {categories.length === 0 ? (
            <option value="">لا توجد فئات — أضيفي فئة أولاً</option>
          ) : (
            categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))
          )}
        </select>

        <button
          type="submit"
          disabled={loading || categories.length === 0}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-blue-300"
        >
          {loading ? 'جاري الإضافة...' : 'إضافة المنتج'}
        </button>
      </form>
    </div>
  )
}

export default AdminProducts