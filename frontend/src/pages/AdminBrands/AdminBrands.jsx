import { useState } from 'react'
import { createBrand } from '../../services/brandService'

function AdminBrands() {
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)
    try {
      const newBrand = await createBrand({ name })
      setMessage(`تم إنشاء الماركة "${newBrand.name}" بنجاح`)
      setName('')
    } catch (err) {
      setError(err.response?.data?.detail || 'حدث خطأ، حاول مرة أخرى')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-2xl font-bold mb-6">إضافة ماركة جديدة</h1>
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

        <label className="block mb-2 text-sm font-medium">اسم الماركة</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full border border-gray-300 rounded p-2 mb-6"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-blue-300"
        >
          {loading ? 'جاري الإضافة...' : 'إضافة الماركة'}
        </button>
      </form>
    </div>
  )
}

export default AdminBrands