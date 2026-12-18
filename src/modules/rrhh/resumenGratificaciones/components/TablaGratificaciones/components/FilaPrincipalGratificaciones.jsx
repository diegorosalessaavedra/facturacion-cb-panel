import { useEffect, useRef, useState } from "react";
import { Checkbox, Input } from "@nextui-org/react";
import axios from "axios";
import { toast } from "sonner";
import { tdClass, tdLastClass, tdNameClass, renderMoney } from "./tableHelpers";
import { onInputNumber, onInputPrice } from "../../../../../../assets/onInputs";
import formatDate from "../../../../../../hooks/FormatDate";
import { API } from "../../../../../../utils/api";
import config from "../../../../../../utils/getToken";
import { handleAxiosError } from "../../../../../../utils/handleAxiosError";

const toNumber = (value) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
};

const round2 = (value) =>
  Math.round((toNumber(value) + Number.EPSILON) * 100) / 100;

const formatNegativeMoney = (amount) => {
  const num = Math.abs(toNumber(amount));
  if (num === 0) return "";
  return `-S/ ${num.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const FilaPrincipalGratificaciones = ({
  index = 0,
  colaborador,
  semana_id,
  gratificacion,
  prestamos = [],
  gratificacionCerrada = null,
  onTotalesCalculados,
  isFinalizado,
  selectDatosPdf = [],
  setSelectDatosPdf,
}) => {
  const usaRespaldo = Boolean(isFinalizado && gratificacionCerrada);
  const origenEditable = usaRespaldo ? gratificacionCerrada : gratificacion;

  const [otrosIngresos, setOtrosIngresos] = useState(
    toNumber(origenEditable?.otros_ingresos) > 0
      ? String(origenEditable.otros_ingresos)
      : "",
  );
  const [mesesLaborados, setMesesLaborados] = useState(
    origenEditable?.meses_laborados != null
      ? String(origenEditable.meses_laborados)
      : "",
  );
  const [otrosDescuentos, setOtrosDescuentos] = useState(
    toNumber(origenEditable?.otros_descuentos) > 0
      ? String(origenEditable.otros_descuentos)
      : "",
  );

  // Guarda la última versión persistida para evitar peticiones innecesarias en onBlur
  const lastSavedRef = useRef({
    otros_ingresos: toNumber(origenEditable?.otros_ingresos),
    meses_laborados: toNumber(origenEditable?.meses_laborados),
    otros_descuentos: toNumber(origenEditable?.otros_descuentos),
  });

  useEffect(() => {
    const ingr =
      toNumber(origenEditable?.otros_ingresos) > 0
        ? String(origenEditable.otros_ingresos)
        : "";
    const meses =
      origenEditable?.meses_laborados != null
        ? String(origenEditable.meses_laborados)
        : "";
    const desc =
      toNumber(origenEditable?.otros_descuentos) > 0
        ? String(origenEditable.otros_descuentos)
        : "";

    setOtrosIngresos(ingr);
    setMesesLaborados(meses);
    setOtrosDescuentos(desc);

    lastSavedRef.current = {
      otros_ingresos: toNumber(origenEditable?.otros_ingresos),
      meses_laborados: toNumber(origenEditable?.meses_laborados),
      otros_descuentos: toNumber(origenEditable?.otros_descuentos),
    };
  }, [
    usaRespaldo,
    origenEditable?.id,
    origenEditable?.otros_ingresos,
    origenEditable?.meses_laborados,
    origenEditable?.otros_descuentos,
  ]);

  // Datos base del colaborador (congelados si la semana está cerrada)
  const numeroOrden = String(index + 1).padStart(3, "0");

  const dniMostrar = usaRespaldo
    ? gratificacionCerrada.dni_colaborador || "-"
    : colaborador?.dni_colaborador || "-";

  const apellidosMostrar = usaRespaldo
    ? gratificacionCerrada.apellidos_colaborador ||
      colaborador?.apellidos_colaborador
    : colaborador?.apellidos_colaborador;

  const nombresMostrar = usaRespaldo
    ? gratificacionCerrada.nombre_colaborador || colaborador?.nombre_colaborador
    : colaborador?.nombre_colaborador;

  const cargoMostrar = usaRespaldo
    ? gratificacionCerrada.cargo || colaborador?.cargo_laboral?.cargo || "-"
    : colaborador?.cargo_laboral?.cargo || "-";

  const bcoMostrar = usaRespaldo
    ? gratificacionCerrada.bco || "-"
    : colaborador?.bco || "-";

  const cuentaMostrar = usaRespaldo
    ? gratificacionCerrada.nro_cuenta || "-"
    : colaborador?.nro_cuenta || "-";

  const fechaIngreso = usaRespaldo
    ? gratificacionCerrada.fecha_ingreso || "-"
    : colaborador?.contratos?.[0]?.fecha_inicio || "-";

  const sueldo = usaRespaldo
    ? toNumber(gratificacionCerrada.sueldo)
    : toNumber(
        colaborador?.sueldos?.[0]?.sueldo ??
          colaborador?.sueldos?.[0]?.monto ??
          colaborador?.sueldo ??
          0,
      );

  const asigFam = usaRespaldo
    ? toNumber(gratificacionCerrada.asignacion_familiar)
    : toNumber(colaborador?.asignacion_familiar);

  const otrosIngrNum = usaRespaldo
    ? toNumber(gratificacionCerrada.otros_ingresos)
    : toNumber(otrosIngresos);

  // Cálculos de Gratificación (priorizan respaldo congelado si la semana está cerrada)
  const computable = usaRespaldo
    ? toNumber(gratificacionCerrada.computable)
    : round2(sueldo + asigFam + otrosIngrNum);

  const mesesNum = usaRespaldo
    ? toNumber(gratificacionCerrada.meses_laborados)
    : Math.min(Math.max(toNumber(mesesLaborados), 0), 6);

  const diasLaborados = usaRespaldo
    ? toNumber(gratificacionCerrada.dias_laborados)
    : mesesNum * 30;

  const bruto = usaRespaldo
    ? toNumber(gratificacionCerrada.bruto)
    : round2((computable / 2) * (mesesNum / 6));

  const bonif9 = usaRespaldo
    ? toNumber(gratificacionCerrada.bonif_9)
    : round2(bruto * 0.09);

  const descuentosPrestamo = usaRespaldo
    ? toNumber(gratificacionCerrada.descuento_prestamos)
    : round2(
        prestamos.reduce((acc, pago) => acc + toNumber(pago.importe_cuota), 0),
      );

  const otrosDescuentosNum = usaRespaldo
    ? toNumber(gratificacionCerrada.otros_descuentos)
    : toNumber(otrosDescuentos);

  const neta = usaRespaldo
    ? toNumber(gratificacionCerrada.neta)
    : round2(bruto + bonif9 - descuentosPrestamo - otrosDescuentosNum);

  // Datos del colaborador congelados para el PDF Manifiesto seleccionado
  const colaboradorPdf = usaRespaldo
    ? {
        ...colaborador,
        empresa: gratificacionCerrada.empresa || colaborador?.empresa,
        regimen: gratificacionCerrada.regimen || colaborador?.regimen,
        apellidos_colaborador: apellidosMostrar,
        nombre_colaborador: nombresMostrar,
        dni_colaborador: dniMostrar,
        bco: bcoMostrar,
        nro_cuenta: cuentaMostrar,
        cargo_laboral: {
          ...(colaborador?.cargo_laboral || {}),
          cargo: cargoMostrar,
        },
      }
    : colaborador;

  const isSelectedPdf = selectDatosPdf.some(
    (item) => item.colaborador?.id === colaborador?.id,
  );

  const construirDatosFilaPdf = () => ({
    orden: index,
    colaborador: colaboradorPdf,
    fechaIngreso,
    sueldo,
    asigFam,
    otrosIngresos: otrosIngrNum,
    computable,
    mesesLaborados: mesesNum,
    diasLaborados,
    bruto,
    bonif9,
    descuentosPrestamo,
    otrosDescuentos: otrosDescuentosNum,
    neta,
  });

  const handleTogglePdf = (isSelected) => {
    if (!setSelectDatosPdf || !colaborador?.id) return;

    setSelectDatosPdf((prev) => {
      const prevArray = Array.isArray(prev) ? prev : [];

      if (isSelected) {
        const datosFila = construirDatosFilaPdf();
        const existe = prevArray.some(
          (item) => item.colaborador?.id === colaborador.id,
        );

        if (existe) {
          return prevArray.map((item) =>
            item.colaborador?.id === colaborador.id ? datosFila : item,
          );
        }
        return [...prevArray, datosFila];
      }

      return prevArray.filter(
        (item) => item.colaborador?.id !== colaborador.id,
      );
    });
  };

  // Reportar totales al padre (TablaGratificaciones)
  useEffect(() => {
    if (onTotalesCalculados && colaborador?.id) {
      onTotalesCalculados(colaborador.id, {
        fechaIngreso,
        sueldo,
        asigFam,
        otrosIngresos: otrosIngrNum,
        computable,
        mesesLaborados: mesesNum,
        diasLaborados,
        bruto,
        bonif9,
        descuentosPrestamo,
        otrosDescuentos: otrosDescuentosNum,
        neta,
      });
    }
  }, [
    colaborador?.id,
    fechaIngreso,
    sueldo,
    asigFam,
    otrosIngrNum,
    computable,
    mesesNum,
    diasLaborados,
    bruto,
    bonif9,
    descuentosPrestamo,
    otrosDescuentosNum,
    neta,
  ]);

  // Si la fila está marcada para PDF y cambian sus cálculos, actualiza selectDatosPdf automáticamente
  useEffect(() => {
    if (!setSelectDatosPdf || !colaborador?.id) return;

    setSelectDatosPdf((prev) => {
      const prevArray = Array.isArray(prev) ? prev : [];
      const existente = prevArray.find(
        (item) => item.colaborador?.id === colaborador.id,
      );
      if (!existente) return prev;

      const cambio =
        existente.orden !== index ||
        existente.fechaIngreso !== fechaIngreso ||
        existente.sueldo !== sueldo ||
        existente.asigFam !== asigFam ||
        existente.otrosIngresos !== otrosIngrNum ||
        existente.computable !== computable ||
        existente.mesesLaborados !== mesesNum ||
        existente.diasLaborados !== diasLaborados ||
        existente.bruto !== bruto ||
        existente.bonif9 !== bonif9 ||
        existente.descuentosPrestamo !== descuentosPrestamo ||
        existente.otrosDescuentos !== otrosDescuentosNum ||
        existente.neta !== neta;

      if (!cambio) return prev;

      const datosActualizados = construirDatosFilaPdf();
      return prevArray.map((item) =>
        item.colaborador?.id === colaborador.id ? datosActualizados : item,
      );
    });
  }, [
    index,
    colaborador?.id,
    fechaIngreso,
    sueldo,
    asigFam,
    otrosIngrNum,
    computable,
    mesesNum,
    diasLaborados,
    bruto,
    bonif9,
    descuentosPrestamo,
    otrosDescuentosNum,
    neta,
  ]);

  // Guardar en backend al salir de cualquiera de los 3 inputs
  const handleSaveGratificacion = () => {
    if (isFinalizado || usaRespaldo || !semana_id || !colaborador?.id) return;

    const payload = {
      otros_ingresos: toNumber(otrosIngresos),
      meses_laborados: Math.min(Math.max(toNumber(mesesLaborados), 0), 6),
      otros_descuentos: toNumber(otrosDescuentos),
    };

    const sinCambios =
      payload.otros_ingresos === lastSavedRef.current.otros_ingresos &&
      payload.meses_laborados === lastSavedRef.current.meses_laborados &&
      payload.otros_descuentos === lastSavedRef.current.otros_descuentos;

    if (sinCambios) return;

    const url = `${API}/gratificaciones-colaborador/${semana_id}/${colaborador.id}`;
    const toastId = toast.loading("Guardando gratificación...");

    axios
      .put(url, payload, config)
      .then((res) => {
        toast.success("Datos guardados", { id: toastId });
        lastSavedRef.current = payload;

        const gratificacionActualizada = res.data?.gratificacion || {
          ...(gratificacion || {}),
          ...payload,
          id: gratificacion?.id || res.data?.id || true,
        };

        // Notificar a la instancia de validación del mismo colaborador
        window.dispatchEvent(
          new CustomEvent("gratificacion-actualizada", {
            detail: {
              semana_id: Number(semana_id),
              colaborador_id: colaborador.id,
              gratificacion: gratificacionActualizada,
              neta,
            },
          }),
        );
      })
      .catch((err) => {
        toast.dismiss(toastId);
        handleAxiosError(err);
      });
  };

  const editableInputClass = {
    inputWrapper:
      "min-h-[26px] h-[26px] px-1.5 bg-transparent shadow-none border border-amber-400 hover:bg-amber-100/70 data-[hover=true]:border-amber-500 data-[focus=true]:bg-white data-[focus=true]:shadow-sm data-[focus=true]:border-amber-500 transition-all rounded-md",
    input: "text-[10px] text-center text-slate-800 font-semibold",
  };

  return (
    <tr
      className={`hover:bg-blue-50/50 transition-colors group h-[38px] border-b border-slate-200 ${
        isSelectedPdf ? "bg-amber-50/40" : ""
      }`}
    >
      {/* 0. CHECK PARA PDF MANIFIESTO */}
      <td className={tdClass}>
        <div className="flex justify-center items-center">
          <Checkbox
            size="sm"
            color="warning"
            aria-label={`Seleccionar a ${apellidosMostrar} para PDF`}
            isSelected={isSelectedPdf}
            onValueChange={handleTogglePdf}
            classNames={{ wrapper: "m-0" }}
          />
        </div>
      </td>

      {/* 1. N° */}
      <td className={`${tdClass} font-semibold text-slate-700`}>
        {numeroOrden}
      </td>

      {/* 2. REGIMEN LABORAL */}
      <td className={`${tdClass} whitespace-nowrap`}>PEQUEÑA EMPRESA</td>

      {/* 3. DOC. */}
      <td className={tdClass}>{dniMostrar}</td>

      {/* 4. APELLIDOS Y NOMBRES */}
      <td className={`${tdNameClass} whitespace-nowrap`}>
        <span className="text-slate-800 font-medium uppercase">
          {apellidosMostrar} {nombresMostrar}
        </span>
      </td>

      {/* 5. CARGO */}
      <td className={`${tdClass} whitespace-nowrap uppercase`}>
        {cargoMostrar}
      </td>

      {/* 6. FECHA DE INGRESO */}
      <td className={`${tdClass} whitespace-nowrap`}>
        {formatDate(fechaIngreso)}
      </td>

      {/* 7. SUELDO */}
      <td className={`${tdClass} text-right whitespace-nowrap`}>
        {renderMoney(sueldo)}
      </td>

      {/* 8. ASIG. FAM */}
      <td className={`${tdClass} text-right whitespace-nowrap`}>
        {asigFam > 0 ? renderMoney(asigFam) : ""}
      </td>

      {/* 9. OTROS INGR. (Editable) */}
      <td className={`${tdClass} bg-amber-50/80 max-w-[95px]`}>
        <Input
          isDisabled={isFinalizado || usaRespaldo}
          type="text"
          onInput={onInputPrice}
          placeholder="0.00"
          value={otrosIngresos}
          onChange={(e) => setOtrosIngresos(e.target.value)}
          onBlur={handleSaveGratificacion}
          size="sm"
          classNames={editableInputClass}
        />
      </td>

      {/* 10. COMPUTABLE */}
      <td className={`${tdClass} text-right font-semibold whitespace-nowrap`}>
        {renderMoney(computable)}
      </td>

      {/* 11. MESES LABORADOS (Editable) */}
      <td className={`${tdClass} bg-amber-50/80 max-w-[75px]`}>
        <Input
          isDisabled={isFinalizado || usaRespaldo}
          type="text"
          onInput={onInputNumber}
          placeholder="0"
          value={mesesLaborados}
          onChange={(e) => setMesesLaborados(e.target.value)}
          onBlur={handleSaveGratificacion}
          size="sm"
          classNames={editableInputClass}
        />
      </td>

      {/* 12. DIAS LABORADOS */}
      <td className={`${tdClass} font-medium`}>{diasLaborados}</td>

      {/* 13. (BRUTO) */}
      <td className={`${tdClass} text-right whitespace-nowrap`}>
        {renderMoney(bruto)}
      </td>

      {/* 14. BONIF. 9% */}
      <td className={`${tdClass} text-right whitespace-nowrap`}>
        {renderMoney(bonif9)}
      </td>

      {/* 15. DESCUENTOS POR PREST */}
      <td className={`${tdClass} text-right text-red-700 whitespace-nowrap`}>
        {formatNegativeMoney(descuentosPrestamo)}
      </td>

      {/* 16. OTROS DESCUENTOS (Editable) */}
      <td className={`${tdClass} bg-amber-50/80 max-w-[95px]`}>
        <Input
          isDisabled={isFinalizado || usaRespaldo}
          type="text"
          onInput={onInputPrice}
          placeholder="0.00"
          value={otrosDescuentos}
          onChange={(e) => setOtrosDescuentos(e.target.value)}
          onBlur={handleSaveGratificacion}
          size="sm"
          classNames={{
            ...editableInputClass,
            input: "text-[10px] text-center text-red-700 font-semibold",
          }}
        />
      </td>

      {/* 17. NETA */}
      <td
        className={`${tdClass} text-right font-extrabold text-slate-900 whitespace-nowrap`}
      >
        {renderMoney(neta)}
      </td>

      {/* 18. BANCO */}
      <td className={`${tdClass} uppercase`}>{bcoMostrar}</td>

      {/* 19. N° CUENTA */}
      <td className={`${tdLastClass} whitespace-nowrap`}>{cuentaMostrar}</td>
    </tr>
  );
};

export default FilaPrincipalGratificaciones;
