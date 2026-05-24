import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Récupérer la liste des communes
export const getCommunes = async () => {
  const response = await api.get('/communes');
  return response.data.communes;
};

// Prédire le prix d'un bien
export const predictPrice = async (formData) => {
  const response = await api.post('/predict', formData);
  return response.data;
};

// Vérifier la santé de l'API
export const checkHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};