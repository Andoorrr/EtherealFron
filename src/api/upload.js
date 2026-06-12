// src/api/upload.js
import api from './axios';

export const subirImagenAPI = async (file) => {
  const formData = new FormData();
  formData.append('imagen', file);
  const { data } = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.url; // URL de Cloudinary
};