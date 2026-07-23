import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'

const navLinkClass = ({ isActive }) =>
  `font-medium transition-colors ${
    isActive
      ? 'text-primary border-b-2 border-primary pb-1'
      : 'text-on-surface-variant hover:text-primary'
  }`

function Header() {
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const { itemCount } = useCart()


  return (
    <header className="sticky top-0 w-full z-50 bg-surface/80 backdrop-blur-md shadow-[0px_4px_20px_rgba(0,35,102,0.05)]">
      <div className="flex justify-between items-center w-full px-4 md:px-16 py-4 max-w-6xl mx-auto">
        <Link to="/" className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-3xl">
            pets
          </span>
          <span className="text-xl font-bold text-primary">
            Royal Pet Store
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex gap-8 items-center">
          <NavLink to="/" end className={navLinkClass}>
            الرئيسية
          </NavLink>
          
          <NavLink to="/products" className={navLinkClass}>
            المنتجات
          </NavLink>
        </nav>
       
        <div className="flex items-center gap-4">
           <Link to="/cart" className="relative hover:opacity-80 transition-opacity">
          <span className="material-symbols-outlined text-primary text-2xl">
            shopping_cart
          </span>
          {itemCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-secondary text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full">
              {itemCount}
            </span>
          )}
        </Link>
          {user ? (
            <>
            <Link to="/profile" 
                className="inline-flex items-center hover:opacity-80 transition-opacity" 
                title={user.name}>
                <span className="material-symbols-outlined text-primary text-2xl">
                  person
                </span>
              </Link>
              <button
                onClick={logout}
                className="hidden md:inline text-sm text-on-surface-variant hover:text-error transition-colors"
              >
                تسجيل خروج
              </button>
            </>
          ) : (
            <Link to="/login" className="hover:opacity-80 transition-opacity">
              <span className="material-symbols-outlined text-primary text-2xl">
                person
              </span>
            </Link>
          )}

          {/* Mobile menu toggle */}
          <button
            className="md:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="فتح القائمة"
          >
            <span className="material-symbols-outlined text-primary">
              {menuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {menuOpen && (
        <nav className="md:hidden flex flex-col gap-4 px-4 pb-4 bg-surface">
          <NavLink to="/" end onClick={() => setMenuOpen(false)} className={navLinkClass}>
            الرئيسية
          </NavLink>
          <NavLink to="/products" onClick={() => setMenuOpen(false)} className={navLinkClass}>
            المنتجات
          </NavLink>
          {user && (
            <button onClick={logout} className="text-right text-sm text-error">
              تسجيل خروج
            </button>
          )}
        </nav>
      )}
    </header>
  )
}

export default Header