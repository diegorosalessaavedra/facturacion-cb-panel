import { Button } from "@nextui-org/react";
import React, { useEffect, useState } from "react";
import axios from "axios";
import config from "../../../utils/getToken";
import { getTodayDate, getTodayDate2 } from "../../../assets/getTodayDate";
import TablaReporteCotizaciones from "./components/TablaReporteCotizaciones";
import FiltrarReporteCotizaciones from "./components/FiltrarReporteCotizaciones";
import { PiFileXlsFill } from "react-icons/pi";
import formatDate from "../../../hooks/FormatDate";
import ExcelReporteCotizacion from "../../../assets/exelCotizaciones";
import EncabezadoModulo from "../../../components/EncabezadoModulo";
import { botonColor } from "../../../assets/classNames";

const ReportesCotizaciones = () => {
  const [loading, setLoading] = useState(true);
  const [cotizaciones, setCotizaciones] = useState([]);
  const [fechaInicio, setFechaInicio] = useState(getTodayDate2());
  const [fechaFinal, setFechaFinal] = useState(getTodayDate());

  const handleFindCotizaciones = () => {
    setLoading(true);
    const url = `${
      import.meta.env.VITE_URL_API
    }/ventas/cotizaciones?tipoFiltro=fechaEmision&fechaInicial=${fechaInicio}&fechaFinal=${fechaFinal}&estado=todos`;

    axios
      .get(url, config)
      .then((res) => {
        setCotizaciones(res.data.cotizaciones);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    handleFindCotizaciones(cotizaciones);
  }, []);

  return (
    <div className="w-full h-[100vh] bg-slate-100 p-4 pt-[90px] overflow-hidden">
      <div className="w-full h-full bg-white flex flex-col gap-4 py-4 rounded-md overflow-hidden">
        <EncabezadoModulo titulo="Reporte de Cotizaciones">
          <Button
            size="sm"
            className={botonColor.excel}
            startContent={<PiFileXlsFill className="text-xl" />}
            radius="sm"
            onClick={() =>
              ExcelReporteCotizacion.exportToExcel(
                cotizaciones,
                fechaInicio,
                fechaFinal,
                formatDate
              )
            }
          >
            Descargar
          </Button>
        </EncabezadoModulo>
        <FiltrarReporteCotizaciones
          fechaInicio={fechaInicio}
          setFechaInicio={setFechaInicio}
          fechaFinal={fechaFinal}
          setFechaFinal={setFechaFinal}
          handleFindCotizaciones={handleFindCotizaciones}
        />
        <TablaReporteCotizaciones
          cotizaciones={cotizaciones}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default ReportesCotizaciones;
