import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { RejectionPage } from "./pages/RejectionPage";
import { ApprovePage } from "./pages/ApprovePage";
import { HomePage } from "./pages/HomePage";

const App = () => {
  return (
    <BrowserRouter>
      {/* react-hot-toast provider */}
      <Toaster />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/Rechazar" element={<RejectionPage />} />
        <Route path="/Aprobar" element={<ApprovePage />} />
        <Route path="*" element={<h2 className="text-center mt-10 text-xl font-semibold">Página no encontrada. Regresa al inicio.</h2>} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
