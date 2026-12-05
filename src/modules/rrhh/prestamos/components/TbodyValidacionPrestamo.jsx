import React, { useEffect, useState } from "react";
import { Checkbox } from "@nextui-org/react";
import axios from "axios";
import config from "../../../../utils/getToken";
import { API } from "../../../../utils/api";
import { handleAxiosError } from "../../../../utils/handleAxiosError";

const TbodyValidacionPrestamo = ({
  prestamo,
  totalDesembolso,
  setSelectDatosText,
}) => {
  const [dataValidacionTxt, setDataValidacionTxt] = useState(null);
  const [isValidado, setIsValidado] = useState(false);
  const [isPagoMasivo, setIsPagoMasivo] = useState(false);
  const [loading, setLoading] = useState(false);

  const colaborador = prestamo?.colaborador;
  const colaboradorId = prestamo?.colaborador_id || colaborador?.id;

  const actualizarArregloGlobal = (estadoMasivo, datosValidacion) => {
    if (!setSelectDatosText) return;

    setSelectDatosText((prev) => {
      const prevArray = Array.isArray(prev) ? prev : [];

      if (estadoMasivo) {
        const nuevoItem = {
          prestamoId: prestamo.id,
          dataValidacionTxt: datosValidacion,
          colaborador,
        };

        const existe = prevArray.some(
          (item) => item.prestamoId === prestamo.id,
        );

        if (existe) {
          return prevArray.map((item) =>
            item.prestamoId === prestamo.id ? nuevoItem : item,
          );
        }
        return [...prevArray, nuevoItem];
      } else {
        return prevArray.filter((item) => item.prestamoId !== prestamo.id);
      }
    });
  };

  useEffect(() => {
    if (!prestamo?.id || !colaboradorId) return;
    let isMounted = true;

    const url = `${API}/descuento-txt/${prestamo.id}/${colaboradorId}`;

    axios
      .get(url, config)
      .then((res) => {
        if (!isMounted) return;
        const validacionData = res.data?.validacion || null;
        setDataValidacionTxt(validacionData);

        if (validacionData) {
          setIsValidado(Boolean(validacionData.validacion));
          setIsPagoMasivo(Boolean(validacionData.enviar_pago_masivo));
          actualizarArregloGlobal(
            Boolean(validacionData.enviar_pago_masivo),
            validacionData,
          );
        } else {
          setIsValidado(false);
          setIsPagoMasivo(false);
          actualizarArregloGlobal(false, null);
        }
      })
      .catch((err) =>
        console.error("Error cargando validación descuento:", err),
      );

    return () => {
      isMounted = false;
    };
  }, [prestamo?.id, colaboradorId]);

  const handleSave = (nuevoValidacion, nuevoPagoMasivo) => {
    if (!prestamo?.id || !colaboradorId) return;

    setLoading(true);
    const url = `${API}/descuento-txt/${prestamo.id}/${colaboradorId}`;

    const payload = {
      validacion: nuevoValidacion,
      enviar_pago_masivo: nuevoPagoMasivo,
      monto: Number(totalDesembolso || 0),
    };

    axios
      .put(url, payload, config)
      .then((res) => {
        const updatedValidacion = res.data?.validacionTxt;
        setDataValidacionTxt(updatedValidacion);

        setIsValidado(Boolean(updatedValidacion.validacion));
        setIsPagoMasivo(Boolean(updatedValidacion.enviar_pago_masivo));

        actualizarArregloGlobal(
          Boolean(updatedValidacion.enviar_pago_masivo),
          updatedValidacion,
        );
      })
      .catch((err) => {
        handleAxiosError(err);
        setIsValidado(Boolean(dataValidacionTxt?.validacion));
        setIsPagoMasivo(Boolean(dataValidacionTxt?.enviar_pago_masivo));
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const onChangeValidado = (isSelected) => {
    setIsValidado(isSelected);
    handleSave(isSelected, isPagoMasivo);
  };

  const onChangePagoMasivo = (isSelected) => {
    setIsPagoMasivo(isSelected);
    handleSave(isValidado, isSelected);
  };

  return (
    <tr className="h-[58px] border-b border-slate-200 last:border-none hover:bg-blue-50/50 transition-colors">
      <td className="border-r border-slate-200 p-2 text-center bg-white">
        <div className="flex w-full justify-center">
          <Checkbox
            color="success"
            size="sm"
            isSelected={isValidado}
            onValueChange={onChangeValidado}
            isDisabled={loading}
            classNames={{
              wrapper: "m-0 rounded-full border-2 border-green-500",
            }}
          />
        </div>
      </td>
      <td className="p-2 text-center bg-white">
        <div className="flex w-full justify-center">
          <Checkbox
            color="success"
            size="sm"
            isSelected={isPagoMasivo}
            onValueChange={onChangePagoMasivo}
            isDisabled={loading}
            classNames={{
              wrapper: "m-0 rounded-full border-2 border-green-500",
            }}
          />
        </div>
      </td>
    </tr>
  );
};

export default TbodyValidacionPrestamo;
