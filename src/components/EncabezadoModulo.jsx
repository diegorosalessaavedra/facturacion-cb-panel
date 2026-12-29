import { FaWpforms } from "react-icons/fa";

// Título de la pantalla con el botón de acción (opcional) a la derecha
const EncabezadoModulo = ({ titulo, children }) => (
  <div className="w-full px-4 flex flex-wrap items-center justify-between gap-3">
    <div className="flex items-center gap-3 text-slate-800">
      <div className="p-2.5 bg-amber-50 rounded-lg text-amber-500">
        <FaWpforms className="text-xl" />
      </div>
      <h2 className="text-xl font-bold tracking-tight">{titulo}</h2>
    </div>
    {children}
  </div>
);

export default EncabezadoModulo;
