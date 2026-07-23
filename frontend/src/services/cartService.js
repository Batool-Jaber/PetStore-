import api from './api'

export const getCart = async () => {
  const response = await api.get('/cart/')
  return response.data
}

export const addCartItem = async (productId, quantity = 1) => {
  const response = await api.post('/cart/items', {
    product_id: productId,
    quantity,
  })
  return response.data
}

export const updateCartItem = async (cartItemId, quantity) => {
  const response = await api.put(`/cart/items/${cartItemId}?quantity=${quantity}`)
  return response.data
}

export const removeCartItem = async (cartItemId) => {
  const response = await api.delete(`/cart/items/${cartItemId}`)
  return response.data
}