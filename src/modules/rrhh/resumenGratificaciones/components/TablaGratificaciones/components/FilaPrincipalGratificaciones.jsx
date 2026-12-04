import { useEffect, useRef, useState } from "react";
import { Input } from "@nextui-org/react";
import axios from "axios";
import { toast } from "sonner";
import { tdClass, tdLastClass, tdNameClass, renderMoney } from "./tableHelpers";
import { onInputNumber, onInputPrice } from "../../../../../../assets/onInputs";
import formatDate from "../../../../../../hooks/FormatDate";
import { API } from "../../../../../../utils/api";
import config from "../../../../../../utils/getToken";
import { handleAxiosError } from "../../../../../../utils/handleAxiosError";

const formatNegativeMoney = (amount) => {
  const num = Math.abs(Number(amount || 0));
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
  onTotalesCalculados,
  isFinalizado,
}) => {
  const [otrosIngresos, setOtrosIngresos] = useState(
    gratificacion?.otros_ingresos ? String(gratificacion.otros_ingresos) : "",
  );
  const [mesesLaborados, setMesesLaborados] = useState(
    gratificacion?.meses_laborados != null
      ? String(gratificacion.meses_laborados)
      : "",
  );
  const [otrosDescuentos, setOtrosDescuentos] = useState(
    gratificacion?.otros_descuentos
      ? String(gratificacion.otros_descuentos)
      : "",
  );

  // Guarda la última versión persistida para evitar peticiones innecesarias en onBlur
  const lastSavedRef = useRef({
    otros_ingresos: Number(gratificacion?.otros_ingresos || 0),
    meses_laborados: Number(gratificacion?.meses_laborados || 0),
    otros_descuentos: Number(gratificacion?.otros_descuentos || 0),
  });

  useEffect(() => {
    const ingr = gratificacion?.otros_ingresos
      ? String(gratificacion.otros_ingresos)
      : "";
    const meses =
      gratificacion?.meses_laborados != null
        ? String(gratificacion.meses_laborados)
        : "";
    const desc = gratificacion?.otros_descuentos
      ? String(gratificacion.otros_descuentos)
      : "";

    setOtrosIngresos(ingr);
    setMesesLaborados(meses);
    setOtrosDescuentos(desc);

    lastSavedRef.current = {
      otros_ingresos: Number(gratificacion?.otros_ingresos || 0),
      meses_laborados: Number(gratificacion?.meses_laborados || 0),
      otros_descuentos: Number(gratificacion?.otros_descuentos || 0),
    };
  }, [gratificacion]);

  // Datos base del colaborador
  const numeroOrden = String(index + 1).padStart(3, "0");
  const sueldo = Number(
    colaborador?.sueldos?.[0]?.sueldo ??
      colaborador?.sueldos?.[0]?.monto ??
      colaborador?.sueldo ??
      0,
  );
  const asigFam = Number(colaborador?.asignacion_familiar || 0);
  const otrosIngrNum = Number(otrosIngresos || 0);

  // Cálculos de Gratificación (Pequeña Empresa = 50% por 6 meses)
  const computable = sueldo + asigFam + otrosIngrNum;
  const mesesNum = Math.min(Math.max(Number(mesesLaborados || 0), 0), 6);
  const diasLaborados = mesesNum * 30;

  const bruto = (computable / 2) * (mesesNum / 6);
  const bonif9 = bruto * 0.09;

  const descuentosPrestamo = prestamos.reduce(
    (acc, pago) => acc + Number(pago.importe_cuota || 0),
    0,
  );
  const otrosDescuentosNum = Number(otrosDescuentos || 0);

  const neta = bruto + bonif9 - descuentosPrestamo - otrosDescuentosNum;

  // Reportar totales al padre (TablaGratificaciones)
  useEffect(() => {
    if (onTotalesCalculados && colaborador?.id) {
      onTotalesCalculados(colaborador.id, {
        sueldo,
        asigFam,
        otrosIngresos: otrosIngrNum,
        computable,
        bruto,
        bonif9,
        descuentosPrestamo,
        otrosDescuentos: otrosDescuentosNum,
        neta,
      });
    }
  }, [
    colaborador?.id,
    sueldo,
    asigFam,
    otrosIngrNum,
    computable,
    bruto,
    bonif9,
    descuentosPrestamo,
    otrosDescuentosNum,
    neta,
  ]);

  // Guardar en backend al salir de cualquiera de los 3 inputs
  const handleSaveGratificacion = () => {
    if (isFinalizado || !semana_id || !colaborador?.id) return;

    const payload = {
      otros_ingresos: Number(otrosIngresos || 0),
      meses_laborados: Math.min(Math.max(Number(mesesLaborados || 0), 0), 6),
      otros_descuentos: Number(otrosDescuentos || 0),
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
      .then(() => {
        toast.success("Datos guardados", { id: toastId });
        lastSavedRef.current = payload;
      })
      .catch((err) => {
        toast.dismiss(toastId);
        handleAxiosError(err);
      });
  };

  const fechaIngreso = colaborador?.contratos?.[0]?.fecha_inicio || "-";

  const editableInputClass = {
    inputWrapper:
      "min-h-[26px] h-[26px] px-1.5 bg-transparent shadow-none border border-amber-400 hover:bg-amber-100/70 data-[hover=true]:border-amber-500 data-[focus=true]:bg-white data-[focus=true]:shadow-sm data-[focus=true]:border-amber-500 transition-all rounded-md",
    input: "text-[10px] text-center text-slate-800 font-semibold",
  };

  return (
    <tr className="hover:bg-blue-50/50 transition-colors group h-[38px] border-b border-slate-200">
      {/* 1. N° */}
      <td className={`${tdClass} font-semibold text-slate-700`}>
        {numeroOrden}
      </td>

      {/* 2. REGIMEN LABORAL */}
      <td className={`${tdClass} whitespace-nowrap`}>PEQUEÑA EMPRESA</td>

      {/* 3. DOC. */}
      <td className={tdClass}>{colaborador?.dni_colaborador || "-"}</td>

      {/* 4. APELLIDOS Y NOMBRES */}
      <td className={`${tdNameClass} whitespace-nowrap`}>
        <span className="text-slate-800 font-medium uppercase">
          {colaborador?.apellidos_colaborador} {colaborador?.nombre_colaborador}
        </span>
      </td>

      {/* 5. CARGO */}
      <td className={`${tdClass} whitespace-nowrap uppercase`}>
        {colaborador?.cargo_laboral?.cargo || "-"}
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
          isDisabled={isFinalizado}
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
          isDisabled={isFinalizado}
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
          isDisabled={isFinalizado}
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
      <td className={`${tdClass} uppercase`}>{colaborador?.bco || "-"}</td>

      {/* 19. N° CUENTA */}
      <td className={`${tdLastClass} whitespace-nowrap`}>
        {colaborador?.nro_cuenta || "-"}
      </td>
    </tr>
  );
};

export default FilaPrincipalGratificaciones;
