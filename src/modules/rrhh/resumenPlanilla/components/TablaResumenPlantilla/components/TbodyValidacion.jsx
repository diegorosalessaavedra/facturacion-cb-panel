import React, { useEffect, useState } from "react";
import { Checkbox } from "@nextui-org/react";
import config from "../../../../../../utils/getToken";
import { API } from "../../../../../../utils/api";
import axios from "axios";
import { toast } from "sonner";
import { handleAxiosError } from "../../../../../../utils/handleAxiosError";

const round2 = (value) => {
  const num = Number(value || 0);
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
};

const TbodyValidacion = ({
  colaborador,
  semana_id,
  totalSemanas,
  totales,
  prestamos = [],
  semanaCerrada = null,
  isFinalizado = false,
  setSelectDatosText,
  tardanza,
  periodo5ta,
}) => {
  const [dataValidacionTxt, setDataValidacionTxt] = useState(null);
  const [isValidado, setIsValidado] = useState(false);
  const [isPagoMasivo, setIsPagoMasivo] = useState(false);

  const tdClass = "border-b border-slate-200 p-2 text-center h-[38px] bg-white";

  const usaSemanaCerrada = Boolean(isFinalizado && semanaCerrada);

  // Congela los datos bancarios y personales del colaborador para el TXT BCP si la semana está cerrada
  const colaboradorEfectivo = usaSemanaCerrada
    ? {
        ...colaborador,
        empresa: semanaCerrada.empresa || colaborador?.empresa,
        regimen: semanaCerrada.regimen || colaborador?.regimen,
        apellidos_colaborador:
          semanaCerrada.apellidos_colaborador ||
          colaborador?.apellidos_colaborador,
        nombre_colaborador:
          semanaCerrada.nombre_colaborador || colaborador?.nombre_colaborador,
        dni_colaborador:
          semanaCerrada.dni_colaborador || colaborador?.dni_colaborador,
        bco: semanaCerrada.bco || colaborador?.bco,
        nro_cuenta: semanaCerrada.nro_cuenta || colaborador?.nro_cuenta,
      }
    : colaborador;

  const esAdministrativo =
    (usaSemanaCerrada
      ? semanaCerrada?.agrupacion_cargo
      : colaborador?.cargo_laboral?.agrupacion_cargo) === "ADMINISTRATIVOS";

  const salarioBruto = Number(totales?.salario_total || 0);
  const asigFamiliar = Number(colaborador?.asignacion_familiar || 0);

  const pensionEncontrada = [
    colaborador?.afp_integra,
    colaborador?.afp_prima,
    colaborador?.afp_horizonte,
    colaborador?.afp_profuturo,
    colaborador?.afp_habitat,
    colaborador?.onp,
  ].find((monto) => Number(monto) > 0);

  const porcentajePension = Number(pensionEncontrada || 0);
  const divisorSemanas = Number(totalSemanas) > 0 ? Number(totalSemanas) : 4;

  const montoAsignacionFamiliar = esAdministrativo
    ? asigFamiliar / divisorSemanas
    : asigFamiliar / 4;

  const salarioAfp = salarioBruto + montoAsignacionFamiliar;
  const montoPension = (salarioAfp * porcentajePension) / 100;

  const descuentos = (prestamos || []).reduce(
    (acc, pago) => acc + Number(pago.importe_cuota || 0),
    0,
  );

  const descuentos_5ta =
    Number(periodo5ta?.retencion_5ta || 0) / divisorSemanas;
  const descuentos_tardanza = Number(tardanza || 0);

  // Prioriza el total congelado de SemanaCerrada y redondea siempre a 2 decimales
  const totalPorPagar = usaSemanaCerrada
    ? round2(semanaCerrada.total_pagar)
    : round2(
        salarioBruto +
          montoAsignacionFamiliar -
          montoPension -
          descuentos -
          descuentos_5ta -
          descuentos_tardanza,
      );

  const actualizarArregloGlobal = (estadoMasivo, datosValidacion) => {
    if (!setSelectDatosText || !colaboradorEfectivo?.id) return;

    const datosNormalizados = datosValidacion
      ? {
          ...datosValidacion,
          monto: usaSemanaCerrada
            ? totalPorPagar
            : round2(datosValidacion.monto ?? totalPorPagar),
        }
      : null;

    setSelectDatosText((prev) => {
      const prevArray = Array.isArray(prev) ? prev : [];

      if (estadoMasivo) {
        const existe = prevArray.some(
          (item) => item.colaborador.id === colaboradorEfectivo.id,
        );

        if (existe) {
          return prevArray.map((item) =>
            item.colaborador.id === colaboradorEfectivo.id
              ? {
                  dataValidacionTxt: datosNormalizados,
                  colaborador: colaboradorEfectivo,
                }
              : item,
          );
        }

        return [
          ...prevArray,
          {
            dataValidacionTxt: datosNormalizados,
            colaborador: colaboradorEfectivo,
          },
        ];
      }

      return prevArray.filter(
        (item) => item.colaborador.id !== colaboradorEfectivo.id,
      );
    });
  };

  useEffect(() => {
    if (!semana_id || !colaborador?.id) return;
    let isMounted = true;

    const urlValidacion = `${API}/validacion-planilla-txt/${semana_id}/${colaborador.id}`;
    axios
      .get(urlValidacion, config)
      .then((res) => {
        if (!isMounted) return;
        const validacionData = res.data.validacion;
        setDataValidacionTxt(validacionData);

        if (validacionData) {
          setIsValidado(validacionData.validacion);
          setIsPagoMasivo(validacionData.enviar_pago_masivo);

          actualizarArregloGlobal(
            validacionData.enviar_pago_masivo,
            validacionData,
          );
        }
      })
      .catch((err) => console.error("Error cargando validación txt:", err));

    return () => {
      isMounted = false;
    };
  }, [semana_id, colaborador?.id]);

  // Mantiene sincronizado selectDatosText si la semana se cierra o cambia el respaldo cargado
  useEffect(() => {
    if (!dataValidacionTxt) return;
    actualizarArregloGlobal(isPagoMasivo, dataValidacionTxt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usaSemanaCerrada, totalPorPagar, semanaCerrada?.id]);

  const handlePatch = (nuevoValidacion, nuevoPagoMasivo) => {
    if (!dataValidacionTxt?.id) {
      toast.error("Error: No existe el registro base de validación.");
      return;
    }

    const url = `${API}/validacion-planilla-txt/${dataValidacionTxt.id}`;

    const payload = {
      validacion: nuevoValidacion,
      enviar_pago_masivo: nuevoPagoMasivo,
      monto: totalPorPagar,
    };

    axios
      .patch(url, payload, config)
      .then((res) => {
        const updatedValidacion = res.data.validacionTxt;
        setDataValidacionTxt(updatedValidacion);

        setIsValidado(updatedValidacion.validacion);
        setIsPagoMasivo(updatedValidacion.enviar_pago_masivo);

        actualizarArregloGlobal(
          updatedValidacion.enviar_pago_masivo,
          updatedValidacion,
        );
      })
      .catch((err) => {
        handleAxiosError(err);
        setIsValidado(dataValidacionTxt.validacion);
        setIsPagoMasivo(dataValidacionTxt.enviar_pago_masivo);
      });
  };

  const onChangeValidado = (isSelected) => {
    setIsValidado(isSelected);
    handlePatch(isSelected, isPagoMasivo);
  };

  const onChangePagoMasivo = (isSelected) => {
    setIsPagoMasivo(isSelected);
    handlePatch(isValidado, isSelected);
  };

  return (
    <tr className="hover:bg-blue-50/50 transition-colors group">
      <td className={`border-r border-slate-200 ${tdClass}`}>
        <div className="flex w-full justify-center">
          <Checkbox
            color="success"
            size="sm"
            isSelected={isValidado}
            onValueChange={onChangeValidado}
            isDisabled={!dataValidacionTxt}
            classNames={{
              wrapper: "m-0 rounded-full border-2 border-green-500",
            }}
          />
        </div>
      </td>
      <td className={tdClass}>
        <div className="flex w-full justify-center">
          <Checkbox
            color="success"
            size="sm"
            isSelected={isPagoMasivo}
            onValueChange={onChangePagoMasivo}
            isDisabled={!dataValidacionTxt}
            classNames={{
              wrapper: "m-0 rounded-full border-2 border-green-500",
            }}
          />
        </div>
      </td>
    </tr>
  );
};

export default TbodyValidacion;
