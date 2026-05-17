const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

class ApiClient {
  private token: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('access_token');
    }
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('access_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('access_token');
  }

  private getHeaders() {
    const headers: any = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    return headers;
  }

  async request(
    method: string,
    endpoint: string,
    body?: any,
  ) {
    const url = `${API_URL}${endpoint}`;
    const options: any = {
      method,
      headers: this.getHeaders(),
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || `API error: ${response.status}`);
    }

    return response.json();
  }

  get(endpoint: string) {
    return this.request('GET', endpoint);
  }

  post(endpoint: string, body?: any) {
    return this.request('POST', endpoint, body);
  }

  put(endpoint: string, body?: any) {
    return this.request('PUT', endpoint, body);
  }

  delete(endpoint: string) {
    return this.request('DELETE', endpoint);
  }
}

export const apiClient = new ApiClient();
