import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { parametersSchema, type ParametersFormValues } from "../schemas/parametersSchema";

interface Documento {
  codigo: string;
  nombre: string;
}

interface ParametersModalProps {
  isOpen: boolean;
  title: string;
  onConfirm: (objType: string, docEntry: string) => void;
  onCancel: () => void;
}

export const ParametersModal = ({ isOpen, title, onConfirm, onCancel }: ParametersModalProps) => {
  const [documentos, setDocumentos] = useState<Documento[]>([]);
  const [loadingDocumentos, setLoadingDocumentos] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ParametersFormValues>({
    resolver: zodResolver(parametersSchema),
  });

  // Cargar documentos del JSON
  useEffect(() => {
    const loadDocumentos = async () => {
      try {
        setLoadingDocumentos(true);
        const response = await fetch('/documentos.json');
        const data = await response.json();
        setDocumentos(data.documentos || []);
      } catch (error) {
        console.error('Error cargando documentos:', error);
        setDocumentos([]);
      } finally {
        setLoadingDocumentos(false);
      }
    };

    if (isOpen) {
      loadDocumentos();
    }
  }, [isOpen]);

  const handleConfirm = (data: ParametersFormValues) => {
    // Validar que el objType existe en la lista de documentos
    const documentoExiste = documentos.some(doc => doc.codigo === data.objType);
    
    if (!documentoExiste) {
      console.error(`Código de documento "${data.objType}" no válido`);
      return;
    }
    
    onConfirm(data.objType, data.docEntry);
    reset();
  };

  const handleCancelClick = () => {
    reset();
    onCancel();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">{title}</h2>
        
        <form onSubmit={handleSubmit(handleConfirm)} className="space-y-4">
          <div>
            <label htmlFor="objType" className="block text-sm font-medium text-gray-700 mb-1">
              Tipo Objeto
            </label>
            <select
              id="objType"
              {...register("objType")}
              disabled={loadingDocumentos}
              className={`w-full px-3 py-2 border rounded-md shadow-sm outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed ${
                errors.objType ? "border-red-500" : "border-gray-300"
              }`}
            >
              <option value="">Seleccione tipo de documento...</option>
              {documentos.map((doc) => (
                <option key={doc.codigo} value={doc.codigo}>
                  {doc.codigo} - {doc.nombre}
                </option>
              ))}
            </select>
            {errors.objType && (
              <p className="text-red-500 text-sm mt-1">{errors.objType.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="docEntry" className="block text-sm font-medium text-gray-700 mb-1">
              Código Documento
            </label>
            <input
              id="docEntry"
              type="text"
              {...register("docEntry")}
              className={`w-full px-3 py-2 border rounded-md shadow-sm outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all ${
                errors.docEntry ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Ej: 12345"
            />
            {errors.docEntry && (
              <p className="text-red-500 text-sm mt-1">{errors.docEntry.message}</p>
            )}
          </div>

          <div className="flex gap-3 mt-6">
            <button
              type="submit"
              className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 transition-colors"
            >
              Confirmar
            </button>
            <button
              type="button"
              onClick={handleCancelClick}
              className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-600 focus:ring-offset-2 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
