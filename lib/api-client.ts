// Centralized API client with fetch wrapper for backend communication

interface ApiClientOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: any;
  token?: string;
}

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';
  }

  // Centralized error handler
  private handleError(error: any, response?: Response) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Network error: Unable to connect to the server');
    }

    if (response) {
      if (response.status >= 500) {
        throw new Error('Server error: The server encountered an error. Please try again later.');
      } else if (response.status === 401) {
        throw new Error('Unauthorized: Please log in again.');
      } else if (response.status === 403) {
        throw new Error('Forbidden: You do not have permission to access this resource.');
      } else if (response.status === 404) {
        throw new Error('Resource not found: The requested resource does not exist.');
      }
    }

    throw error;
  }

  // Retry mechanism for failed API requests
  async requestWithRetry(endpoint: string, options: ApiClientOptions = {}, retries = 3) {
    let lastError;

    for (let i = 0; i <= retries; i++) {
      try {
        return await this.request(endpoint, options);
      } catch (error: any) {
        lastError = error;

        // Don't retry on certain error types (4xx errors, authentication errors, etc.)
        if (error.message.includes('Unauthorized') ||
            error.message.includes('Forbidden') ||
            (error.message.includes('HTTP error') && parseInt(error.message.match(/\d+/)?.[0] || '0') < 500)) {
          throw error;
        }

        // If this is the last attempt, throw the error
        if (i === retries) {
          throw lastError;
        }

        // Wait before retrying (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
      }
    }

    throw lastError;
  }

  async request(endpoint: string, options: ApiClientOptions = {}) {
    const {
      method = 'GET',
      headers = {},
      body,
      token,
    } = options;

    // Construct the full URL
    const url = `${this.baseUrl}${endpoint}`;

    // Prepare headers
    const requestHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...headers,
    };

    // Add authorization header if token is provided
    if (token) {
      requestHeaders['Authorization'] = `Bearer ${token}`;
    }

    // Prepare request options
    const requestOptions: RequestInit = {
      method,
      headers: requestHeaders,
    };

    // Add body if provided
    if (body) {
      if (typeof body === 'object') {
        requestOptions.body = JSON.stringify(body);
      } else {
        requestOptions.body = body;
      }
    }

    try {
      // Make the request
      const response = await fetch(url, requestOptions);

      // Get response text first to handle both JSON and non-JSON responses
      const responseText = await response.text();

      // Try to parse as JSON, fallback to text if it's not valid JSON
      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (e) {
        // If parsing fails, return the raw text
        responseData = responseText;
      }

      // If response is not ok, throw an error with the response data
      if (!response.ok) {
        const errorMessage = typeof responseData === 'object' && responseData.detail
          ? Array.isArray(responseData.detail)
            ? responseData.detail.map((err: any) => err.msg).join(', ')
            : responseData.detail
          : `HTTP error! status: ${response.status}`;

        throw new Error(errorMessage);
      }

      return {
        data: responseData,
        status: response.status,
        headers: response.headers,
      };
    } catch (error: any) {
      // Handle errors using centralized error handler
      this.handleError(error);
    }
  }

  // GET request helper
  async get(endpoint: string, token?: string) {
    return this.requestWithRetry(endpoint, { method: 'GET', token });
  }

  // POST request helper
  async post(endpoint: string, data: any, token?: string) {
    return this.requestWithRetry(endpoint, { method: 'POST', body: data, token });
  }

  // PUT request helper
  async put(endpoint: string, data: any, token?: string) {
    return this.requestWithRetry(endpoint, { method: 'PUT', body: data, token });
  }

  // PATCH request helper
  async patch(endpoint: string, data: any, token?: string) {
    return this.requestWithRetry(endpoint, { method: 'PATCH', body: data, token });
  }

  // DELETE request helper
  async delete(endpoint: string, token?: string) {
    return this.requestWithRetry(endpoint, { method: 'DELETE', token });
  }
}

// Create and export a singleton instance
export const apiClient = new ApiClient();

// Export the class for potential extension
export default ApiClient;