import React, { useState, useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

import config from "../../../utils/getToken";
import { useDisclosure } from "@nextui-org/react";
import { API } from "../../../utils/api";
import ResumenGratificacionesHeader from "./components/ResumenGratificacionesHeader";
import FiltroResumenGratificaciones from "./components/FiltroResumenGratificaciones";
import TablaGratificaciones from "./components/TablaGratificaciones/TablaGratificaciones";

const ResumenGratifificaciones = () => {
  const { id } = useParams();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [selectDatosText, setSelectDatosText] = useState([]);
  const [selectDatosPdf, setSelectDatosPdf] = useState([]);
  const [loading, setLoading] = useState(false);
  const [colaboradores, setColaboradores] = useState([]);
  const [dataSemana, setDataSemana] = useState(null);
  const [totalSemanas, setTotalSemanas] = useState(0);

  const [dataFiltros, setDataFiltros] = useState({
    empresa: new Set(["Granjas Peruanas"]),
    regimen: new Set(["TRABAJADOR EN PLANILLA"]),
  });

  // Estado exclusivo para filtrar la tabla desde el Autocomplete
  const [filtroColaborador, setFiltroColaborador] = useState(null);

  const [selectModal, setSelectModal] = useState("");
  const [selectColaborador, setSelectColaborador] = useState(new Set([]));

  const empresaSeleccionada = useMemo(() => {
    if (!dataFiltros?.empresa) return "";
    if (typeof dataFiltros.empresa === "string") return dataFiltros.empresa;
    return Array.from(dataFiltros.empresa)[0] || "";
  }, [dataFiltros?.empresa]);

  const fetchDataSemana = async () => {
    if (!id) return;

    setLoading(true);
    const url = `${API}/dias-planilla/semana/${id}`;

    return axios
      .get(url, config)
      .then((res) => {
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

    const url = `${API}/rrhh/colaboradores/plantilla?empresa=${empresasSeleccionadas}&beneficio_gratificaciones=true`;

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

  // Si no hay ningún colaborador seleccionado, devuelve todos los colaboradores
  const colaboradoresFiltrados = useMemo(() => {
    if (!filtroColaborador || filtroColaborador === "null") {
      return colaboradores;
    }
    return colaboradores.filter(
      (col) => String(col.id) === String(filtroColaborador),
    );
  }, [colaboradores, filtroColaborador]);

  console.log(selectDatosText);

  return (
    <main className="w-full h-screen bg-slate-50 p-4 md:pt-[90px] overflow-hidden flex flex-col">
      <div className="max-w-[1600px] w-full h-full mx-auto flex flex-col gap-2">
        {loading && (
          <span className="text-xs text-gray-500">Cargando datos...</span>
        )}

        <ResumenGratificacionesHeader
          dataSemana={dataSemana}
          fetchDataSemana={fetchDataSemana}
          selectDatosPdf={selectDatosPdf}
          empresaSeleccionada={empresaSeleccionada}
        />

        <section className="bg-white mt-2 p-2 rounded-xl flex-1 flex flex-col min-h-0 overflow-hidden">
          <FiltroResumenGratificaciones
            dataFiltros={dataFiltros}
            setDataFiltros={setDataFiltros}
            colaboradores={colaboradores}
            selectColaborador={filtroColaborador}
            setSelectColaborador={setFiltroColaborador}
            selectDatosText={selectDatosText}
            dataSemana={dataSemana}
          />
          <TablaGratificaciones
            colaboradores={colaboradoresFiltrados}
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
            mes_id={dataSemana?.mes_id}
          />
        </section>
      </div>
    </main>
  );
};

export default ResumenGratifificaciones;
