import { useAuth } from '../../hooks/useAuth'

function Profile() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-2xl font-bold mb-4">الملف الشخصي</h1>
      <div className="bg-white p-6 rounded shadow-sm max-w-md">
        <p><strong>الاسم:</strong> {user?.full_name}</p>
        <p><strong>البريد:</strong> {user?.email}</p>
        <p><strong>الدور:</strong> {user?.role_id === 2 ? 'أدمن' : 'عميل'}</p>
        <button
          onClick={logout}
          className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          تسجيل خروج
        </button>
      </div>
    </div>
  )
}

export default Profile