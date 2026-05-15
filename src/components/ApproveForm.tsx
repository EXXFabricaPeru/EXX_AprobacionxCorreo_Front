import { useState, useEffect } from "react";
import { validateParameters, loadDocumentos, type Documento } from "../utils/validators";
import logoexxis from "../images/logoexxis.jpg";

interface ApproveFormProps {
  objectType: string;
  docEntry: string;
  correo: string;
  validCodigos: string[];
}

export const ApproveForm = ({ objectType, docEntry, validCodigos }: ApproveFormProps) => {
  const [documentoNombre, setDocumentoNombre] = useState<string>("");

  // Validar los parámetros recibidos contra la lista de códigos válidos
  const validation = validateParameters(objectType, docEntry, validCodigos);
  const hasParameterErrors = !validation.valid;

  // Cargar documentos del JSON
  useEffect(() => {
    const initDocumentos = async () => {
      try {
        const docs = await loadDocumentos();
        
        // Buscar el documento que coincida con objectType
        const documento = docs.find((doc: Documento) => doc.codigo === objectType);
        if (documento) {
          setDocumentoNombre(`${documento.codigo} - ${documento.nombre}`);
        } else {
          setDocumentoNombre(objectType);
        }
      } catch (error) {
        console.error('Error cargando documentos:', error);
        setDocumentoNombre(objectType);
      }
    };

    initDocumentos();
  }, [objectType]);

  if (hasParameterErrors) {
    return (
      <div className="w-full max-w-2xl mx-auto p-6 md:p-8 bg-white border border-gray-200 rounded-xl shadow-sm mt-12 md:mt-24 relative">
        <div className="flex flex-col gap-4 items-center text-center">
          <h3 className="text-lg font-semibold text-red-600">Parámetros Inválidos</h3>
          <div className="space-y-2">
            {validation.errors.objType && (
              <p className="text-sm text-red-500">{validation.errors.objType}</p>
            )}
            {validation.errors.docEntry && (
              <p className="text-sm text-red-500">{validation.errors.docEntry}</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-6 md:p-8 bg-white border border-gray-200 rounded-xl shadow-sm mt-12 md:mt-24 relative">
      <div className="flex flex-col gap-6">
        <div className="flex flex-row items-center gap-4">
          <label 
            htmlFor="objectType" 
            className="text-sm font-semibold text-gray-900 w-40 flex-shrink-0"
          >
            Tipo Objeto
          </label>
          <select
            id="objectType"
            value={objectType}
            disabled
            className="flex-1 p-3 text-sm text-gray-900 bg-gray-100 border border-gray-300 rounded-md shadow-sm outline-none cursor-not-allowed disabled:opacity-100"
          >
            <option value={objectType}>{documentoNombre}</option>
          </select>
        </div>

        <div className="flex flex-row items-center gap-4">
          <label 
            htmlFor="docEntry" 
            className="text-sm font-semibold text-gray-900 w-40 flex-shrink-0"
          >
            Codigo Documento
          </label>
          <input
            id="docEntry"
            type="text"
            value={docEntry}
            readOnly
            className="flex-1 p-3 text-sm text-gray-900 bg-gray-100 border border-gray-300 rounded-md shadow-sm outline-none transition-all"
          />
        </div>

        <div className="flex justify-start items-center pt-2">
          <img 
            src={logoexxis} 
            alt="Exxis Logo" 
            className="h-16 w-auto object-contain"
          />
        </div>
      </div>
    </div>
  );
};
