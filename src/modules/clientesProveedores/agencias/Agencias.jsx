import React, { useEffect, useMemo, useState } from "react";
import { FaPlus } from "react-icons/fa";
import { Button, useDisclosure } from "@nextui-org/react";
import axios from "axios";
import config from "../../../utils/getToken";
import TablaAgencias from "./components/TablaAgencias";
import FiltrarAgencias from "./components/FiltrarAgencias";
import ModalAddAgencia from "./components/crudAgencia/ModalAddAgencia";
import ModalUpdateAgencia from "./components/crudAgencia/ModalUpdateAgencia";
import ModalDeleteAgencia from "./components/crudAgencia/ModalEliminarProveedor";
import EncabezadoModulo from "../../../components/EncabezadoModulo";
import { botonColor } from "../../../assets/classNames";

const Agencias = () => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [loading, setLoading] = useState(true);
  const [agencias, setAgencias] = useState([]);
  const [selectModal, setSelectModal] = useState();
  const [selectAgencia, setSelectAgencia] = useState();
  const [dataFilter, setDataFilter] = useState({
    nombre_agencia: "",
  });

  const findAgencias = () => {
    const url = `${import.meta.env.VITE_URL_API}/agencias?nombre_agencia=${
      dataFilter.nombre_agencia
    }`;

    axios
      .get(url, config)
      .then((res) => setAgencias(res.data.agencias))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    findAgencias();
  }, []);

  const filtrarClientes = useMemo(
    () => (
      <FiltrarAgencias
        setDataFilter={setDataFilter}
        dataFilter={dataFilter}
        findAgencias={findAgencias}
      />
    ),
    [dataFilter, findAgencias]
  );

  return (
    <div className="w-full h-[100vh] bg-slate-100 p-4 pt-[90px] overflow-hidden">
      <div className="w-full h-full bg-white flex flex-col gap-4 py-4 rounded-md overflow-hidden">
        <EncabezadoModulo titulo="Listado de Agencias">
          <Button
            className={botonColor.crear}
            size="sm"
            onPress={() => {
              onOpen();
              setSelectModal("nuevo");
            }}
            startContent={<FaPlus />}
          >
            Agencia
          </Button>
        </EncabezadoModulo>
        {filtrarClientes}

        <TablaAgencias
          agencias={agencias}
          loading={loading}
          onOpen={onOpen}
          setSelectModal={setSelectModal}
          setSelectAgencia={setSelectAgencia}
        />
      </div>
      {selectModal === "nuevo" && (
        <ModalAddAgencia
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          findAgencias={findAgencias}
        />
      )}

      {selectModal === "eliminar" && (
        <ModalDeleteAgencia
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          findAgencias={findAgencias}
          selectAgencia={selectAgencia}
        />
      )}
      {selectModal === "editar" && (
        <ModalUpdateAgencia
          key={selectAgencia.id}
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          findAgencias={findAgencias}
          selectAgencia={selectAgencia}
        />
      )}
    </div>
  );
};

export default Agencias;
