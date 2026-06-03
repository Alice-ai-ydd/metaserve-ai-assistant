import axios from 'axios';

const BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

export const searchDatasets = async (query) => {
  const response = await api.get('/api/ai/search', { params: { query } });
  return response.data;
};

export const getDatasetDetail = async (datasetId) => {
  const response = await api.get(`/api/ai/dataset/${datasetId}`);
  return response.data;
};

export const summarizeDataset = async (datasetId) => {
  const response = await api.post('/api/ai/summarize', { dataset_id: datasetId });
  return response.data;
};

export const openCellxgene = async (fileId) => {
  const response = await api.post('/api/ai/open-cellxgene', { file_id: fileId });
  return response.data;
};