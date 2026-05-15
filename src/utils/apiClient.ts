/**
 * Cliente HTTP centralizado para orquestar llamadas API
 */

export interface ApiResponse<T = unknown> {
  success: boolean;
  status: number;
  data?: T;
  message: string;
}

export class ApiClient {
  /**
   * Realiza una llamada HTTP
   * @param url Ruta de la API (relativa)
   * @param options Opciones de fetch
   * @returns Promesa con ApiResponse
   */
  static async request<T = unknown>(
    url: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const method = options.method || 'GET';
      // Extraer solo el path y query string, sin el protocolo y dominio
      let displayUrl = url;
      try {
        const urlObj = new URL(url, window.location.origin);
        displayUrl = urlObj.pathname + urlObj.search;
      } catch {
        // Si no es una URL completa, usar como está
      }
      console.log(`[API] ${method} ${displayUrl}`);

      const response = await fetch(url, options);
      const status = response.status;

      // Intentar parsear la respuesta
      let data: T | undefined;
      let message: string;

      try {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          data = await response.json();
          message = (data as any)?.message || response.statusText;
        } else {
          message = await response.text();
        }
      } catch {
        message = response.statusText;
      }

      return {
        success: response.ok,
        status,
        data,
        message,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error desconocido';
      console.error(`[API] Error: ${message}`);
      return {
        success: false,
        status: 0,
        message,
      };
    }
  }

  /**
   * GET - Obtener datos
   */
  static async get<T = unknown>(url: string, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      ...options,
      method: 'GET',
    });
  }

  /**
   * POST - Crear/enviar datos
   */
  static async post<T = unknown>(
    url: string,
    body: unknown,
    options?: RequestInit
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      ...options,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      body: JSON.stringify(body),
    });
  }

  /**
   * PUT - Actualizar datos
   */
  static async put<T = unknown>(
    url: string,
    body: unknown,
    options?: RequestInit
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      ...options,
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      body: JSON.stringify(body),
    });
  }

  /**
   * DELETE - Eliminar datos
   */
  static async delete<T = unknown>(url: string, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      ...options,
      method: 'DELETE',
    });
  }
}

