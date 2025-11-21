// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const API_ENDPOINTS = {
  // Auth endpoints
  REGISTER: `${API_BASE_URL}/auth/register`,
  LOGIN: `${API_BASE_URL}/auth/login`,
  PROFILE: `${API_BASE_URL}/auth/profile`,
  
  // Book endpoints
  BOOKS: `${API_BASE_URL}/books`,
  BOOK_BY_ID: (id) => `${API_BASE_URL}/books/${id}`,
  BOOKS_BY_CATEGORY: (category) => `${API_BASE_URL}/books/category/${category}`,
  SEARCH_BOOKS: `${API_BASE_URL}/books/search`,
  
  // Cart endpoints
  CART: `${API_BASE_URL}/cart`,
  CART_ADD: `${API_BASE_URL}/cart/add`,
  CART_UPDATE: (cartId) => `${API_BASE_URL}/cart/update/${cartId}`,
  CART_REMOVE: (cartId) => `${API_BASE_URL}/cart/remove/${cartId}`,
  
  // Order endpoints
  ORDERS: `${API_BASE_URL}/orders`,
  CREATE_ORDER: `${API_BASE_URL}/orders/create`,
  MY_ORDERS: `${API_BASE_URL}/orders/myorders`,
};

