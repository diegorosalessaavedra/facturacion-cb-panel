import { useEffect, useRef, useState } from "react";
import { Tooltip, Chip, Input, Checkbox } from "@nextui-org/react";
import { tdClass, tdLastClass, tdNameClass, renderMoney } from "./tableHelpers";
import { toast } from "sonner";
import { handleAxiosError } from "../../../../../../utils/handleAxiosError";
import config from "../../../../../../utils/getToken";
import axios from "axios";
import { API } from "../../../../../../utils/api";
import { abreviarGrupo } from "../../../../../../utils/abreviarGrupo";

const FilaPrincipal = ({
  index = 0,
  colaborador,
  totales,
  prestamos = [],
  semanaCerrada = null,
  handleColaboradorClick,
  totalSemanas,
  onTotalesCalculados,
  periodo5ta,
  isFinalizado,
  isSelectedPdf = false,
  onTogglePdf,
}) => {
  const usaSemanaCerrada = Boolean(isFinalizado && semanaCerrada);

  const valorTardanzaOrigen = usaSemanaCerrada
    ? (semanaCerrada?.descuento_tardanza ?? 0)
    : (totales?.descuento_tardanza ?? 0);

  const [tardanza, setTardanza] = useState(valorTardanzaOrigen);
  const lastSavedValue = useRef(String(valorTardanzaOrigen));

  useEffect(() => {
    setTardanza(valorTardanzaOrigen);
    lastSavedValue.current = String(valorTardanzaOrigen);
  }, [valorTardanzaOrigen]);

  // Datos del colaborador (congelados si la semana está cerrada)
  const regimenMostrar = usaSemanaCerrada
    ? semanaCerrada?.regimen || colaborador?.regimen || "-"
    : colaborador?.regimen || "-";

  const nombreGrupo = usaSemanaCerrada
    ? semanaCerrada?.agrupacion_cargo ||
      colaborador?.cargo_laboral?.agrupacion_cargo ||
      "-"
    : colaborador?.cargo_laboral?.agrupacion_cargo || "-";

  const esAdministrativo = nombreGrupo === "ADMINISTRATIVOS";
  const chipBg = esAdministrativo
    ? "bg-purple-100 border-purple-200"
    : "bg-orange-100 border-orange-200";
  const chipText = esAdministrativo ? "text-purple-700" : "text-orange-700";

  const apellidosMostrar = usaSemanaCerrada
    ? semanaCerrada?.apellidos_colaborador || colaborador?.apellidos_colaborador
    : colaborador?.apellidos_colaborador;

  const nombresMostrar = usaSemanaCerrada
    ? semanaCerrada?.nombre_colaborador || colaborador?.nombre_colaborador
    : colaborador?.nombre_colaborador;

  const dniMostrar = usaSemanaCerrada
    ? semanaCerrada?.dni_colaborador || "-"
    : colaborador?.dni_colaborador || "-";

  const bcoMostrar = usaSemanaCerrada
    ? semanaCerrada?.bco || "-"
    : colaborador?.bco || "-";

  const cuentaMostrar = usaSemanaCerrada
    ? semanaCerrada?.nro_cuenta || "-"
    : colaborador?.nro_cuenta || "-";

  // Cálculos en vivo (solo usados si NO hay semana cerrada)
  const asigFamiliar = Number(colaborador?.asignacion_familiar || 0);
  const pensionEncontrada = [
    colaborador?.afp_integra,
    colaborador?.afp_prima,
    colaborador?.afp_horizonte,
    colaborador?.afp_profuturo,
    colaborador?.afp_habitat,
    colaborador?.onp,
  ].find((monto) => Number(monto) > 0);

  const divisorSemanas = Number(totalSemanas) > 0 ? Number(totalSemanas) : 4;

  // Montos efectivos (priorizan SemanaCerrada cuando está cerrada)
  const salarioBruto = usaSemanaCerrada
    ? Number(semanaCerrada?.ingreso_bruto || 0)
    : Number(totales?.salario_total || 0);

  const montoAsignacionFamiliar = usaSemanaCerrada
    ? Number(semanaCerrada?.asignacion_familiar || 0)
    : esAdministrativo
      ? asigFamiliar / divisorSemanas
      : asigFamiliar / 4;

  const porcentajePension = usaSemanaCerrada
    ? Number(semanaCerrada?.porcentaje_pension || 0)
    : Number(pensionEncontrada || 0);

  const salarioAfp = salarioBruto + montoAsignacionFamiliar;
  const montoPension = usaSemanaCerrada
    ? Number(semanaCerrada?.onp_afp || 0)
    : (salarioAfp * porcentajePension) / 100;

  const descuentos = usaSemanaCerrada
    ? Number(semanaCerrada?.descuento || 0)
    : prestamos.reduce((acc, pago) => acc + Number(pago.importe_cuota || 0), 0);

  const descuentos_5ta = usaSemanaCerrada
    ? Number(semanaCerrada?.descuento_5ta || 0)
    : Number(periodo5ta?.retencion_5ta || 0) / divisorSemanas;

  const descuentos_tardanza = usaSemanaCerrada
    ? Number(semanaCerrada?.descuento_tardanza || 0)
    : Number(tardanza || 0);

  const totalPorPagar = usaSemanaCerrada
    ? Number(semanaCerrada?.total_pagar || 0)
    : salarioBruto +
      montoAsignacionFamiliar -
      montoPension -
      descuentos -
      descuentos_5ta -
      descuentos_tardanza;

  useEffect(() => {
    if (onTotalesCalculados) {
      onTotalesCalculados(colaborador.id, {
        bruto: salarioBruto,
        asigFam: montoAsignacionFamiliar,
        onpAfp: montoPension,
        descuentos,
        totalPagar: totalPorPagar,
        descuentos_5ta,
        descuentos_tardanza,
      });
    }
  }, [
    colaborador.id,
    salarioBruto,
    montoAsignacionFamiliar,
    montoPension,
    descuentos,
    descuentos_5ta,
    descuentos_tardanza,
    totalPorPagar,
  ]);

  const patchTotales = () => {
    if (isFinalizado || usaSemanaCerrada) return;

    if (!totales?.id) {
      toast.error("No hay datos en el tareo");
      return;
    }

    if (String(tardanza) === lastSavedValue.current) return;

    const endpoint = esAdministrativo
      ? "totales-asistencia-administrativo/tardanza"
      : "totales-asistencia-operativo/tardanza";

    const url = `${API}/${endpoint}/${totales.id}`;
    const payload = {
      descuento_tardanza: Number(tardanza || 0),
    };

    const toastId = toast.loading("Guardando descuento...");

    axios
      .patch(url, payload, config)
      .then(() => {
        toast.success("Descuento de tardanza actualizado", { id: toastId });
        lastSavedValue.current = String(tardanza);
      })
      .catch((err) => {
        toast.dismiss(toastId);
        handleAxiosError(err);
      });
  };

  return (
    <tr
      className={`hover:bg-blue-50/50 transition-colors group h-[38px] ${
        isSelectedPdf ? "bg-amber-50/40" : ""
      }`}
    >
      {/* CHECK PARA PDF MANIFIESTO */}
      <td className={tdClass}>
        <div className="flex justify-center items-center">
          <Checkbox
            size="sm"
            color="warning"
            aria-label={`Seleccionar a ${apellidosMostrar} para PDF`}
            isSelected={isSelectedPdf}
            onValueChange={(checked) =>
              onTogglePdf && onTogglePdf(colaborador, index, checked)
            }
            classNames={{ wrapper: "m-0" }}
          />
        </div>
      </td>

      <td className={tdClass}>{regimenMostrar}</td>
      <td className={tdClass}>
        <Chip
          size="sm"
          variant="flat"
          className="h-5 min-h-min"
          classNames={{
            base: chipBg,
            content: `font-bold text-[9px] px-2 ${chipText}`,
          }}
        >
          {abreviarGrupo(nombreGrupo)}
        </Chip>
      </td>
      <td className={tdNameClass}>
        <Tooltip
          content="Ver tareo de asistencias"
          placement="right"
          delay={300}
        >
          <span
            className="cursor-pointer text-slate-700 hover:text-amber-600 hover:underline transition-colors block w-full"
            onClick={() => handleColaboradorClick(colaborador.id)}
          >
            {apellidosMostrar} {nombresMostrar}
          </span>
        </Tooltip>
      </td>
      <td className={tdClass}>{dniMostrar}</td>
      <td className={tdClass}>{bcoMostrar}</td>
      <td className={tdClass}>{cuentaMostrar}</td>
      <td className={tdClass}>
        {usaSemanaCerrada || totales?.salario_total
          ? renderMoney(salarioBruto)
          : "-"}
      </td>
      <td className={tdClass}>{renderMoney(montoAsignacionFamiliar)}</td>
      <td className={tdClass}>
        <Tooltip
          content={`${porcentajePension}% de pensión`}
          placement="top"
          delay={300}
        >
          <div className="w-full cursor-help">{renderMoney(montoPension)}</div>
        </Tooltip>
      </td>
      <td className={tdClass}>{renderMoney(descuentos_5ta)}</td>
      <td className={tdClass}>{renderMoney(descuentos)}</td>
      <td className={`${tdClass} max-w-[120px]`}>
        <Input
          isDisabled={isFinalizado || usaSemanaCerrada || !totales?.id}
          type="text"
          placeholder="0"
          value={String(usaSemanaCerrada ? descuentos_tardanza : tardanza)}
          onChange={(e) => setTardanza(e.target.value)}
          onBlur={patchTotales}
          size="sm"
          startContent={<span className="text-slate-400">S/</span>}
          classNames={{
            inputWrapper:
              "min-h-[25px] h-[25px] px-2 bg-transparent shadow-none hover:bg-slate-100 data-[focus=true]:bg-white data-[focus=true]:shadow-sm data-[focus=true]:border-slate-300 transition-all border border-transparent rounded-md",
            input: "text-[10px] text-center text-slate-700 font-semibold",
          }}
        />
      </td>
      <td className={tdLastClass}>{renderMoney(totalPorPagar)}</td>
    </tr>
  );
};

export default FilaPrincipal;
