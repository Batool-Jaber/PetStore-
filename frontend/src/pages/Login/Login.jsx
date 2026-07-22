import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
    

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const loggedInUser = await login({ email, password })
      navigate(loggedInUser?.role_id === 2 ? '/admin' : '/')
    } catch (err) {
      const message = err.response?.data?.detail || 'حدث خطأ، حاول مرة أخرى'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-0 bg-background" dir="rtl">
      <main className="w-full max-w-6xl min-h-[600px] md:min-h-[85vh] flex flex-col md:flex-row overflow-hidden md:shadow-2xl md:rounded-[2rem] bg-surface-container-lowest">
        {/* Right column - Brand imagery */}
        <div className="hidden md:flex relative md:w-1/2 items-center justify-center bg-primary overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img
              className="w-full h-full object-cover opacity-60"
              alt="حيوانات أليفة"
              src="https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=1000&q=80"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent" />
          <div className="relative z-10 text-center px-12 space-y-6">
            <h1 className="text-4xl text-white font-bold leading-tight">
              مرحباً بك في رويال بيت ستور
            </h1>
            <p className="text-primary-fixed-dim max-w-md mx-auto">
              نحن نهتم بأليفك كما لو كان من العائلة المالكة. انضم إلينا اليوم
              للحصول على أفضل رعاية ومنتجات فاخرة.
            </p>
            <div className="flex gap-4 justify-center">
              <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/20">
                <span className="material-symbols-outlined text-white text-3xl mb-2 block">
                  stars
                </span>
                <p className="text-white text-sm">جودة متميزة</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/20">
                <span className="material-symbols-outlined text-white text-3xl mb-2 block">
                  support_agent
                </span>
                <p className="text-white text-sm">دعم دائم</p>
              </div>
            </div>
          </div>
        </div>

        {/* Left column - Form */}
        <div className="w-full md:w-1/2 flex flex-col items-center justify-center p-6 md:p-16 bg-surface-container-lowest">
          <div className="md:hidden mb-8 text-center">
            <span className="text-2xl font-bold text-primary">
              Royal Pet Store
            </span>
          </div>

          <div className="w-full max-w-md">
            <div className="mb-10">
              <h2 className="text-2xl font-bold text-primary mb-2">
                تسجيل الدخول
              </h2>
              <p className="text-on-surface-variant">
                أهلاً بعودتك! يرجى إدخال بياناتك للمتابعة.
              </p>
            </div>

            {error && (
              <div className="bg-error/10 text-error p-3 rounded-lg mb-6 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-on-surface block px-1">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="example@royal.com"
                  className="w-full h-14 px-4 rounded-lg border border-outline-variant bg-surface focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-on-surface block px-1">
                  كلمة المرور
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full h-14 px-4 rounded-lg border border-outline-variant bg-surface focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 bg-primary text-white font-semibold rounded-lg shadow-sm hover:opacity-90 active:scale-[0.98] disabled:opacity-60 transition-all"
              >
                {loading ? 'جاري الدخول...' : 'دخول'}
              </button>
            </form>

            <p className="mt-10 text-center text-on-surface-variant">
              ليس لديك حساب؟{' '}
              <Link to="/register" className="text-primary font-bold hover:underline">
                سجل الآن
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Login