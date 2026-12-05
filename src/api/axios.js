import axios from 'axios'

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
).replace(/\/+$/, '')

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 30000,
  headers: {
    Accept: 'application/json',
  },
})

const refreshClient = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    Accept: 'application/json',
  },
})

let refreshPromise = null

function clearAuthStorage() {
  localStorage.removeItem('access')
  localStorage.removeItem('refresh')
  window.dispatchEvent(new Event('karashop:logout'))
}

api.interceptors.request.use(
  (config) => {
    const access = localStorage.getItem('access')

    if (access) {
      config.headers.Authorization = `Bearer ${access}`
    }

    return config
  },
  (error) => Promise.reject(error),
)

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (!error.response || !originalRequest) {
      return Promise.reject(error)
    }

    if (
      error.response.status !== 401 ||
      originalRequest._retry ||
      originalRequest.url?.includes('/auth/login/') ||
      originalRequest.url?.includes('/auth/register/') ||
      originalRequest.url?.includes('/auth/refresh/')
    ) {
      return Promise.reject(error)
    }

    const refresh = localStorage.getItem('refresh')

    if (!refresh) {
      clearAuthStorage()
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      if (!refreshPromise) {
        refreshPromise = refreshClient
          .post('/auth/refresh/', { refresh })
          .then((response) => {
            const newAccess = response.data.access

            if (!newAccess) {
              throw new Error('Le serveur n’a pas retourné de token.')
            }

            localStorage.setItem('access', newAccess)

            if (response.data.refresh) {
              localStorage.setItem('refresh', response.data.refresh)
            }

            return newAccess
          })
          .finally(() => {
            refreshPromise = null
          })
      }

      const newAccess = await refreshPromise

      originalRequest.headers = originalRequest.headers || {}
      originalRequest.headers.Authorization = `Bearer ${newAccess}`

      return api(originalRequest)
    } catch (refreshError) {
      clearAuthStorage()
      return Promise.reject(refreshError)
    }
  },
)

export default api