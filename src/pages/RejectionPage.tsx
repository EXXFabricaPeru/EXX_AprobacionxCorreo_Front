import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { RejectionForm } from "../components/RejectionForm";
import { decodeUrlParameter, loadDocumentos, type Documento } from "../utils/validators";

export const RejectionPage = () => {
  const [searchParams] = useSearchParams();
  const objType = searchParams.get("ObjType") || undefined;
  const docEntry = searchParams.get("DocEntry") || undefined;
  const correoParam = searchParams.get("Correo") || undefined;
  
  const hasShownToast = useRef(false);
  const [isValidEmail, setIsValidEmail] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [validCodigos, setValidCodigos] = useState<string[]>([]);
  
  // Decodificar el correo dinámico (puede venir con doble escape)
  const correo = decodeUrlParameter(correoParam);

  const handleAction = () => {
    // La notificación se muestra directamente desde RejectionForm
  };

  // Cargar documentos al mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const docs = await loadDocumentos();
        const codigos = docs.map((doc: Documento) => doc.codigo);
        setValidCodigos(codigos);
      } catch (error) {
        console.error('Error cargando documentos:', error);
      } finally {
        setIsLoadingData(false);
      }
    };

    loadData();
  }, []);

  // Validar que el correo no esté vacío
  useEffect(() => {
    if (!correo) {
      setIsValidEmail(false);
      if (!hasShownToast.current) {
        hasShownToast.current = true;
        toast.error("Error: El correo es requerido", {
          duration: 4000,
          position: "top-center",
          style: {
            background: "#7f1d1d",
            color: "#fff",
            borderRadius: "8px",
          },
        });
      }
    } else {
      setIsValidEmail(true);
      hasShownToast.current = false;
    }
  }, [correo]);

  // Mostrar spinner mientras carga
  if (isLoadingData) {
    return (
      <main className="min-h-screen w-full bg-gray-50 flex flex-col items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-gray-600 text-sm">Cargando...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full bg-gray-50 flex flex-col items-center p-4">
      {!isValidEmail ? (
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-red-600 text-lg font-semibold mb-4">
              Parámetro requerido faltante
            </p>
            <p className="text-gray-600">
              El correo es obligatorio para continuar con el rechazo.
            </p>
          </div>
        </div>
      ) : (
        <RejectionForm 
          objectType={objType || ''} 
          docEntry={docEntry || ''}
          correo={correo || ''}
          validCodigos={validCodigos}
          onSubmitText={handleAction} 
        />
      )}
    </main>
  );
};

