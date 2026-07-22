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

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <p className="font-sans text-on-surface-variant">جاري التحميل...</p>
      </div>
    )
  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <p className="font-sans text-error">{error}</p>
      </div>
    )

  // منتج غير مُفعّل (is_active = false) بيتخفى من العرض العام
  const visibleProducts = products.filter((p) => p.is_active !== false)

  return (
    <div className="min-h-screen bg-surface font-sans" dir="rtl">
      <div className="max-w-6xl mx-auto px-4 md:px-16 py-12">
        <div className="mb-10">
          <span className="text-secondary text-sm font-medium tracking-wider uppercase">
            تصفح
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-primary mt-1">
            كل المنتجات
          </h1>
        </div>

        {visibleProducts.length === 0 ? (
          <p className="text-on-surface-variant">لا توجد منتجات حاليًا</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {visibleProducts.map((p) => {
              const outOfStock = p.stock_quantity === 0
              return (
                <div
                  key={p.id}
                  className="bg-white rounded-xl p-5 shadow-[0px_4px_20px_rgba(0,35,102,0.05)] hover:shadow-[0px_8px_30px_rgba(0,35,102,0.08)] transition-all flex flex-col"
                >
                  <div className="aspect-square mb-4 flex items-center justify-center relative">
                    {p.image_url ? (
                      <img
                        className="w-full h-full object-contain"
                        src={p.image_url}
                        alt={p.name}
                      />
                    ) : (
                      <span className="material-symbols-outlined text-6xl text-outline-variant">
                        pets
                      </span>
                    )}
                    {outOfStock && (
                      <span className="absolute top-0 right-0 bg-error/10 text-error text-xs font-semibold px-2 py-1 rounded-full">
                        نفدت الكمية
                      </span>
                    )}
                  </div>

                  <h3 className="font-semibold text-primary text-lg mb-1">
                    {p.name}
                  </h3>
                  {p.description && (
                    <p className="text-sm text-on-surface-variant mb-3 line-clamp-2">
                      {p.description}
                    </p>
                  )}

                  <div className="mt-auto flex items-center justify-between">
                    <span className="font-semibold text-primary">
                      {Number(p.price).toFixed(2)} د.أ
                    </span>
                    <button
                      disabled={outOfStock}
                      className="bg-primary text-white p-2 rounded-lg hover:bg-primary-container transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <span className="material-symbols-outlined block">
                        add_shopping_cart
                      </span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default Products