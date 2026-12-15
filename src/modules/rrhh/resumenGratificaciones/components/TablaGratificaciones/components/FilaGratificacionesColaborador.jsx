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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!semana_id || !colaborador?.id || !mes_id) return;
    let isMounted = true;
    setLoading(true);

    const urlGratificacion = `${API}/gratificaciones-colaborador/${semana_id}/${colaborador.id}`;
    const urlPrestamos = `${API}/prestamos/mes/${mes_id}/${colaborador.id}`;

    Promise.all([
      axios.get(urlGratificacion, config).catch(() => ({ data: {} })),
      axios.get(urlPrestamos, config).catch(() => ({ data: {} })),
    ]).then(([resGratificacion, resPrestamos]) => {
      if (isMounted) {
        setGratificacion(resGratificacion.data?.gratificacion || null);
        setPrestamos(resPrestamos.data?.pago_encontrados || []);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [semana_id, colaborador?.id, mes_id, isOpen]);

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

  switch (tipoTabla) {
    case "principal":
      return (
        <FilaPrincipalGratificaciones
          index={index}
          colaborador={colaborador}
          semana_id={semana_id}
          gratificacion={gratificacion}
          prestamos={prestamos}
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
          colaborador={colaborador}
          gratificacion={gratificacion}
          prestamos={prestamos}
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
