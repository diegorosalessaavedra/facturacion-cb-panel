import { Button, useDisclosure } from "@nextui-org/react";
import { useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import axios from "axios";
import config from "../../../utils/getToken";
import TablaCargoLaboral from "./components/TablaCargoLaboral";
import ModalNuevaCargaLaboral from "./components/ModalNuevaCargaLaboral";
import ModalEditarCargoLaboral from "./components/ModalEditarCargoLaboral";
import ModalEliminarCargoLaboral from "./components/ModalEliminarCargoLaboral";
import EncabezadoModulo from "../../../components/EncabezadoModulo";
import { botonColor } from "../../../assets/classNames";

const CargoLaboral = () => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [loading, setLoading] = useState(true);
  const [selectModal, setSelectModal] = useState();
  const [cargoLaborales, setCargoLaborales] = useState([]);
  const [selectCargoLaboral, setSelectCargoLaboral] = useState();

  const handleFindCargoLaboral = () => {
    const url = `${import.meta.env.VITE_URL_API}/rrhh/cargo-laboral`;

    axios
      .get(url, config)
      .then((res) => {
        setCargoLaborales(res.data.cargoLaborales);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    handleFindCargoLaboral();
  }, []);

  return (
    <div className="w-full h-[100vh] bg-slate-100 p-4 pt-[90px] overflow-auto">
      <div className="w-full h-full bg-white flex flex-col gap-4 py-4 rounded-md overflow-hidden">
        <EncabezadoModulo titulo="Cargo Laboral">
          <Button
            className={botonColor.crear}
            size="sm"
            onPress={() => {
              setSelectModal("nuevo");
              onOpen();
            }}
            startContent={<FaPlus />}
          >
            Nuevo
          </Button>
        </EncabezadoModulo>
        <TablaCargoLaboral
          onOpen={onOpen}
          cargoLaborales={cargoLaborales}
          loading={loading}
          setSelectCargoLaboral={setSelectCargoLaboral}
          setSelectModal={setSelectModal}
        />
      </div>
      {selectModal === "nuevo" && (
        <ModalNuevaCargaLaboral
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          handleFindCargoLaboral={handleFindCargoLaboral}
        />
      )}
      {selectModal === "editar" && (
        <ModalEditarCargoLaboral
          key={selectCargoLaboral.id}
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          handleFindCargoLaboral={handleFindCargoLaboral}
          selectCargoLaboral={selectCargoLaboral}
        />
      )}
      {selectModal === "eliminar" && (
        <ModalEliminarCargoLaboral
          key={selectCargoLaboral.id}
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          handleFindCargoLaboral={handleFindCargoLaboral}
          selectCargoLaboral={selectCargoLaboral}
        />
      )}
    </div>
  );
};

export default CargoLaboral;
