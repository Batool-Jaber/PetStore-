import { useAuth } from '../hooks/useAuth'
import ProtectedRoute from './ProtectedRoute'

function AdminRoute({ children }) {
  const { user } = useAuth()

  return (
    <ProtectedRoute>
      {user?.role_id === 2 ? (
        children
      ) : (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="bg-white p-8 rounded shadow-sm text-center">
            <h1 className="text-xl font-bold text-red-600 mb-2">
              غير مصرح لك بالوصول
            </h1>
            <p className="text-gray-600">هذه الصفحة متاحة للأدمن فقط</p>
          </div>
        </div>
      )}
    </ProtectedRoute>
  )
}

export default AdminRoute