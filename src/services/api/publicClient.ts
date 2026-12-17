import axios from 'axios';
import { apiBaseUrl, apiConfig } from './config';
import { attachDebugLogger } from './debug';
import { transport } from './transport';

const publicApi = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: false,
  timeout: apiConfig.timeout,
  ...transport,
});

attachDebugLogger(publicApi);

export default publicApi;
