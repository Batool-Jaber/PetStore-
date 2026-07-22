import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getCategories } from '../../services/categoryService'
import { getCategoryIcon, CATEGORY_COLOR_STYLES } from '../../utils/categoryStyle'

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
      <div className="max-w-6xl mx-auto px-4 md:px-16 py-12">
        <div className="mb-10">
          <span className="text-secondary text-sm font-medium tracking-wider uppercase">
            تصفح
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-primary mt-1">
            كل الفئات
          </h1>
        </div>

        {categories.length === 0 ? (
          <p className="text-on-surface-variant">لا توجد فئات حاليًا</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {categories.map((cat, i) => (
              <Link
                key={cat.id}
                to="/products"
                className={`group flex flex-col gap-4 p-6 rounded-2xl shadow-[0px_4px_20px_rgba(0,35,102,0.05)] hover:shadow-[0px_8px_30px_rgba(0,35,102,0.08)] transition-all ${CATEGORY_COLOR_STYLES[i % CATEGORY_COLOR_STYLES.length]}`}
              >
                <span className="material-symbols-outlined text-4xl">
                  {getCategoryIcon(cat.name)}
                </span>
                <div>
                  <h2 className="font-bold text-lg text-primary mb-1">
                    {cat.name}
                  </h2>
                  {cat.description && (
                    <p className="text-sm text-on-surface-variant line-clamp-2">
                      {cat.description}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Categories