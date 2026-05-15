import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ParametersModal } from "../components/ParametersModal";

export const HomePage = () => {
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState<"rechazar" | "aprobar" | null>(null);
  
  // Correo predeterminado
  const CORREO_DEFECTO = "PE1i%2FJP%2BuuI4LRetgWmcDWblV8Pz8LFDQhRh%2FOUhwLI%3D";

  const handleOpenRechazarModal = () => {
    setModalOpen("rechazar");
  };

  const handleOpenAprobarModal = () => {
    setModalOpen("aprobar");
  };

  const handleConfirmRechazar = (objType: string, docEntry: string) => {
    setModalOpen(null);
    // Usar query parameters con el correo predeterminado
    const params = new URLSearchParams({
      ObjType: objType,
      DocEntry: docEntry,
      Correo: CORREO_DEFECTO,
    });
    navigate(`/Rechazar?${params.toString()}`);
  };

  const handleConfirmAprobar = (objType: string, docEntry: string) => {
    setModalOpen(null);
    // Usar query parameters con el correo predeterminado
    const params = new URLSearchParams({
      ObjType: objType,
      DocEntry: docEntry,
      Correo: CORREO_DEFECTO,
    });
    navigate(`/Aprobar?${params.toString()}`);
  };

  const handleCloseModal = () => {
    setModalOpen(null);
  };

  return (
    <main className="min-h-screen w-full bg-gray-50 flex flex-col items-center justify-center p-8 text-center space-y-6">
      <h2 className="text-3xl font-bold tracking-tight text-gray-900">
        Bienvenido al sistema
      </h2>
      <p className="text-lg text-gray-600 max-w-lg">
        Haz clic en los botones para acceder a las vistas de rechazo o aprobación.
      </p>
      <div className="flex gap-4 mt-4">
        <button 
          onClick={handleOpenAprobarModal}
          className="inline-flex items-center justify-center px-8 py-3 text-base font-medium transition-colors bg-green-600 border border-transparent rounded-md shadow-sm text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2"
        >
          Ir a Aprobar
        </button>
        <button 
          onClick={handleOpenRechazarModal}
          className="inline-flex items-center justify-center px-8 py-3 text-base font-medium transition-colors bg-blue-600 border border-transparent rounded-md shadow-sm text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
        >
          Ir a Rechazar
        </button>
      </div>

      <ParametersModal
        isOpen={modalOpen === "rechazar"}
        title="Parámetros para Rechazo"
        onConfirm={handleConfirmRechazar}
        onCancel={handleCloseModal}
      />

      <ParametersModal
        isOpen={modalOpen === "aprobar"}
        title="Parámetros para Aprobación"
        onConfirm={handleConfirmAprobar}
        onCancel={handleCloseModal}
      />
    </main>
  );
};
