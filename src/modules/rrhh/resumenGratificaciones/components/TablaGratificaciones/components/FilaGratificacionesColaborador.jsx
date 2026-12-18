import React, { useEffect, useState } from "react";
import axios from "axios";
import config from "../../../../../../utils/getToken";
import { API } from "../../../../../../utils/api";
import TbodyValidacionGratificaciones from "./TbodyValidacionGratificaciones";
import FilaPrincipalGratificaciones from "./FilaPrincipalGratificaciones";

const FilaGratificacionesColaborador = ({
  index,
  tipoTabla,
  colaborador,
  semana_id,
  handleColaboradorClick,
  isOpen,
  onTotalesCalculados,
  isFinalizado,
  setSelectDatosText,
  selectDatosPdf,
  setSelectDatosPdf,
  mes_id,
}) => {
  const [gratificacion, setGratificacion] = useState(null);
  const [prestamos, setPrestamos] = useState([]);
  const [gratificacionCerrada, setGratificacionCerrada] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!semana_id || !colaborador?.id || !mes_id) return;
    let isMounted = true;
    setLoading(true);

    const cargarDatosEnVivo = () => {
      const urlGratificacion = `${API}/gratificaciones-colaborador/${semana_id}/${colaborador.id}`;
      const urlPrestamos = `${API}/prestamos/mes/${mes_id}/${colaborador.id}`;

      Promise.all([
        axios.get(urlGratificacion, config).catch(() => ({ data: {} })),
        axios.get(urlPrestamos, config).catch(() => ({ data: {} })),
      ]).then(([resGratificacion, resPrestamos]) => {
        if (!isMounted) return;
        setGratificacionCerrada(null);
        setGratificacion(resGratificacion.data?.gratificacion || null);
        setPrestamos(resPrestamos.data?.pago_encontrados || []);
        setLoading(false);
      });
    };

    if (isFinalizado) {
      const urlCerrada = `${API}/semanas-planilla/gratificacion-cerrada/${semana_id}/${colaborador.id}`;

      axios
        .get(urlCerrada, config)
        .then((res) => {
          if (!isMounted) return;

          if (res.data?.gratificacionCerrada) {
            setGratificacionCerrada(res.data.gratificacionCerrada);
            setGratificacion(null);
            setPrestamos([]);
            setLoading(false);
          } else {
            // Fallback para semanas de gratificación cerradas antes de crear el respaldo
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
  }, [semana_id, colaborador?.id, mes_id, isOpen, isFinalizado]);

  // Sincroniza la gratificación cuando se guarda desde FilaPrincipalGratificaciones
  useEffect(() => {
    const handleGratificacionActualizada = (event) => {
      const {
        semana_id: eventSemanaId,
        colaborador_id: eventColabId,
        gratificacion: nuevaGratificacion,
      } = event.detail || {};

      if (
        Number(eventSemanaId) === Number(semana_id) &&
        Number(eventColabId) === Number(colaborador?.id) &&
        nuevaGratificacion
      ) {
        setGratificacion(nuevaGratificacion);
      }
    };

    window.addEventListener(
      "gratificacion-actualizada",
      handleGratificacionActualizada,
    );

    return () => {
      window.removeEventListener(
        "gratificacion-actualizada",
        handleGratificacionActualizada,
      );
    };
  }, [semana_id, colaborador?.id]);

  if (loading) {
    return (
      <tr>
        <td colSpan={tipoTabla === "principal" ? 20 : 2} className="h-[38px]" />
      </tr>
    );
  }

  const usaRespaldo = Boolean(isFinalizado && gratificacionCerrada);

  // Datos congelados compatibles para TbodyValidacionGratificaciones
  const colaboradorEfectivo = usaRespaldo
    ? {
        ...colaborador,
        empresa: gratificacionCerrada.empresa || colaborador?.empresa,
        regimen: gratificacionCerrada.regimen || colaborador?.regimen,
        apellidos_colaborador:
          gratificacionCerrada.apellidos_colaborador ||
          colaborador?.apellidos_colaborador,
        nombre_colaborador:
          gratificacionCerrada.nombre_colaborador ||
          colaborador?.nombre_colaborador,
        dni_colaborador:
          gratificacionCerrada.dni_colaborador || colaborador?.dni_colaborador,
        bco: gratificacionCerrada.bco || colaborador?.bco,
        nro_cuenta: gratificacionCerrada.nro_cuenta || colaborador?.nro_cuenta,
        asignacion_familiar: Number(
          gratificacionCerrada.asignacion_familiar || 0,
        ),
        sueldos: [{ sueldo: Number(gratificacionCerrada.sueldo || 0) }],
      }
    : colaborador;

  const gratificacionEfectiva = usaRespaldo
    ? {
        otros_ingresos: Number(gratificacionCerrada.otros_ingresos || 0),
        meses_laborados: Number(gratificacionCerrada.meses_laborados || 0),
        otros_descuentos: Number(gratificacionCerrada.otros_descuentos || 0),
      }
    : gratificacion;

  const prestamosEfectivos = usaRespaldo
    ? [{ importe_cuota: Number(gratificacionCerrada.descuento_prestamos || 0) }]
    : prestamos;

  switch (tipoTabla) {
    case "principal":
      return (
        <FilaPrincipalGratificaciones
          index={index}
          colaborador={colaborador}
          semana_id={semana_id}
          gratificacion={gratificacion}
          prestamos={prestamos}
          gratificacionCerrada={gratificacionCerrada}
          handleColaboradorClick={handleColaboradorClick}
          onTotalesCalculados={onTotalesCalculados}
          isFinalizado={isFinalizado}
          selectDatosPdf={selectDatosPdf}
          setSelectDatosPdf={setSelectDatosPdf}
        />
      );

    case "validacion":
      return (
        <TbodyValidacionGratificaciones
          colaborador={colaboradorEfectivo}
          gratificacion={gratificacionEfectiva}
          prestamos={prestamosEfectivos}
          gratificacionCerrada={gratificacionCerrada}
          semana_id={semana_id}
          isFinalizado={isFinalizado}
          setSelectDatosText={setSelectDatosText}
        />
      );
    default:
      return null;
  }
};

export default FilaGratificacionesColaborador;
