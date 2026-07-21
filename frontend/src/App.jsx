import { AuthProvider } from './context/AuthContext'
import AppRoutes from './routes/AppRoutes'
import Header from './components/layout/Header'

function App() {
  return (
    <AuthProvider>
      <Header />
      <AppRoutes />
    </AuthProvider>
  )
}

export default App