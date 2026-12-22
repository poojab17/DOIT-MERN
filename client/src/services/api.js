import axios from 'axios';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
).replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function normalizeApiError(error) {
  if (error?.code === 'ECONNABORTED') {
    return {
      message: 'This is taking a little longer than expected. Please try again in a moment.',
      hint: null,
      isNetworkError: true,
    };
  }

  if (error?.response) {
    return {
      message: 'Something went wrong while updating your list. Please try again.',
      hint: null,
      status: error.response.status,
      isNetworkError: false,
    };
  }

  if (error?.request) {
    return {
      message: "We couldn't connect to your task list right now. Please try again soon.",
      hint: null,
      isNetworkError: true,
    };
  }

  return {
    message: 'Something unexpected happened. Please give it another try.',
    hint: null,
    isNetworkError: false,
  };
}

export default api;
