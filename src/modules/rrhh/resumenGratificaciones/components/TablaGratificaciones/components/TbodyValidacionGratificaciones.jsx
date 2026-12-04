import React, { useEffect, useState } from "react";
import { Checkbox } from "@nextui-org/react";
import config from "../../../../../../utils/getToken";
import { API } from "../../../../../../utils/api";
import axios from "axios";
import { toast } from "sonner";
import { handleAxiosError } from "../../../../../../utils/handleAxiosError";

const TbodyValidacionGratificaciones = ({
  colaborador,
  semana_id,
  gratificacion,
  prestamos = [],
  isFinalizado,
  setSelectDatosText,
}) => {
  const [dataValidacionTxt, setDataValidacionTxt] = useState(null);
  const [isValidado, setIsValidado] = useState(false);
  const [isPagoMasivo, setIsPagoMasivo] = useState(false);

  const tdClass = "border-b border-slate-200 p-2 text-center h-[38px] bg-white";

  const existeGratificacion = Boolean(gratificacion?.id);

  const actualizarArregloGlobal = (estadoMasivo, datosValidacion) => {
    setSelectDatosText((prev) => {
      const prevArray = Array.isArray(prev) ? prev : [];

      if (estadoMasivo) {
        const existe = prevArray.some(
          (item) => item.colaborador.id === colaborador.id,
        );

        if (existe) {
          return prevArray.map((item) =>
            item.colaborador.id === colaborador.id
              ? { dataValidacionTxt: datosValidacion, colaborador }
              : item,
          );
        } else {
          return [
            ...prevArray,
            { dataValidacionTxt: datosValidacion, colaborador },
          ];
        }
      } else {
        return prevArray.filter(
          (item) => item.colaborador.id !== colaborador.id,
        );
      }
    });
  };

  useEffect(() => {
    if (!semana_id || !colaborador?.id) return;

    const urlValidacion = `${API}/validacion-planilla-txt/${semana_id}/${colaborador.id}`;
    axios
      .get(urlValidacion, config)
      .then((res) => {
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
  }, [semana_id, colaborador?.id]);

  // Cálculos de Gratificación (Pequeña Empresa = 50% por 6 meses)
  const sueldo = Number(
    colaborador?.sueldos?.[0]?.sueldo ??
      colaborador?.sueldos?.[0]?.monto ??
      colaborador?.sueldo ??
      0,
  );
  const asigFam = Number(colaborador?.asignacion_familiar || 0);
  const otrosIngresos = Number(gratificacion?.otros_ingresos || 0);

  const computable = sueldo + asigFam + otrosIngresos;
  const mesesNum = Math.min(
    Math.max(Number(gratificacion?.meses_laborados || 0), 0),
    6,
  );

  const bruto = (computable / 2) * (mesesNum / 6);
  const bonif9 = bruto * 0.09;

  const descuentosPrestamo = (prestamos || []).reduce(
    (acc, pago) => acc + Number(pago.importe_cuota || 0),
    0,
  );
  const otrosDescuentos = Number(gratificacion?.otros_descuentos || 0);

  const neta = Number(
    (bruto + bonif9 - descuentosPrestamo - otrosDescuentos).toFixed(2),
  );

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
  console.log(dataValidacionTxt);

  const onChangeValidado = (isSelected) => {
    setIsValidado(isSelected);
    handlePatch(isSelected, isPagoMasivo);
  };

  const onChangePagoMasivo = (isSelected) => {
    setIsPagoMasivo(isSelected);
    handlePatch(isValidado, isSelected);
  };

  const isCheckboxDisabled =
    isFinalizado || !dataValidacionTxt || !existeGratificacion;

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
