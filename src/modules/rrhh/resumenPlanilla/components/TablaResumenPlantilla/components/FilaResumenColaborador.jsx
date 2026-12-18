import React, { useEffect, useState } from "react";
import axios from "axios";
import config from "../../../../../../utils/getToken";
import { API } from "../../../../../../utils/api";

import FilaPrincipal from "./FilaPrincipal";
import TbodyAdicionales from "./TbodyAdicionales";
import TbodyValidacion from "./TbodyValidacion";

const FilaResumenColaborador = ({
  index = 0,
  tipoTabla,
  colaborador,
  semana_id,
  handleColaboradorClick,
  isOpen,
  totalSemanas,
  onTotalesCalculados,
  isFinalizado,
  setSelectDatosText,
  isSelectedPdf,
  onTogglePdf,
  mes_id,
}) => {
  const [totales, setTotales] = useState(null);
  const [prestamos, setPrestamos] = useState([]);
  const [periodo5ta, setPeriodo5ta] = useState(null);
  const [semanaCerrada, setSemanaCerrada] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!semana_id || !colaborador?.id || !mes_id) return;
    let isMounted = true;
    setLoading(true);

    const cargarDatosEnVivo = () => {
      const esAdmin =
        colaborador.cargo_laboral?.agrupacion_cargo === "ADMINISTRATIVOS";
      const endpointTotales = esAdmin
        ? `${API}/totales-asistencia-administrativo/${semana_id}/${colaborador.id}`
        : `${API}/totales-asistencia-operativo/${semana_id}/${colaborador.id}`;

      const urlPrestamos = `${API}/prestamos/${semana_id}/${colaborador.id}`;
      const urlPeriodo = `${API}/rrhh/periodos-5ta/${mes_id}/${colaborador.id}`;

      Promise.all([
        axios.get(endpointTotales, config).catch(() => ({ data: {} })),
        axios.get(urlPrestamos, config).catch(() => ({ data: {} })),
        axios.get(urlPeriodo, config).catch(() => ({ data: {} })),
      ]).then(([resTotales, resPrestamos, resPeriodo]) => {
        if (!isMounted) return;
        setSemanaCerrada(null);
        setTotales(resTotales.data?.totales || null);
        setPrestamos(resPrestamos.data?.pago_encontrados || []);
        setPeriodo5ta(resPeriodo.data?.periodo || null);
        setLoading(false);
      });
    };

    if (isFinalizado) {
      const urlCerrada = `${API}/semanas-planilla/cerrada/${semana_id}/${colaborador.id}`;

      axios
        .get(urlCerrada, config)
        .then((res) => {
          if (!isMounted) return;

          if (res.data?.semanaCerrada) {
            setSemanaCerrada(res.data.semanaCerrada);
            setTotales(null);
            setPrestamos([]);
            setPeriodo5ta(null);
            setLoading(false);
          } else {
            // Fallback para semanas antiguas cerradas sin respaldo
            cargarDatosEnVivo();
          }
        })
        .catch(() => {
          if (isMounted) cargarDatosEnVivo();
        });
    } else {
      cargarDatosEnVivo();
    }

    return () => {
      isMounted = false;
    };
  }, [semana_id, colaborador.id, mes_id, isOpen, isFinalizado]);

  if (loading) {
    return (
      <tr>
        <td colSpan={tipoTabla === "principal" ? 14 : 2} className="h-[38px]" />
      </tr>
    );
  }

  const usaSemanaCerrada = Boolean(isFinalizado && semanaCerrada);
  const divisorSemanas = Number(totalSemanas) > 0 ? Number(totalSemanas) : 4;

  // Datos congelados compatibles para TbodyAdicionales y TbodyValidacion
  const totalesEfectivos = usaSemanaCerrada
    ? {
        id: null,
        salario_total: Number(semanaCerrada.ingreso_bruto || 0),
        descuento_tardanza: Number(semanaCerrada.descuento_tardanza || 0),
        adicionales_total: Number(semanaCerrada.adicionales_total || 0),
        numero_destino: semanaCerrada.numero_destino || null,
      }
    : totales;

  const prestamosEfectivos = usaSemanaCerrada
    ? [{ importe_cuota: Number(semanaCerrada.descuento || 0) }]
    : prestamos;

  const periodo5taEfectivo = usaSemanaCerrada
    ? {
        retencion_5ta:
          Number(semanaCerrada.descuento_5ta || 0) * divisorSemanas,
      }
    : periodo5ta;

  switch (tipoTabla) {
    case "principal":
      return (
        <FilaPrincipal
          index={index}
          colaborador={colaborador}
          totales={totales}
          prestamos={prestamos}
          semanaCerrada={semanaCerrada}
          handleColaboradorClick={handleColaboradorClick}
          totalSemanas={totalSemanas}
          onTotalesCalculados={onTotalesCalculados}
          periodo5ta={periodo5ta}
          isFinalizado={isFinalizado}
          isSelectedPdf={isSelectedPdf}
          onTogglePdf={onTogglePdf}
        />
      );
    case "adicionales":
      return (
        <TbodyAdicionales
          colaborador={colaborador}
          totales={totalesEfectivos}
          isFinalizado={isFinalizado}
          onTotalesCalculados={onTotalesCalculados}
        />
      );
    case "validacion":
      return (
        <TbodyValidacion
          colaborador={colaborador}
          totales={totalesEfectivos}
          prestamos={prestamosEfectivos}
          semanaCerrada={semanaCerrada}
          semana_id={semana_id}
          isFinalizado={isFinalizado}
          totalSemanas={totalSemanas}
          tardanza={totalesEfectivos?.descuento_tardanza}
          periodo5ta={periodo5taEfectivo}
          setSelectDatosText={setSelectDatosText}
        />
      );
    default:
      return null;
  }
};

export default FilaResumenColaborador;
