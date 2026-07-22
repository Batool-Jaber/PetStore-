import api from './api'

export const getBrands = async () => {
  const response = await api.get('/brands/')
  return response.data
}

export const createBrand = async (brandData) => {
  const response = await api.post('/brands/', brandData)
  return response.data
}

export const updateBrand = async (brandId, brandData) => {
  const response = await api.put(`/brands/${brandId}`, brandData)
  return response.data
}

export const deleteBrand = async (brandId) => {
  await api.delete(`/brands/${brandId}`)
}