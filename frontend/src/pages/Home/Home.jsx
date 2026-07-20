import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getCategories } from '../../services/categoryService'
import { getProducts } from '../../services/productService'

function Home() {
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesData, productsData] = await Promise.all([
          getCategories(),
          getProducts(),
        ])
        setCategories(categoriesData)
        setProducts(productsData)
      } catch (err) {
        setError('حدث خطأ أثناء تحميل البيانات')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) return <div className="p-8 text-center">جاري التحميل...</div>
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-blue-600 text-white py-16 text-center">
        <h1 className="text-4xl font-bold mb-2">Royal Pet Store</h1>
        <p className="text-blue-100">كل ما يحتاجه حيوانك الأليف في مكان واحد</p>
      </div>

      <div className="max-w-5xl mx-auto p-8">
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4">تصفح حسب الفئة</h2>
          {categories.length === 0 ? (
            <p className="text-gray-500">لا توجد فئات حاليًا</p>
          ) : (
            <div className="flex gap-3 flex-wrap">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to="/categories"
                  className="bg-white px-4 py-2 rounded shadow-sm hover:bg-blue-50"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-xl font-bold mb-4">منتجات مميزة</h2>
          {products.length === 0 ? (
            <p className="text-gray-500">لا توجد منتجات حاليًا</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {products.map((p) => (
                <div key={p.id} className="bg-white p-4 rounded shadow-sm">
                  <h3 className="font-semibold">{p.name}</h3>
                  <p className="text-blue-600 font-bold">{p.price} د.أ</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Home