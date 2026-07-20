import { useState, useEffect } from 'react'
import { getProducts } from '../../services/productService'

function Products() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts()
        setProducts(data)
      } catch (err) {
        setError('حدث خطأ أثناء تحميل المنتجات')
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [])

  if (loading) return <div className="p-8 text-center">جاري التحميل...</div>
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-2xl font-bold mb-6">المنتجات</h1>
      {products.length === 0 ? (
        <p className="text-gray-500">لا توجد منتجات حاليًا</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {products.map((p) => (
            <div key={p.id} className="bg-white p-4 rounded shadow-sm">
              <h2 className="font-semibold">{p.name}</h2>
              {p.description && (
                <p className="text-gray-600 text-sm mb-2">{p.description}</p>
              )}
              <p className="text-blue-600 font-bold">{p.price} د.أ</p>
              <p className="text-xs text-gray-400">
                الكمية المتوفرة: {p.stock_quantity}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Products