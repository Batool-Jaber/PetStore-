import { useAuth } from '../../hooks/useAuth'
import Avatar from '../../components/common/Avatar'

function Profile() {
  const { user, logout } = useAuth()
  const isAdmin = user?.role_id === 2

  return (
    <div className="min-h-screen bg-surface font-sans" dir="rtl">
      <div className="max-w-6xl mx-auto px-4 md:px-16 py-10 flex flex-col md:flex-row gap-6">
        {/* Sidebar - desktop only */}
        <aside className="hidden md:flex flex-col w-64 gap-2 h-fit sticky top-24 bg-surface-container rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-4 mb-4 px-2">
            <Avatar name={user?.full_name} size="sm" />
            <div>
              <p className="text-sm font-bold text-primary">
                {user?.full_name}
              </p>
              <p className="text-xs text-on-surface-variant">
                {isAdmin ? 'أدمن' : 'عميل ملكي'}
              </p>
            </div>
          </div>

          
           <a className="flex items-center gap-3 bg-primary-container/10 text-primary rounded-lg px-4 py-3"
            href="#"
          >
            <span className="material-symbols-outlined">person</span>
            <span className="text-sm font-medium">الملف الشخصي</span>
          </a>

          <div className="flex items-center gap-3 text-outline px-4 py-3 rounded-lg cursor-not-allowed">
            <span className="material-symbols-outlined">shopping_bag</span>
            <span className="text-sm font-medium">طلباتي</span>
            <span className="text-[10px] mr-auto bg-outline-variant/40 px-2 py-0.5 rounded-full">
              قريبًا
            </span>
          </div>

          <div className="mt-4 pt-4 border-t border-outline-variant">
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 text-error px-4 py-3 rounded-lg hover:bg-error/10 transition-colors"
            >
              <span className="material-symbols-outlined">logout</span>
              <span className="text-sm font-medium">تسجيل الخروج</span>
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1">
          <div className="bg-surface-container-lowest p-6 md:p-8 rounded-3xl flex flex-col md:flex-row gap-6 items-center shadow-sm">
            <Avatar name={user?.full_name} size="lg" />
            <div className="flex-1 text-center md:text-right w-full">
              <h2 className="text-2xl font-bold text-primary mb-2">
                أهلاً بك، {user?.full_name}!
              </h2>
              <p className="text-on-surface-variant mb-4">{user?.email}</p>
              <span
                className={`inline-block px-4 py-1 rounded-full text-xs font-semibold ${
                  isAdmin
                    ? 'bg-secondary/10 text-secondary'
                    : 'bg-primary-container/10 text-primary-container'
                }`}
              >
                {isAdmin ? 'حساب أدمن' : 'عميل'}
              </span>
            </div>
          </div>

          {/* Mobile logout */}
          <button
            onClick={logout}
            className="md:hidden w-full mt-6 flex items-center justify-center gap-2 text-error border border-error/30 py-3 rounded-lg hover:bg-error/10 transition-colors"
          >
            <span className="material-symbols-outlined">logout</span>
            <span className="text-sm font-medium">تسجيل الخروج</span>
          </button>
        </main>
      </div>
    </div>
  )
}

export default Profile