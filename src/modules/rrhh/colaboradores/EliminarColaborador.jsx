import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button, Spinner } from "@nextui-org/react";
import { CheckCircle2, Trash2, Loader2, Info } from "lucide-react";
import { toast } from "sonner";
import { API } from "../../../utils/api";
import config from "../../../utils/getToken";

const EliminarColaborador = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [colaborador, setColaborador] = useState(null);

  // Estados de carga
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingDelete, setLoadingDelete] = useState(false);

  // Estados de control de vista
  const [isNotFound, setIsNotFound] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [countdown, setCountdown] = useState(7);

  // 1. Efecto inicial: Buscar colaborador por ID
  useEffect(() => {
    const fetchColaborador = async () => {
      setLoadingInitial(true);
      const url = `${API}/rrhh/colaboradores/${id}`;

      try {
        const res = await axios.get(url, config);
        const dataColaborador = res.data?.colaborador || res.data?.data || null;

        if (!dataColaborador) {
          setIsNotFound(true);
        } else {
          setColaborador(dataColaborador);
        }
      } catch (err) {
        if (err.response?.status === 404) {
          setIsNotFound(true);
        } else {
          console.error("Error al cargar el colaborador", err);
          toast.error(
            err.response?.data?.message ||
              "Error al obtener información del colaborador",
          );
          setIsNotFound(true);
        }
      } finally {
        setLoadingInitial(false);
      }
    };

    if (id) {
      fetchColaborador();
    }
  }, [id]);

  // 2. Ejecutar la eliminación definitiva (DELETE)
  const handleEliminar = async () => {
    setLoadingDelete(true);
    const toastId = toast.loading("Eliminando colaborador...");
    const url = `${API}/rrhh/colaboradores/${id}`;

    try {
      await axios.delete(url, config);
      toast.success("Colaborador eliminado exitosamente", { id: toastId });
      setIsSuccess(true);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Error al eliminar al colaborador",
        { id: toastId },
      );
      console.error("Error al eliminar colaborador", err);
    } finally {
      setLoadingDelete(false);
    }
  };

  // 3. Efecto para manejar el contador y la redirección
  useEffect(() => {
    if ((isSuccess || isNotFound) && countdown > 0) {
      const timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    } else if ((isSuccess || isNotFound) && countdown === 0) {
      navigate("/rrhh/colaboradores");
    }
  }, [isSuccess, isNotFound, countdown, navigate]);

  const nombreCompleto = colaborador
    ? `${colaborador.apellidos_colaborador || ""} ${colaborador.nombre_colaborador || ""}`.trim()
    : "-";

  return (
    <main className="w-full min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md bg-white shadow-xl rounded-2xl overflow-hidden border border-slate-200">
        {/* VISTA 0: Cargando datos iniciales */}
        {loadingInitial ? (
          <div className="p-12 flex flex-col items-center justify-center text-center gap-4">
            <Spinner size="lg" color="danger" />
            <p className="text-sm text-slate-500 font-medium">
              Verificando información del colaborador...
            </p>
          </div>
        ) : isNotFound ? (
          /* VISTA 1: El colaborador ya fue eliminado o no existe */
          <div className="p-8 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 bg-blue-100 text-blue-500 rounded-full flex items-center justify-center mb-2">
              <Info size={32} />
            </div>
            <h1 className="text-xl font-bold text-slate-800">
              Colaborador No Encontrado
            </h1>
            <p className="text-sm text-slate-500 mb-4">
              Este colaborador ya fue eliminado anteriormente o el registro no
              existe en el sistema.
            </p>
            <div className="flex items-center gap-2 text-slate-500 bg-slate-100 px-4 py-2 rounded-full text-sm font-medium animate-pulse">
              <Loader2 size={16} className="animate-spin" />
              Redirigiendo en {countdown} segundos...
            </div>
          </div>
        ) : !isSuccess ? (
          /* VISTA 2: Confirmación de Eliminación */
          <div className="p-8 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-2">
              <Trash2 size={32} />
            </div>
            <h1 className="text-xl font-bold text-slate-800">
              ¿Aprobar Eliminación de Colaborador?
            </h1>
            <p className="text-sm text-slate-500">
              Estás a punto de autorizar la eliminación permanente de este
              colaborador. Esta acción{" "}
              <span className="font-semibold text-red-600">
                no se puede deshacer
              </span>
              .
            </p>

            {colaborador && (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 w-full text-left flex flex-col gap-1.5 my-2">
                <p className="text-sm text-slate-700">
                  <span className="font-semibold">Colaborador:</span>{" "}
                  <span className="uppercase">{nombreCompleto}</span>
                </p>
                <p className="text-sm text-slate-700">
                  <span className="font-semibold">DNI:</span>{" "}
                  {colaborador.dni_colaborador || "-"}
                </p>
                <p className="text-sm text-slate-700">
                  <span className="font-semibold">Empresa:</span>{" "}
                  {colaborador.empresa || "-"}
                </p>
                <p className="text-sm text-slate-700">
                  <span className="font-semibold">Régimen:</span>{" "}
                  {colaborador.regimen || "-"}
                </p>
                <p className="text-sm text-slate-700">
                  <span className="font-semibold">Cargo:</span>{" "}
                  {colaborador.cargo_laboral?.cargo || "-"}
                </p>
                <p className="text-sm text-slate-700">
                  <span className="font-semibold">Banco / Cuenta:</span>{" "}
                  {colaborador.bco || "-"} - {colaborador.nro_cuenta || "-"}
                </p>
                <p className="text-sm text-slate-700 mt-1.5 pt-2 border-t border-slate-200 flex items-center gap-2">
                  <span className="font-semibold">Estado Actual:</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-200 text-slate-700">
                    {colaborador.estado || "-"}
                  </span>
                </p>
              </div>
            )}

            <div className="w-full flex flex-col gap-2 mt-2">
              <Button
                color="danger"
                className="w-full font-bold shadow-lg shadow-red-500/30"
                isLoading={loadingDelete}
                onPress={handleEliminar}
              >
                Sí, Autorizar y Eliminar
              </Button>
              <Button
                variant="flat"
                className="w-full font-semibold text-slate-600"
                isDisabled={loadingDelete}
                onPress={() => navigate("/rrhh/colaboradores")}
              >
                Cancelar y Volver
              </Button>
            </div>
          </div>
        ) : (
          /* VISTA 3: Éxito y Contador */
          <div className="p-8 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-2">
              <CheckCircle2 size={32} />
            </div>
            <h1 className="text-xl font-bold text-slate-800">
              ¡Colaborador Eliminado!
            </h1>

            {colaborador && (
              <div className="bg-slate-50 border border-slate-100 rounded-lg p-4 w-full text-left mt-2 mb-4 flex flex-col gap-1">
                <p className="text-xs text-slate-500 uppercase font-semibold mb-1">
                  Registro Eliminado:
                </p>
                <p className="text-sm text-slate-700">
                  <span className="font-semibold">Nombre:</span>{" "}
                  <span className="uppercase">{nombreCompleto}</span>
                </p>
                <p className="text-sm text-slate-700">
                  <span className="font-semibold">DNI:</span>{" "}
                  {colaborador.dni_colaborador || "-"}
                </p>
                <p className="text-sm text-slate-700">
                  <span className="font-semibold">Empresa:</span>{" "}
                  {colaborador.empresa || "-"}
                </p>
              </div>
            )}

            <div className="flex items-center gap-2 text-slate-500 bg-slate-100 px-4 py-2 rounded-full text-sm font-medium animate-pulse">
              <Loader2 size={16} className="animate-spin" />
              Redirigiendo en {countdown} segundos...
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default EliminarColaborador;
