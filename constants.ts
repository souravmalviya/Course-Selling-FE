
// Use relative path /api/v1 so requests are handled by the Vite proxy 
// (defined in vite.config.ts) which forwards them to http://localhost:3000
// This resolves CORS issues during development.
export const API_BASE_URL = '/api/v1';

export const PLACEHOLDER_IMAGE = 'https://picsum.photos/400/225';
