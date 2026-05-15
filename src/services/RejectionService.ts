import { ApiClient } from "@/utils/apiClient";

interface RejectionResponse {
  status: number;
  message: string;
}

export class RejectionService {
  /**
   * Envía los datos de rechazo
   * @param objectType Tipo de objeto (Estado)
   * @param docEntry Entrada del documento (Tipo)
   * @param correo Correo encriptado
   * @param rejectDescription Descripción del rechazo
   * @returns { status, message } - status es el código HTTP, message es la respuesta
   */
  public static async submitRejection(
    objectType: string,
    docEntry: string,
    correo: string,
    rejectDescription: string
  ): Promise<RejectionResponse> {
    try {
      const payload = {
        Estado: "Rechazar",
        Tipo: objectType,
        DocEntry: docEntry,
        Comentario: rejectDescription,
      };

      const config = await fetch('/config.json').then(res => res.json());
      const baseUrl = config.urlRechazar;
      const url = `${baseUrl}?Correo=${encodeURIComponent(correo)}`;
      const response = await ApiClient.post<any>(url, payload);

      console.log('=== RESPUESTA DEL WEB SERVICE (RECHAZO) ===');
      console.log('Estado (HTTP Status):', response.status);
      console.log('Contenido (Content):', response.message);
      console.log('========================================');

      return {
        status: response.status,
        message: response.message,
      };
    } catch (error) {
      console.error('Error al enviar rechazo:', error);
      return {
        status: 0,
        message: 'No se tiene comunicación con el servidor remoto',
      };
    }
  }
}
