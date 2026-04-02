import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 60000, // 60s for AI generation
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — log requests in dev
api.interceptors.request.use((config) => {
  if (import.meta.env.DEV) {
    console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`)
  }
  return config
})

// Response interceptor — normalize errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Something went wrong'
    const errors = error.response?.data?.errors || []
    return Promise.reject({ message, errors })
  }
)

export const planTrip = (data) => api.post('/trips/plan', data)
export const getDestinations = () => api.get('/destinations')
export const healthCheck = () => api.get('/health')

export default api
