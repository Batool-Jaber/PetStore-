import { createContext, useState, useEffect, useCallback } from 'react'
import {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
} from '../services/cartService'
import { useAuth } from '../hooks/useAuth'

export const CartContext = createContext(null)

export const CartProvider = ({ children }) => {
  const { user } = useAuth()
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(false)

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart(null)
      return
    }
    setLoading(true)
    try {
      const data = await getCart()
      setCart(data)
    } catch (error) {
      setCart(null)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    refreshCart()
  }, [refreshCart])

  const itemCount =
    cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0

  const addItem = async (productId, quantity = 1) => {
    const data = await addCartItem(productId, quantity)
    setCart(data)
  }

  const updateItem = async (cartItemId, quantity) => {
    const data = await updateCartItem(cartItemId, quantity)
    setCart(data)
  }

  const removeItem = async (cartItemId) => {
    const data = await removeCartItem(cartItemId)
    setCart(data)
  }

  return (
   <CartContext.Provider
  value={{ cart, loading, itemCount, addItem, updateItem, removeItem, refreshCart }}
>
      {children}
    </CartContext.Provider>
  )
}