import { ApiClient } from "@/utils/apiClient";

interface ApprovalResponse {
  status: number;
  message: string;
}

export class ApproveService {
  /**
   * Envía los datos de aprobación
   * @param objectType Tipo de objeto (État)
   * @param docEntry Entrada del documento (Tipo)
   * @param correo Correo encriptado
   * @returns { status, message } - status es el código HTTP, message es la respuesta
   */
  public static async submitApproval(
    objectType: string,
    docEntry: string,
    correo: string
  ): Promise<ApprovalResponse> {
    try {
      const payload = {
        Estado: "Aprobar",
        Tipo: objectType,
        DocEntry: docEntry,
        Comentario: "",
      };

      const config = await fetch('/config.json').then(res => res.json());
      const baseUrl = config.urlAprobar;
      const url = `${baseUrl}?Correo=${encodeURIComponent(correo)}`;
      const response = await ApiClient.post<any>(url, payload);

      console.log('=== RESPUESTA DEL WEB SERVICE (APROBACIÓN) ===');
      console.log('Estado (HTTP Status):', response.status);
      console.log('Contenido (Content):', response.message);
      console.log('========================================');

      return {
        status: response.status,
        message: response.message,
      };
    } catch (error) {
      console.error('Error al enviar aprobación:', error);
      return {
        status: 0,
        message: 'No se tiene comunicación con el servidor remoto',
      };
    }
  }
}
