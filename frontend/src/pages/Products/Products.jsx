import { useState, useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getProducts } from '../../services/productService'
import { getCategories } from '../../services/categoryService'
import { getBrands } from '../../services/brandService'
import { useCart } from '../../hooks/useCart'

function Products() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const initialCategory = searchParams.get('category')
  const [selectedCategoryIds, setSelectedCategoryIds] = useState(
    initialCategory ? [Number(initialCategory)] : []
  )
  const [selectedBrandIds, setSelectedBrandIds] = useState([])
  const [maxPrice, setMaxPrice] = useState(null) // null = لسه ما تحدد الحد الأقصى الحقيقي
  const [sortBy, setSortBy] = useState('newest')
  const { addItem } = useCart()

  const handleAddToCart = async (productId) => {
    try {
      await addItem(productId, 1)
    } catch (err) {
      alert(err.response?.data?.detail || 'تعذر إضافة المنتج للسلة')
    }
  }
  useEffect(() => {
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

        const highest = Math.max(...productsData.map((p) => Number(p.price)), 0)
        setMaxPrice(highest)
      } catch (err) {
        setError('حدث خطأ أثناء تحميل المنتجات')
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [])

  const priceCeiling = useMemo(
    () => Math.max(...products.map((p) => Number(p.price)), 0),
    [products]
  )

  const toggleCategory = (id) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    )
    setSearchParams({}) // بمجرد ما المستخدم يتفاعل يدويًا، نلغي فلتر الرابط الأولي
  }

  const toggleBrand = (id) => {
    setSelectedBrandIds((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]
    )
  }

  const clearFilters = () => {
    setSelectedCategoryIds([])
    setSelectedBrandIds([])
    setMaxPrice(priceCeiling)
    setSearchParams({})
  }

  const visibleProducts = products.filter((p) => p.is_active !== false)

  const filteredProducts = useMemo(() => {
    let result = visibleProducts.filter((p) => {
      const matchesCategory =
        selectedCategoryIds.length === 0 ||
        selectedCategoryIds.includes(p.category_id)
      const matchesBrand =
        selectedBrandIds.length === 0 ||
        (p.brand_id && selectedBrandIds.includes(p.brand_id))
      const matchesPrice = maxPrice === null || Number(p.price) <= maxPrice
      return matchesCategory && matchesBrand && matchesPrice
    })

    if (sortBy === 'price-asc') {
      result = [...result].sort((a, b) => Number(a.price) - Number(b.price))
    } else if (sortBy === 'price-desc') {
      result = [...result].sort((a, b) => Number(b.price) - Number(a.price))
    } else {
      result = [...result].sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
      )
    }

    return result
  }, [visibleProducts, selectedCategoryIds, selectedBrandIds, maxPrice, sortBy])

  const categoryNameById = useMemo(() => {
    const map = {}
    categories.forEach((c) => (map[c.id] = c.name))
    return map
  }, [categories])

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

  return (
    <div className="min-h-screen bg-surface font-sans" dir="rtl">
      <div className="max-w-6xl mx-auto px-4 md:px-16 py-10">
        <div className="mb-8">
          <span className="text-secondary text-sm font-medium tracking-wider uppercase">
            تصفح
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-primary mt-1">
            كل المنتجات
          </h1>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar Filters */}
          <aside className="w-full md:w-64 shrink-0 space-y-4">
            <div className="bg-white p-5 rounded-xl shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-primary">الفلاتر</h3>
                <button
                  onClick={clearFilters}
                  className="text-secondary text-xs hover:underline"
                >
                  مسح الكل
                </button>
              </div>

              {/* Category */}
              {categories.length > 0 && (
                <div className="mb-6">
                  <span className="text-sm font-medium text-on-surface mb-3 block">
                    الفئة
                  </span>
                  <div className="space-y-2">
                    {categories.map((cat) => (
                      <label
                        key={cat.id}
                        className="flex items-center gap-2 cursor-pointer group"
                      >
                        <input
                          type="checkbox"
                          checked={selectedCategoryIds.includes(cat.id)}
                          onChange={() => toggleCategory(cat.id)}
                          className="rounded border-outline text-primary focus:ring-primary w-4 h-4"
                        />
                        <span className="text-sm text-on-surface-variant group-hover:text-primary transition-colors">
                          {cat.name}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Price */}
              {priceCeiling > 0 && (
                <div className="mb-6">
                  <span className="text-sm font-medium text-on-surface mb-3 block">
                    السعر الأقصى
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={priceCeiling}
                    step={1}
                    value={maxPrice ?? priceCeiling}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-secondary"
                  />
                  <div className="flex justify-between mt-2 text-xs text-outline">
                    <span>0 د.أ</span>
                    <span>{maxPrice ?? priceCeiling} د.أ</span>
                  </div>
                </div>
              )}

              {/* Brand */}
              {brands.length > 0 && (
                <div>
                  <span className="text-sm font-medium text-on-surface mb-3 block">
                    الماركة
                  </span>
                  <div className="space-y-2">
                    {brands.map((brand) => (
                      <label
                        key={brand.id}
                        className="flex items-center gap-2 cursor-pointer group"
                      >
                        <input
                          type="checkbox"
                          checked={selectedBrandIds.includes(brand.id)}
                          onChange={() => toggleBrand(brand.id)}
                          className="rounded border-outline text-primary focus:ring-primary w-4 h-4"
                        />
                        <span className="text-sm text-on-surface-variant group-hover:text-primary transition-colors">
                          {brand.name}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4 bg-surface-container p-4 rounded-xl">
              <span className="text-sm text-on-surface-variant">
                عرض {filteredProducts.length} من {visibleProducts.length} منتج
              </span>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium shrink-0">ترتيب حسب:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-white border-none rounded-lg text-sm py-2 px-3 focus:ring-2 focus:ring-primary/20 outline-none"
                >
                  <option value="newest">الأحدث</option>
                  <option value="price-asc">السعر: من الأقل للأعلى</option>
                  <option value="price-desc">السعر: من الأعلى للأقل</option>
                </select>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <p className="text-on-surface-variant text-center py-12">
                لا توجد منتجات مطابقة للفلاتر المختارة
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((p) => {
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

                      <span className="text-xs text-secondary font-medium mb-1">
                        {categoryNameById[p.category_id] || ''}
                      </span>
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
                          <span className="material-symbols-outlined block" onClick={() => handleAddToCart(p.id)}>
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
      </div>
    </div>
  )
}

export default Products