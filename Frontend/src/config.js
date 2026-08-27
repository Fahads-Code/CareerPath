const raw = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '')
const apiUrl = raw.endsWith('/api') ? raw : raw + '/api'
export const API_URL = apiUrl
export const UPLOADS_URL = API_URL.replace(/\/api$/, '') + '/uploads'