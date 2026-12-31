import React, { useEffect, useCallback, useMemo, useState } from "react";
import { FaPlus, FaWpforms } from "react-icons/fa";
import { Button, useDisclosure } from "@nextui-org/react";
import axios from "axios";
import { toast } from "sonner";
import config from "../../../utils/getToken";
import TablaTusProveedores from "./components/TablaTusProveedores";
import ModalNuevoProveedor from "./components/ModalNuevoProveedor/ModalNuevoProveedor";
import ModalEliminarProveedor from "./components/ModalEliminarProveedor";
import ModalEditarProveedor from "./components/ModalEditarProveedor/ModalEditarProveedor";
import FiltrarClientes from "../tusClientes/components/FiltrarClientes";
import { handleAxiosError } from "../../../utils/handleAxiosError";
import { botonColor } from "../../../assets/classNames";

const TusProveedores = ({ userRole }) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [loading, setLoading] = useState(true);
  const [proveedores, setProveedores] = useState([]);
  const [selectModal, setSelectModal] = useState(null);
  const [selectProveedor, setSelectProveedor] = useState(null);
  const [guardandoEecc, setGuardandoEecc] = useState([]);
  const [dataFilter, setDataFilter] = useState({
    numeroDoc: "",
    nombreComercial: "",
  });

  // 1. Optimización: useCallback evita que esta función se re-cree innecesariamente
  const findProveedores = useCallback(() => {
    setLoading(true); // Fundamental para mostrar el loader al aplicar filtros

    const url = `${import.meta.env.VITE_URL_API}/proveedores?numeroDoc=${dataFilter.numeroDoc}&nombreComercial=${dataFilter.nombreComercial}`;

    axios
      .get(url, config)
      .then((res) => setProveedores(res.data.proveedores))
      .catch((err) => handleAxiosError(err))
      .finally(() => setLoading(false));
  }, [dataFilter.numeroDoc, dataFilter.nombreComercial]);

  useEffect(() => {
    findProveedores();
  }, [findProveedores]);

  const handleCambiarEecc = (proveedor, eecc) => {
    const url = `${import.meta.env.VITE_URL_API}/proveedores/eecc/${proveedor.id}`;

    setGuardandoEecc((prev) => [...prev, proveedor.id]);

    axios
      .patch(url, { eecc }, config)
      .then(() => {
        setProveedores((prev) =>
          prev.map((p) => (p.id === proveedor.id ? { ...p, eecc } : p)),
        );
        toast.success(
          eecc
            ? "EECC habilitado para el proveedor"
            : "EECC deshabilitado para el proveedor",
        );
      })
      .catch((err) => handleAxiosError(err))
      .finally(() =>
        setGuardandoEecc((prev) => prev.filter((id) => id !== proveedor.id)),
      );
  };

  const filtrarClientes = useMemo(
    () => (
      <FiltrarClientes
        setDataFilter={setDataFilter}
        dataFilter={dataFilter}
        findClients={findProveedores}
      />
    ),
    [dataFilter, findProveedores],
  );

  return (
    <div className="w-full h-screen bg-slate-100 p-4 pt-[90px] overflow-x-hidden overflow-y-auto">
      {/* Contenedor principal estilo Tarjeta */}
      <div className="w-full flex-1 bg-white flex flex-col gap-6 p-5 md:p-6 rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Cabecera Responsiva */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-slate-800">
            {/* Ícono destacado para darle un toque más premium */}
            <div className="p-2.5 bg-amber-50 rounded-lg text-amber-500">
              <FaWpforms className="text-xl" />
            </div>
            <h2 className="text-xl font-bold tracking-tight">
              Listado de Proveedores
            </h2>
          </div>

          <Button
            onPress={() => {
              setSelectModal("nuevo");
              onOpen();
            }}
            startContent={<FaPlus />}
            className={`w-full sm:w-auto ${botonColor.crear}`}
          >
            Nuevo Proveedor
          </Button>
        </div>

        {/* Zona de Filtros */}
        <div className="w-full">{filtrarClientes}</div>

        {/* Zona de la Tabla (flex-1 para que tome el espacio restante) */}
        <div className=" flex-1 border border-slate-50 rounded-lg">
          <TablaTusProveedores
            proveedores={proveedores}
            loading={loading}
            onOpen={onOpen}
            setSelectModal={setSelectModal}
            setSelectProveedor={setSelectProveedor}
            userRole={userRole}
            handleCambiarEecc={handleCambiarEecc}
            guardandoEecc={guardandoEecc}
          />
        </div>
      </div>

      {/* Renderizado Condicional de Modales */}
      {selectModal === "nuevo" && (
        <ModalNuevoProveedor
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          findProveedores={findProveedores}
        />
      )}

      {selectModal === "eliminar" && selectProveedor && (
        <ModalEliminarProveedor
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          findProveedores={findProveedores}
          selectProveedor={selectProveedor}
        />
      )}

      {selectModal === "editar" && selectProveedor && (
        <ModalEditarProveedor
          key={selectProveedor.id}
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          findProveedores={findProveedores}
          selectProveedor={selectProveedor}
        />
      )}
    </div>
  );
};

export default TusProveedores;
