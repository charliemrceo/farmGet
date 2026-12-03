import axios from 'axios'

const baseURL = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  'http://127.0.0.1:8001/api'
).replace(/\/+$/, '')

export const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  } else {
    delete config.headers.Authorization
  }
  return config
})

api.interceptors.response.use(
  (response) => response.data,
  (err) => {
    const data = err.response?.data
    const error = new Error(
      err.code === 'ECONNABORTED'
        ? 'The server took too long to answer. Try again.'
        : !err.response
          ? 'Could not reach the server. Check your connection.'
          : data?.message ??
            Object.values(data?.errors ?? {}).flat()[0] ??
            'Something went wrong. Try again.',
    )
    error.status = err.response?.status
    error.fields = data?.errors ?? data

    if (
      error.status === 401 &&
      !['/login', '/register'].includes(err.config?.url)
    ) {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('user')
      window.dispatchEvent(new Event('auth:expired'))
    }

    return Promise.reject(error)
  },
)

export const request = (path, { method = 'GET', body, signal, headers } = {}) =>
  api.request({ url: path, method, data: body, signal, headers })
export const get = (path, options) => request(path, options)
export const post = (path, body, options) =>
  request(path, { ...options, method: 'POST', body })
export const put = (path, body, options) =>
  request(path, { ...options, method: 'PUT', body })
export const patch = (path, body, options) =>
  request(path, { ...options, method: 'PATCH', body })
export const del = (path, options) => request(path, { ...options, method: 'DELETE' })
