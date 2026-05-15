import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { rejectionSchema, type RejectionFormValues } from "../schemas/rejectionSchema";
import { RejectionService } from "../services/RejectionService";
import { validateParameters, loadDocumentos, type Documento } from "../utils/validators";
import logoexxis from "../images/logoexxis.jpg";

interface RejectionFormProps {
  objectType: string;
  docEntry: string;
  correo: string;
  validCodigos: string[];
  onSubmitText: (text: string) => void;
}

export const RejectionForm = ({ objectType, docEntry, correo, validCodigos, onSubmitText }: RejectionFormProps) => {
  const [documentoNombre, setDocumentoNombre] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RejectionFormValues>({
    resolver: zodResolver(rejectionSchema),
  });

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

  // Validar los parámetros recibidos contra la lista de códigos válidos
  const validation = validateParameters(objectType, docEntry, validCodigos);
  const hasParameterErrors = !validation.valid;

  const onSubmit = async (data: RejectionFormValues) => {
    // Prevenir múltiples envíos simultáneos
    if (isSubmitting) return;
    
    try {
      setIsSubmitting(true);
      const result = await RejectionService.submitRejection(objectType, docEntry, correo, data.rejectDescription);
      
      if (result.status === 200) {
        toast.success("¡Motivo de Rechazo Enviado correctamente!", {
          duration: 3000,
          position: "top-center",
          style: {
            background: "#0f172a",
            color: "#fff",
            borderRadius: "8px",
          },
        });
        onSubmitText(data.rejectDescription);
        reset(); // Limpiar el formulario solo en caso de éxito
      } else {
        toast.error(result.message || "Error al enviar el rechazo", {
          duration: 3000,
          position: "top-center",
          style: {
            background: "#7f1d1d",
            color: "#fff",
            borderRadius: "8px",
          },
        });
        // No limpiar el formulario en caso de error
      }
    } finally {
      setIsSubmitting(false);
    }
  };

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
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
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

        <div className="flex flex-col gap-2">
          <label 
            htmlFor="rejectDescription" 
            className="text-sm font-semibold text-gray-900"
          >
            Motivo Rechazo
          </label>
          <textarea
            id="rejectDescription"
            {...register("rejectDescription")}
            className={`w-full min-h-[120px] p-3 text-sm text-gray-900 bg-white border rounded-md shadow-sm outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
              errors.rejectDescription ? "border-red-500 focus:ring-red-500" : "border-gray-300"
            }`}
            rows={5}
            placeholder="Describe el motivo del rechazo aquí..."
          />
          {errors.rejectDescription && (
            <span className="text-sm font-medium text-red-500">
              {errors.rejectDescription.message}
            </span>
          )}
        </div>
        
        <div className="flex justify-between items-center pt-2">
          <img 
            src={logoexxis} 
            alt="Exxis Logo" 
            className="h-16 w-auto object-contain"
          />
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium text-white transition-colors bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Enviando...' : 'Enviar'}
          </button>
        </div>
      </form>
    </div>
  );
};

