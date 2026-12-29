import React, { useEffect, useState } from "react";
import TablaEncargados from "./components/TablaEncargados";
import { Button, useDisclosure } from "@nextui-org/react";
import axios from "axios";
import { toast } from "sonner";
import config from "../../../utils/getToken";
import { FaPlus } from "react-icons/fa";
import ModalNuevoEncargado from "./components/ModalNuevoEncargado";
import ModalEliminarEncargado from "./components/ModalEliminarEncargado";
import EncabezadoModulo from "../../../components/EncabezadoModulo";
import { botonColor } from "../../../assets/classNames";

const Encargados = () => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [encargados, setEncargados] = useState([]);
  const [selectModal, setSelectModal] = useState();
  const [selectedEncargado, setSelectedEncargado] = useState();

  const handleFindEncargados = () => {
    const url = `${import.meta.env.VITE_URL_API}/ajustes/encargado`;

    axios.get(url, config).then((res) => setEncargados(res.data.encargados));
  };

  const handleCambiarStatus = (encargado, status) => {
    const url = `${import.meta.env.VITE_URL_API}/ajustes/encargado/${encargado.id}`;

    axios
      .patch(url, { status }, config)
      .then(() => {
        handleFindEncargados();
        toast.success(
          status === "active"
            ? "El encargado se activó correctamente"
            : "El encargado se desactivó correctamente",
        );
      })
      .catch(() => toast.error("Hubo un error al cambiar el estado"));
  };

  useEffect(() => {
    handleFindEncargados();
  }, []);
  return (
    <div className="w-full h-[100vh] bg-slate-100 p-4 pt-[90px] overflow-hidden">
      <div className="w-full h-full bg-white flex flex-col gap-4 py-4 rounded-md overflow-y-auto overflow-x-hidden">
        <EncabezadoModulo titulo="Encargados">
          <Button
            className={botonColor.crear}
            size="sm"
            startContent={<FaPlus />}
            onClick={() => {
              onOpen(), setSelectModal("nuevo");
            }}
          >
            Nuevo
          </Button>
        </EncabezadoModulo>
        <TablaEncargados
          encargados={encargados}
          onOpen={onOpen}
          setSelectModal={setSelectModal}
          setSelectedEncargado={setSelectedEncargado}
          handleCambiarStatus={handleCambiarStatus}
        />
        {selectModal === "eliminar" && (
          <ModalEliminarEncargado
            key={selectedEncargado?.id}
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            handleFindEncargados={handleFindEncargados}
            setSelectedEncargado={setSelectedEncargado}
            selectedEncargado={selectedEncargado}
          />
        )}
        {selectModal === "nuevo" && (
          <ModalNuevoEncargado
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            handleFindEncargados={handleFindEncargados}
          />
        )}
      </div>
    </div>
  );
};

export default Encargados;
