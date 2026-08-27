const raw = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
export const API_URL = raw.replace(/\/$/, '')
export const UPLOADS_URL = API_URL.replace(/\/api$/, '') + '/uploads'