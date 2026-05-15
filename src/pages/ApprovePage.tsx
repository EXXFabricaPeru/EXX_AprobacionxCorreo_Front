import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ApproveForm } from "../components/ApproveForm";
import { ApproveService } from "../services/ApproveService";
import { validateParameters, loadDocumentos, decodeUrlParameter, type Documento } from "../utils/validators";

export const ApprovePage = () => {
  const [searchParams] = useSearchParams();
  const objType = searchParams.get("ObjType") || undefined;
  const docEntry = searchParams.get("DocEntry") || undefined;
  const correoParam = searchParams.get("Correo") || undefined;
  
  const hasShownToast = useRef(false);
  const hasShownApprovalToast = useRef(false);
  const [validCodigos, setValidCodigos] = useState<string[]>([]);
  const [isValidEmail, setIsValidEmail] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  
  // Decodificar el correo dinámico (puede venir con doble escape)
  const correo = decodeUrlParameter(correoParam);

  // Cargar documentos al mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const docs = await loadDocumentos();
        const codigos = docs.map((doc: Documento) => doc.codigo);
        setValidCodigos(codigos);
      } catch (error) {
        console.error('Error cargando códigos válidos:', error);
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

  useEffect(() => {
    if (objType && docEntry && !hasShownApprovalToast.current && validCodigos.length > 0 && isValidEmail) {
      // Validar parámetros contra la lista de códigos válidos antes de enviar
      const validation = validateParameters(objType, docEntry, validCodigos);
      
      if (validation.valid) {
        hasShownApprovalToast.current = true;
        
        const sendApproval = async () => {
          const result = await ApproveService.submitApproval(objType, docEntry, correo || '');
          
          if (result.status === 200) {
            toast.success("¡Aprobación enviada correctamente!", {
              duration: 3000,
              position: "top-center",
              style: {
                background: "#0f172a",
                color: "#fff",
                borderRadius: "8px",
              },
            });
          } else {
            toast.error(result.message || "Error al enviar aprobación", {
              duration: 3000,
              position: "top-center",
              style: {
                background: "#7f1d1d",
                color: "#fff",
                borderRadius: "8px",
              },
            });
          }
        };
        
        sendApproval();
      }
    }
  }, [objType, docEntry, validCodigos, isValidEmail]);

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
              El correo es obligatorio para continuar con la aprobación.
            </p>
          </div>
        </div>
      ) : (
        <ApproveForm 
          objectType={objType || ''} 
          docEntry={docEntry || ''}
          correo={correo || ''}
          validCodigos={validCodigos}
        />
      )}
    </main>
  );
};
