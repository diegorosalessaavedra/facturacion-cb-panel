import React, { useState, useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

import config from "../../../utils/getToken";
import FiltroResumenPlanilla from "./components/FiltroResumenPlanilla";
import ResumenPlanillaHeader from "./components/ResumenPlanillaHeader";
import TablaResumenPlantilla from "./components/TablaResumenPlantilla/TablaResumenPlantilla";
import { useDisclosure } from "@nextui-org/react";
import AsistenciaAdministrativos from "./components/asistenciasAdministrativos/AsistenciaAdministrativos";
import AsistenciaOperativos from "./components/asistenciasOperativos/AsistenciaOperativos";

const ResumenPlanilla = () => {
  const { id } = useParams();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [selectDatosText, setSelectDatosText] = useState([]);
  const [selectDatosPdf, setSelectDatosPdf] = useState([]);
  const [loading, setLoading] = useState(false);
  const [colaboradores, setColaboradores] = useState([]);
  const [dias, setDias] = useState([]);
  const [dataSemana, setDataSemana] = useState(null);

  const [totalSemanas, setTotalSemanas] = useState(0);

  const [dataFiltros, setDataFiltros] = useState({
    empresa: new Set(["Granjas Peruanas"]),
    regimen: new Set(["TRABAJADOR EN PLANILLA"]),
  });
  const [selectModal, setSelectModal] = useState("");
  const [selectColaborador, setSelectColaborador] = useState(new Set([]));

  const empresaSeleccionada = useMemo(() => {
    if (!dataFiltros?.empresa) return "";
    if (typeof dataFiltros.empresa === "string") return dataFiltros.empresa;
    return Array.from(dataFiltros.empresa).join(", ");
  }, [dataFiltros?.empresa]);

  const fetchDataSemana = async () => {
    if (!id) return;

    setLoading(true);
    const url = `${import.meta.env.VITE_URL_API}/dias-planilla/semana/${id}`;

    return axios
      .get(url, config)
      .then((res) => {
        setDias(res.data.dias);
        setTotalSemanas(res.data.totalSemanas);
        setDataSemana(res.data.dataSemana);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDataSemana();
  }, [id, selectColaborador]);

  useEffect(() => {
    setLoading(true);
    setSelectDatosPdf([]);

    const empresasSeleccionadas = Array.from(dataFiltros.empresa).join(",");
    const regimenSeleccionado = Array.from(dataFiltros.regimen).join(",");

    const url = `${import.meta.env.VITE_URL_API}/rrhh/colaboradores/plantilla?empresa=${empresasSeleccionadas}&regimen=${regimenSeleccionado}`;

    axios
      .get(url, config)
      .then((res) => {
        setColaboradores(res.data.colaboradores || []);
      })
      .finally(() => setLoading(false));
  }, [dataFiltros]);

  useEffect(() => {
    if (
      !selectColaborador ||
      (selectColaborador instanceof Set && selectColaborador.size === 0)
    ) {
      return;
    }
    const colabId =
      selectColaborador instanceof Set
        ? Array.from(selectColaborador)[0]
        : selectColaborador;

    const findColaborador = colaboradores.find((c) => c.id === Number(colabId));

    if (findColaborador) {
      setSelectModal(
        findColaborador.cargo_laboral?.agrupacion_cargo === "ADMINISTRATIVOS"
          ? "asistencia_administrativos"
          : "asistencia_operativos",
      );
    }
  }, [selectColaborador, colaboradores]);

  console.log(selectDatosText);

  return (
    <main className="w-full h-screen bg-slate-50 p-4 md:pt-[90px] overflow-hidden flex flex-col">
      <div className="max-w-[1600px] w-full h-full mx-auto flex flex-col gap-2">
        {loading && (
          <span className="text-xs text-gray-500">Cargando datos...</span>
        )}

        <ResumenPlanillaHeader
          dataSemana={dataSemana}
          fetchDataSemana={fetchDataSemana}
          dias={dias}
          selectDatosPdf={selectDatosPdf}
          empresaSeleccionada={empresaSeleccionada}
        />

        <section className="bg-white mt-2 p-2 rounded-xl flex-1 flex flex-col min-h-0 overflow-hidden">
          <FiltroResumenPlanilla
            dataFiltros={dataFiltros}
            setDataFiltros={setDataFiltros}
            selectDatosText={selectDatosText}
            dataSemana={dataSemana}
          />
          <TablaResumenPlantilla
            colaboradores={colaboradores}
            setSelectModal={setSelectModal}
            setSelectColaborador={setSelectColaborador}
            onOpen={onOpen}
            isOpen={isOpen}
            semana_id={id}
            dataSemana={dataSemana}
            totalSemanas={totalSemanas}
            setSelectDatosText={setSelectDatosText}
            selectDatosPdf={selectDatosPdf}
            setSelectDatosPdf={setSelectDatosPdf}
          />
        </section>

        {selectModal === "asistencia_administrativos" && (
          <AsistenciaAdministrativos
            colaboradores={colaboradores.filter(
              (c) => c.cargo_laboral.agrupacion_cargo === "ADMINISTRATIVOS",
            )}
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            selectColaborador={selectColaborador}
            setSelectColaborador={setSelectColaborador}
            dias={dias}
            totalSemanas={totalSemanas}
            isFinalizado={dataSemana?.estado_planilla !== "EN PROCESO"}
          />
        )}

        {selectModal === "asistencia_operativos" && (
          <AsistenciaOperativos
            colaboradores={colaboradores.filter(
              (c) => c.cargo_laboral.agrupacion_cargo === "OPERATIVOS",
            )}
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            selectColaborador={selectColaborador}
            setSelectColaborador={setSelectColaborador}
            dias={dias}
            isFinalizado={dataSemana?.estado_planilla !== "EN PROCESO"}
          />
        )}
      </div>
    </main>
  );
};

export default ResumenPlanilla;
