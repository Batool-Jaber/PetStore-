import { useState, useEffect } from 'react'
import { getBrands } from '../../services/brandService'

function Brands() {
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const data = await getBrands()
        setBrands(data)
      } catch (err) {
        setError('حدث خطأ أثناء تحميل الماركات')
      } finally {
        setLoading(false)
      }
    }
    fetchBrands()
  }, [])

  if (loading) return <div className="p-8 text-center">جاري التحميل...</div>
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-2xl font-bold mb-6">الماركات</h1>
      {brands.length === 0 ? (
        <p className="text-gray-500">لا توجد ماركات حاليًا</p>
      ) : (
        <ul className="space-y-3">
          {brands.map((b) => (
            <li key={b.id} className="bg-white p-4 rounded shadow-sm">
              <h2 className="font-semibold">{b.name}</h2>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default Brands