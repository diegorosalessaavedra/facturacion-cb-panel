import React, { useEffect, useState } from "react";
import { Checkbox } from "@nextui-org/react";
import config from "../../../../../../utils/getToken";
import { API } from "../../../../../../utils/api";
import axios from "axios";
import { toast } from "sonner";
import { handleAxiosError } from "../../../../../../utils/handleAxiosError";

const toNumber = (value) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
};

const round2 = (value) =>
  Math.round((toNumber(value) + Number.EPSILON) * 100) / 100;

const TbodyValidacionGratificaciones = ({
  colaborador,
  semana_id,
  gratificacion,
  prestamos = [],
  gratificacionCerrada = null,
  isFinalizado = false,
  setSelectDatosText,
}) => {
  const [dataValidacionTxt, setDataValidacionTxt] = useState(null);
  const [isValidado, setIsValidado] = useState(false);
  const [isPagoMasivo, setIsPagoMasivo] = useState(false);

  const tdClass = "border-b border-slate-200 p-2 text-center h-[38px] bg-white";

  const usaRespaldo = Boolean(isFinalizado && gratificacionCerrada);
  const existeGratificacion = usaRespaldo || Boolean(gratificacion?.id);

  // Congela los datos personales y bancarios del colaborador para el TXT BCP cuando está cerrada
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
      }
    : colaborador;

  // Cálculos de Gratificación (priorizan gratificacionCerrada.neta si la semana está cerrada)
  const sueldo = toNumber(
    colaborador?.sueldos?.[0]?.sueldo ??
      colaborador?.sueldos?.[0]?.monto ??
      colaborador?.sueldo ??
      0,
  );
  const asigFam = toNumber(colaborador?.asignacion_familiar);
  const otrosIngresos = toNumber(gratificacion?.otros_ingresos);

  const computable = round2(sueldo + asigFam + otrosIngresos);
  const mesesNum = Math.min(
    Math.max(toNumber(gratificacion?.meses_laborados), 0),
    6,
  );

  const bruto = round2((computable / 2) * (mesesNum / 6));
  const bonif9 = round2(bruto * 0.09);

  const descuentosPrestamo = round2(
    (prestamos || []).reduce(
      (acc, pago) => acc + toNumber(pago.importe_cuota),
      0,
    ),
  );
  const otrosDescuentos = toNumber(gratificacion?.otros_descuentos);

  const neta = usaRespaldo
    ? round2(gratificacionCerrada.neta)
    : round2(bruto + bonif9 - descuentosPrestamo - otrosDescuentos);

  const actualizarArregloGlobal = (estadoMasivo, datosValidacion) => {
    if (!setSelectDatosText || !colaboradorEfectivo?.id) return;

    const datosNormalizados = datosValidacion
      ? {
          ...datosValidacion,
          monto: usaRespaldo ? neta : round2(datosValidacion.monto ?? neta),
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
  }, [semana_id, colaborador?.id, gratificacion?.id]);

  // Mantiene sincronizado selectDatosText si la semana se cierra o cambia el respaldo cargado
  useEffect(() => {
    if (!dataValidacionTxt) return;
    actualizarArregloGlobal(isPagoMasivo, dataValidacionTxt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usaRespaldo, neta, gratificacionCerrada?.id]);

  // Si la neta cambia en vivo mientras ya estaba validado o en pago masivo, sincroniza el monto automáticamente
  useEffect(() => {
    if (
      !existeGratificacion ||
      !dataValidacionTxt?.id ||
      isFinalizado ||
      usaRespaldo ||
      (!isValidado && !isPagoMasivo)
    ) {
      return;
    }

    if (round2(dataValidacionTxt.monto) === neta) return;

    const url = `${API}/validacion-planilla-txt/${dataValidacionTxt.id}`;
    axios
      .patch(
        url,
        {
          validacion: isValidado,
          enviar_pago_masivo: isPagoMasivo,
          monto: neta,
        },
        config,
      )
      .then((res) => {
        const updatedValidacion = res.data.validacionTxt || {
          ...dataValidacionTxt,
          monto: neta,
        };
        setDataValidacionTxt(updatedValidacion);
        actualizarArregloGlobal(
          updatedValidacion.enviar_pago_masivo,
          updatedValidacion,
        );
      })
      .catch((err) => console.error("Error sincronizando monto TXT:", err));
  }, [neta, existeGratificacion, isFinalizado, usaRespaldo]);

  const handlePatch = (nuevoValidacion, nuevoPagoMasivo) => {
    if (!existeGratificacion) {
      toast.error(
        "Primero debes guardar los datos de gratificación de este colaborador.",
      );
      return;
    }

    if (!dataValidacionTxt?.id) {
      toast.error("Error: No existe el registro base de validación.");
      return;
    }

    const url = `${API}/validacion-planilla-txt/${dataValidacionTxt.id}`;

    const payload = {
      validacion: nuevoValidacion,
      enviar_pago_masivo: nuevoPagoMasivo,
      monto: neta,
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

  const isCheckboxDisabled = !dataValidacionTxt || !existeGratificacion;

  return (
    <tr className="hover:bg-blue-50/50 transition-colors group">
      <td className={`border-r border-slate-200 ${tdClass}`}>
        <div className="flex w-full justify-center">
          <Checkbox
            color="success"
            size="sm"
            isSelected={isValidado}
            onValueChange={onChangeValidado}
            isDisabled={isCheckboxDisabled}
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
            isDisabled={isCheckboxDisabled}
            classNames={{
              wrapper: "m-0 rounded-full border-2 border-green-500",
            }}
          />
        </div>
      </td>
    </tr>
  );
};

export default TbodyValidacionGratificaciones;
