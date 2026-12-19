import axios from 'axios';

const normalizeOrigin = (value = '') => {
  let cleaned = value.trim().replace(/\/+$/, '');
  if (!cleaned) return '';
  if (!/^https?:\/\//i.test(cleaned) && !cleaned.startsWith('/')) {
    const isLocal = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(cleaned);
    cleaned = `${isLocal ? 'http' : 'https'}://${cleaned}`;
  }
  return cleaned.replace(/\/api$/, '');
};

export const API_ORIGIN = normalizeOrigin(import.meta.env.VITE_API_URL || '');
export const API_BASE_URL = API_ORIGIN ? `${API_ORIGIN}/api` : '/api';

export const buildApiUrl = (path = '') => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${cleanPath}`;
};

export const resolveAssetUrl = (assetPath) => {
  if (!assetPath) return '';
  if (
    /^https?:\/\//i.test(assetPath) ||
    assetPath.startsWith('blob:') ||
    assetPath.startsWith('data:')
  ) {
    return assetPath;
  }
  if (!API_ORIGIN) return assetPath;
  const cleanPath = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  return `${API_ORIGIN}${cleanPath}`;
};

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
