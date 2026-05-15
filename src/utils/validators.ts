/**
 * Validadores reutilizables para parámetros
 */

export interface Documento {
  codigo: string;
  nombre: string;
}

/**
 * Decodifica un parámetro de URL que puede tener doble escape
 * Maneja casos donde el parámetro viene codificado múltiples veces
 * @param encoded El parámetro codificado de la URL
 * @returns El parámetro decodificado
 */
export const decodeUrlParameter = (encoded: string | undefined): string => {
  if (!encoded) return '';
  
  try {
    let decoded = encoded;
    let previousDecoded = '';
    
    // Decodificar repetidamente si es necesario (para manejar doble escape)
    // Máximo 3 iteraciones para evitar bucle infinito
    for (let i = 0; i < 3 && decoded !== previousDecoded; i++) {
      previousDecoded = decoded;
      try {
        decoded = decodeURIComponent(decoded);
      } catch (e) {
        // Si falla la decodificación, devolver lo que tenemos hasta ahora
        break;
      }
    }
    
    return decoded;
  } catch (error) {
    console.error('Error decodificando parámetro:', error);
    return encoded || '';
  }
};

/**
 * Carga la lista de documentos desde documentos.json
 */
export const loadDocumentos = async (): Promise<Documento[]> => {
  try {
    const response = await fetch('/documentos.json');
    const data = await response.json();
    return data.documentos || [];
  } catch (error) {
    console.error('Error cargando documentos:', error);
    return [];
  }
};

export const validateObjType = (value: string, validCodigos?: string[]): { valid: boolean; error?: string } => {
  if (!value || value.trim() === "") {
    return { valid: false, error: "Tipo Objeto es requerido" };
  }
  if (!/^[a-zA-Z0-9]+$/.test(value)) {
    return { valid: false, error: "Tipo Objeto debe ser alfanumérico (solo letras y números)" };
  }
  
  // Validar contra lista de códigos válidos si se proporciona
  if (validCodigos && !validCodigos.includes(value)) {
    return { valid: false, error: `Tipo Objeto "${value}" no es válido. Debe ser uno de los documentos disponibles.` };
  }
  
  return { valid: true };
};

export const validateDocEntry = (value: string): { valid: boolean; error?: string } => {
  if (!value || value.trim() === "") {
    return { valid: false, error: "Código Documento es requerido" };
  }
  // Validar que solo contenga dígitos (sin espacios ni caracteres especiales)
  if (!/^\d+$/.test(value.trim())) {
    return { valid: false, error: "Código Documento debe ser un número entero (solo dígitos, sin espacios)" };
  }
  const num = parseInt(value.trim(), 10);
  if (num <= 0) {
    return { valid: false, error: "Código Documento debe ser mayor a cero" };
  }
  return { valid: true };
};

export const validateParameters = (
  objType: string,
  docEntry: string,
  validCodigos?: string[]
): { valid: boolean; errors: { objType?: string; docEntry?: string } } => {
  const errors: { objType?: string; docEntry?: string } = {};

  const objTypeValidation = validateObjType(objType, validCodigos);
  if (!objTypeValidation.valid) {
    errors.objType = objTypeValidation.error;
  }

  const docEntryValidation = validateDocEntry(docEntry);
  if (!docEntryValidation.valid) {
    errors.docEntry = docEntryValidation.error;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};
