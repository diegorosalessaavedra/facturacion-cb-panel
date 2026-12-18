import { Chip, useDisclosure } from "@nextui-org/react";
import { useEffect, useState } from "react";
import { FaWpforms } from "react-icons/fa";
import { CalendarClock } from "lucide-react";
import axios from "axios";
import config from "../../../utils/getToken";
import TablaVacaciones from "./components/TablaVacaciones";
import ModalVerPeriodo from "./components/modalVerPeriodo/ModalVerPeriodo";
import ModalAgregarVaciones from "./components/ModalAgregarVaciones";
import ModalVerVacaciones from "./components/ModalVerVacaciones";
import ModalHistorialVacaciones from "./components/ModalHistorialVacaciones";

const Vacaciones = () => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [loading, setLoading] = useState(true);
  const [selectModal, setSelectModal] = useState();
  const [colaboradores, setColaboradores] = useState([]);
  const [selectColaborador, setSelectColaborador] = useState();
  const [selectPeriodo, setSelectPeriodo] = useState();
  const [selectVacacion, setSelectVacacion] = useState();

  const handleFindColaboradores = () => {
    setLoading(true);
    const url = `${import.meta.env.VITE_URL_API}/rrhh/vacaciones/colaboradores`;

    axios
      .get(url, config)
      .then((res) => {
        setColaboradores(res.data.colaboradores);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    handleFindColaboradores();
  }, []);

  return (
    <div className="w-full h-[100vh] bg-slate-100 p-4 pt-[90px] overflow-auto">
      <div className="w-full h-full bg-white flex flex-col gap-4 py-4 rounded-md overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-2 text-slate-600">
            <FaWpforms className="text-2xl" />
            <h2 className="font-bold text-slate-800">
              Vacaciones Colaboradores
            </h2>
          </div>

          <Chip
            variant="flat"
            color="warning"
            size="sm"
            startContent={<CalendarClock size={14} className="ml-1" />}
            classNames={{
              base: "bg-amber-50 border border-amber-200 px-2 py-3",
              content: "text-xs font-semibold text-amber-900",
            }}
          >
            Requisito legal: <span className="font-extrabold">365 días</span>{" "}
            (15 días/año)
          </Chip>
        </div>

        <TablaVacaciones
          onOpen={onOpen}
          colaboradores={colaboradores}
          loading={loading}
          setSelectModal={setSelectModal}
          setSelectColaborador={setSelectColaborador}
          setSelectPeriodo={setSelectPeriodo}
          setSelectVacacion={setSelectVacacion}
        />
      </div>

      {selectModal === "verPeriodo" && (
        <ModalVerPeriodo
          key={selectPeriodo?.id}
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          selectPeriodo={selectPeriodo}
          selectColaborador={selectColaborador}
        />
      )}
      {selectModal === "nuevo" && selectColaborador && (
        <ModalAgregarVaciones
          key={selectColaborador?.id}
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          handleFindColaboradores={handleFindColaboradores}
          selectColaborador={selectColaborador}
        />
      )}
      {selectModal === "verVacaciones" && selectVacacion && (
        <ModalVerVacaciones
          key={selectVacacion.id}
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          selectVacacion={selectVacacion}
          selectColaborador={selectColaborador}
          handleFindColaboradores={handleFindColaboradores}
        />
      )}
      {selectModal === "historial" && selectColaborador && (
        <ModalHistorialVacaciones
          key={selectColaborador.id}
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          selectColaborador={selectColaborador}
          handleFindColaboradores={handleFindColaboradores}
        />
      )}
    </div>
  );
};

export default Vacaciones;
