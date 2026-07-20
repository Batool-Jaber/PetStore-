import { useState, useEffect } from 'react'
import { getCategories } from '../../services/categoryService'

function Categories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories()
        setCategories(data)
      } catch (err) {
        setError('حدث خطأ أثناء تحميل الفئات')
      } finally {
        setLoading(false)
      }
    }
    fetchCategories()
  }, [])

  if (loading) return <div className="p-8 text-center">جاري التحميل...</div>
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-2xl font-bold mb-6">الفئات</h1>
      {categories.length === 0 ? (
        <p className="text-gray-500">لا توجد فئات حاليًا</p>
      ) : (
        <ul className="space-y-3">
          {categories.map((cat) => (
            <li key={cat.id} className="bg-white p-4 rounded shadow-sm">
              <h2 className="font-semibold">{cat.name}</h2>
              {cat.description && (
                <p className="text-gray-600 text-sm">{cat.description}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default Categories