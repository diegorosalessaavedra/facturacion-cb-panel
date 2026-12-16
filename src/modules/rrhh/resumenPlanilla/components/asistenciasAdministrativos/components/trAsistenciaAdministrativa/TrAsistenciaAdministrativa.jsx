import React, { useState, useEffect, useRef } from "react";
import {
  Input,
  Select,
  SelectItem,
  useDisclosure,
  Tooltip,
} from "@nextui-org/react";
import {
  formatDateES,
  formatToPeruTime,
} from "../../../../../../../utils/formatDateTime";
import axios from "axios";
import config from "../../../../../../../utils/getToken";
import { toast } from "sonner";
import {
  onInputNumber,
  onInputPrice,
} from "../../../../../../../assets/onInputs";
import EditTimeModal from "./EditTimeModal";
import { handleAxiosError } from "../../../../../../../utils/handleAxiosError";

const formatTimeWithoutSeconds = (timeStr) => {
  if (!timeStr) return null;
  return timeStr.substring(0, 5);
};

const TrAsistenciaAdministrativa = ({
  dia,
  findColaborador,
  sueldoPorDia,
  sueldoFeriadoBruto,
  onDataUpdate,
  isFinalizado,
}) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const esFeriado = Boolean(dia?.bonificacion_feriado);
  const valorAsistenciaFeriadoDefault = esFeriado ? "SI" : "NO";

  const esLocador = findColaborador?.regimen === "LOCADORES";

const aplicarReglasTurno = (datos) => {
    const cantTurnos = Number(datos.turnos) || 0;
    const trabajo = cantTurnos > 0;
    const valorBono = Number(datos.bono) || 0;
    const valorOtros = Number(datos.otros) || 0;

    const valorImpHoras = Number(datos.importe_horas) || 0;
    const valorImpMinutos = Number(datos.importe_minutos) || 0;
    const basePlanilla = Number((sueldoPorDia * cantTurnos).toFixed(2));

    const feriadoSeleccionado =
      datos.asistencia_feriado ?? valorAsistenciaFeriadoDefault;
    const aplicaMontoFeriado = feriadoSeleccionado === "SI" && esFeriado;
    const feriadoCalculado =
      aplicaMontoFeriado && trabajo ? Number(sueldoFeriadoBruto.toFixed(2)) : 0;

    const salarioBase = trabajo
      ? basePlanilla + valorImpHoras + valorImpMinutos
      : 0;

    // valorOtros siempre suma, aunque turnos sea 0 o null
    const adicionalesBase =
      (trabajo ? feriadoCalculado + valorBono : 0) + valorOtros;

    const salarioFinal = esLocador
      ? Number((salarioBase + adicionalesBase).toFixed(2))
      : Number(salarioBase.toFixed(2));

    const adicionalesFinal = esLocador ? 0 : Number(adicionalesBase.toFixed(2));

    return {
      ...datos,
      asistencia_feriado: feriadoSeleccionado,
      total_planilla: trabajo ? basePlanilla : 0,
      feriados: feriadoCalculado,
      salario: salarioFinal,
      adicionales: adicionalesFinal,
    };
  };
  const [datosAsistencia, setDatosAsistencia] = useState(() =>
    aplicarReglasTurno({
      id: null,
      dia_planilla_id: dia?.id || null,
      semana_planilla_id:
        dia?.semana_plantilla_id || dia?.semana_planilla_id || null,
      colaborador_id: findColaborador?.id || null,
      asistencia_feriado: valorAsistenciaFeriadoDefault,
      goce_vacaciones: "NO",
      turno: "DIURNO",
      actividad_dia: "",
      hora_entrada: "",
      hora_salida: "",
      huellero_entrada: null,
      huellero_salida: null,
      tardanza_minutos: 0,
      total_horas_minutos: "",
      horas_enteras: "",
      minutos_enteros: "",
      turnos: 0,
      total_planilla: 0,
      hr_min_extra: "",
      importe_horas: 0.0,
      importe_minutos: 0.0,
      bono: 0.0,
      otros: 0.0,
      feriados: 0.0,
      salario: 0.0,
      adicionales: 0.0,
      estado: "PENDIENTE DE ENVIAR",
    }),
  );

  const onDataUpdateRef = useRef(onDataUpdate);
  useEffect(() => {
    onDataUpdateRef.current = onDataUpdate;
  }, [onDataUpdate]);

  const datosRef = useRef(datosAsistencia);
  useEffect(() => {
    datosRef.current = datosAsistencia;
    if (onDataUpdateRef.current) {
      onDataUpdateRef.current(datosAsistencia);
    }
  }, [datosAsistencia]);

  const saveSeqRef = useRef(0);

  const calcularTiempos = (entrada, salida) => {
    let tardanza_minutos = 0,
      horas_enteras = 0,
      minutos_enteros = 0,
      total_horas_minutos = "";
    if (entrada) {
      const [entHora, entMin] = entrada.split(":").map(Number);
      const refTotalMinutos = 9 * 60;
      const entTotalMinutos = entHora * 60 + entMin;
      tardanza_minutos = Math.max(0, entTotalMinutos - refTotalMinutos);

      if (salida) {
        const [salHora, salMin] = salida.split(":").map(Number);
        let diffMinutos = salHora * 60 + salMin - entTotalMinutos;
        if (diffMinutos < 0) diffMinutos += 24 * 60;
        diffMinutos = Math.max(0, diffMinutos - 60);
        horas_enteras = Math.floor(diffMinutos / 60);
        minutos_enteros = diffMinutos % 60;
        total_horas_minutos = `${String(horas_enteras).padStart(2, "0")}:${String(minutos_enteros).padStart(2, "0")}`;
      }
    }
    return {
      tardanza_minutos,
      total_horas_minutos,
      horas_enteras,
      minutos_enteros,
    };
  };

  const handleAsistencia = () => {
    if (!dia?.id || !findColaborador?.id) return;
    const url = `${import.meta.env.VITE_URL_API}/asistencia-administrativo/${dia.id}/${findColaborador.id}`;
    axios
      .get(url, config)
      .then((res) => {
        if (res.data.asistencia) {
          const {
            calculo_asistencia_administrativo,
            peticion_entrada_salida,
            ...datosPrincipales
          } = res.data.asistencia;
          const {
            id: idCalculo,
            asistencia_administrativo_id,
            ...datosCalculoLimpio
          } = calculo_asistencia_administrativo || {};

          setDatosAsistencia((prev) =>
            aplicarReglasTurno({
              ...prev,
              ...datosPrincipales,
              ...datosCalculoLimpio,
              huellero_entrada: prev.huellero_entrada,
              huellero_salida: prev.huellero_salida,
            }),
          );
        }
      })
      .catch(console.error);
  };

  const handleAsistenciaHuellero = () => {
    if (!dia?.dia_plantilla || !findColaborador?.dni_colaborador) return;
    const url = `${import.meta.env.VITE_URL_API}/asistencia-huellero?fecha=${dia.dia_plantilla}&dni=${findColaborador.dni_colaborador}`;

    axios
      .get(url, config)
      .then((res) => {
        if (res.data?.asistencias) {
          const { entrada, salida } = res.data.asistencias;
          const hEntrada = formatToPeruTime(entrada?.punch_time);
          const hSalida = formatToPeruTime(salida?.punch_time);

          setDatosAsistencia((prev) => {
            const newData = {
              ...prev,
              huellero_entrada: hEntrada,
              huellero_salida: hSalida,
            };

            if (!prev.hora_entrada)
              newData.hora_entrada = formatTimeWithoutSeconds(hEntrada);
            if (!prev.hora_salida)
              newData.hora_salida = formatTimeWithoutSeconds(hSalida);

            const calculos = calcularTiempos(
              newData.hora_entrada,
              newData.hora_salida,
            );
            return aplicarReglasTurno({ ...newData, ...calculos });
          });
        }
      })
      .catch(console.error);
  };

  useEffect(() => {
    handleAsistencia();
    handleAsistenciaHuellero();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dia?.id, findColaborador?.id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = aplicarReglasTurno({
      ...datosRef.current,
      [name]: value,
    });
    datosRef.current = updated;
    setDatosAsistencia(updated);
  };

  const handleSelectChange = (e) => {
    const { name, value } = e.target;
    if (!value) return;

    const nuevosDatos = aplicarReglasTurno({
      ...datosRef.current,
      [name]: value,
    });
    datosRef.current = nuevosDatos;
    setDatosAsistencia(nuevosDatos);
    handleSave(nuevosDatos);
  };

  const handleConfirmarEdicionTiempo = (nuevaEntrada, nuevaSalida) => {
    const calculos = calcularTiempos(nuevaEntrada, nuevaSalida);
    const nuevosDatos = aplicarReglasTurno({
      ...datosRef.current,
      hora_entrada: formatTimeWithoutSeconds(nuevaEntrada),
      hora_salida: formatTimeWithoutSeconds(nuevaSalida),
      ...calculos,
    });
    datosRef.current = nuevosDatos;
    setDatosAsistencia(nuevosDatos);
    handleSave(nuevosDatos);
  };

  const handleSave = (datosAEnviar = datosRef.current) => {
    const payload = { ...datosAEnviar };
    delete payload.huellero_entrada;
    delete payload.huellero_salida;

    for (const key in payload) {
      if (payload[key] === "") payload[key] = null;
    }

    const mySeq = ++saveSeqRef.current;
    const toastId = toast.loading("Guardando...");
    const url = `${import.meta.env.VITE_URL_API}/asistencia-administrativo/${payload.id || "0"}`;

    axios
      .post(url, payload, config)
      .then((res) => {
        toast.success("Guardado", { id: toastId });
        const newId = res.data?.data?.id ?? payload.id;
        if (mySeq !== saveSeqRef.current) return;
        if (newId && newId !== datosRef.current.id) {
          setDatosAsistencia((prev) => ({ ...prev, id: newId }));
        }
      })
      .catch((err) => {
        toast.dismiss(toastId);
        handleAxiosError(err);
      });
  };

  const inputUIClasses = {
    inputWrapper:
      "min-h-[25px] h-[25px] px-1 bg-white shadow-sm border border-slate-200 hover:bg-white/90 data-[focus=true]:bg-white data-[focus=true]:shadow-md transition-all",
    input: "text-[10px] text-center text-slate-700 font-medium",
  };
  const selectUIClasses = {
    trigger:
      "min-h-[25px] h-[25px] px-1 bg-white shadow-sm border border-slate-200 hover:bg-white/90 data-[open=true]:bg-white data-[open=true]:shadow-md transition-all",
    value: "text-[10px] text-center text-slate-700 font-medium",
  };
  const readOnlyTextClass =
    "min-h-[25px] h-[25px] w-full flex items-center justify-center text-[10px] text-slate-600 font-bold rounded-sm px-1";

  const tdBlue = "border-r border-b border-blue-200 bg-blue-50/80 p-1";
  const tdGreen = "border-r border-b border-teal-200 bg-teal-50/80 p-1";
  const tdYellow = "border-r border-b border-amber-200 bg-amber-50/80 p-1";
  const tdYellowLast = "border-b border-amber-200 bg-amber-50/80 p-1";

  const {
    asistencia_feriado,
    goce_vacaciones,
    turno,
    actividad_dia,
    hora_entrada,
    hora_salida,
    huellero_entrada,
    huellero_salida,
    tardanza_minutos,
    total_horas_minutos,
    horas_enteras,
    minutos_enteros,
    turnos,
    total_planilla,
    hr_min_extra,
    importe_horas,
    importe_minutos,
    bono,
    otros,
    feriados,
    salario,
    adicionales,
  } = datosAsistencia;

  const opcionesSiNo = [
    { key: "NO", label: "NO" },
    { key: "SI", label: "SI" },
  ];
  const opcionesTurno = [
    { key: "DIURNO", label: "DIURNO" },
    { key: "NOCTURNO", label: "NOCTURNO" },
    { key: "NOCTURNO ALTO", label: "NOCTURNO ALTO" },
    { key: "VIAJES", label: "VIAJES" },
  ];

  const getDynamicTimeClass = (tipo) => {
    const actual = formatTimeWithoutSeconds(
      tipo === "entrada" ? hora_entrada : hora_salida,
    );
    const huellero = formatTimeWithoutSeconds(
      tipo === "entrada" ? huellero_entrada : huellero_salida,
    );
    if (!actual) return "bg-white border border-slate-200 shadow-sm";
    if (actual === huellero)
      return "bg-emerald-100 text-emerald-700 border border-emerald-300 shadow-sm";
    return "bg-orange-100 text-orange-700 border border-orange-300 shadow-sm";
  };

  const getTooltipMessage = (tipo) => {
    const actual = formatTimeWithoutSeconds(
      tipo === "entrada" ? hora_entrada : hora_salida,
    );
    const huellero_completo =
      tipo === "entrada" ? huellero_entrada : huellero_salida;
    const huellero_recortado = formatTimeWithoutSeconds(huellero_completo);
    const mensajeHuellero = huellero_completo
      ? `Hora huellero: ${huellero_completo}`
      : "No tiene registro en el huellero";

    if (!actual) return `${mensajeHuellero} (Clic para agregar)`;
    if (actual === huellero_recortado)
      return `${mensajeHuellero} (Clic para editar)`;
    return `Editado manual. (${mensajeHuellero})`;
  };

  return (
    <>
      <tr className="group hover:bg-slate-50 transition-colors">
        <td
          className={`${tdBlue} uppercase text-[9px] whitespace-nowrap align-middle min-w-[180px]`}
        >
          {formatDateES(dia?.dia_plantilla) || "-"}
        </td>
        <td className={`${tdBlue} min-w-[70px]`}>
          <Select
            isDisabled={isFinalizado || !esFeriado}
            aria-label="Asistencia Feriado"
            name="asistencia_feriado"
            selectedKeys={new Set([asistencia_feriado])}
            onChange={handleSelectChange}
            size="sm"
            classNames={selectUIClasses}
          >
            {(!esFeriado ? [{ key: "NO", label: "NO" }] : opcionesSiNo).map(
              (op) => (
                <SelectItem key={op.key} textValue={op.label}>
                  <p className="text-[9px] font-bold">{op.label}</p>
                </SelectItem>
              ),
            )}
          </Select>
        </td>
        <td className={`${tdBlue} min-w-[50px]`}>
          <Select
            isDisabled={isFinalizado}
            aria-label="Goce de vacaciones"
            name="goce_vacaciones"
            selectedKeys={new Set([goce_vacaciones])}
            onChange={handleSelectChange}
            size="sm"
            classNames={selectUIClasses}
          >
            {opcionesSiNo.map((op) => (
              <SelectItem key={op.key} textValue={op.label}>
                <p className="text-[9px]">{op.label}</p>
              </SelectItem>
            ))}
          </Select>
        </td>
        <td className={`${tdBlue} min-w-[100px]`}>
          <Select
            isDisabled={isFinalizado}
            aria-label="Turno"
            name="turno"
            selectedKeys={new Set([turno])}
            onChange={handleSelectChange}
            size="sm"
            classNames={selectUIClasses}
          >
            {opcionesTurno.map((op) => (
              <SelectItem key={op.key} textValue={op.label}>
                <p className="text-[9px]">{op.label}</p>
              </SelectItem>
            ))}
          </Select>
        </td>
        <td className={`${tdBlue} min-w-[120px]`}>
          <Input
            isDisabled={isFinalizado}
            aria-label="Actividad del día"
            type="text"
            name="actividad_dia"
            value={actividad_dia || ""}
            onChange={handleChange}
            onBlur={() => handleSave()}
            placeholder="..."
            size="sm"
            classNames={inputUIClasses}
          />
        </td>
        <td
          className={`${tdBlue} min-w-[80px] hover:brightness-95 transition cursor-pointer`}
          onClick={onOpen}
        >
          <Tooltip
            content={getTooltipMessage("entrada")}
            delay={300}
            placement="top"
          >
            <div
              className={`${readOnlyTextClass} ${getDynamicTimeClass("entrada")}`}
            >
              {hora_entrada || "-"}
            </div>
          </Tooltip>
        </td>
        <td
          className={`${tdBlue} min-w-[80px] hover:brightness-95 transition cursor-pointer`}
          onClick={onOpen}
        >
          <Tooltip
            content={getTooltipMessage("salida")}
            delay={300}
            placement="top"
          >
            <div
              className={`${readOnlyTextClass} ${getDynamicTimeClass("salida")}`}
            >
              {hora_salida || "-"}
            </div>
          </Tooltip>
        </td>
        <td className={`${tdBlue} min-w-[60px]`}>
          <div className={readOnlyTextClass}>{tardanza_minutos || "0"}</div>
        </td>
        <td className={`${tdBlue} min-w-[80px]`}>
          <div className={readOnlyTextClass}>{total_horas_minutos || "-"}</div>
        </td>
        <td className={`${tdBlue} min-w-[60px]`}>
          <div className={readOnlyTextClass}>{horas_enteras || "0"}</div>
        </td>
        <td className={`${tdBlue} min-w-[60px]`}>
          <div className={readOnlyTextClass}>{minutos_enteros || "0"}</div>
        </td>
        <td className={`${tdBlue} min-w-[60px]`}>
          <Input
            isDisabled={isFinalizado}
            aria-label="Turnos"
            type="text"
            onInput={onInputNumber}
            name="turnos"
            value={turnos || ""}
            onChange={handleChange}
            onBlur={() => handleSave()}
            size="sm"
            classNames={inputUIClasses}
          />
        </td>
        <td className={`${tdGreen} min-w-[70px]`}>
          <div className={readOnlyTextClass}>
            {Number(total_planilla || 0).toFixed(2)}
          </div>
        </td>
        <td className={`${tdGreen} min-w-[80px]`}>
          <div
            className={`${readOnlyTextClass} bg-white border border-slate-200 shadow-sm`}
          >
            {hr_min_extra || "-"}
          </div>
        </td>
        <td className={`${tdGreen} min-w-[70px]`}>
          <div
            className={`${readOnlyTextClass} bg-white border border-slate-200 shadow-sm`}
          >
            {Number(importe_horas || 0).toFixed(2)}
          </div>
        </td>
        <td className={`${tdGreen} min-w-[70px]`}>
          <div
            className={`${readOnlyTextClass} bg-white border border-slate-200 shadow-sm`}
          >
            {Number(importe_minutos || 0).toFixed(2)}
          </div>
        </td>
        <td className={`${tdGreen} min-w-[70px]`}>
          <Input
            isDisabled={isFinalizado}
            aria-label="Bono"
            type="text"
            onInput={onInputPrice}
            name="bono"
            value={bono || ""}
            onChange={handleChange}
            onBlur={() => handleSave()}
            size="sm"
            classNames={inputUIClasses}
          />
        </td>
        <td className={`${tdGreen} min-w-[70px]`}>
          <div className={readOnlyTextClass}>
            {Number(feriados || 0).toFixed(2)}
          </div>
        </td>
        <td className={`${tdGreen} min-w-[70px]`}>
          <Input
            isDisabled={isFinalizado}
            aria-label="otros"
            type="text"
            onInput={onInputPrice}
            name="otros"
            value={otros || ""}
            onChange={handleChange}
            onBlur={() => handleSave()}
            size="sm"
            classNames={inputUIClasses}
          />
        </td>
        <td className={`${tdYellow} min-w-[70px]`}>
          <div className={readOnlyTextClass}>
            {Number(salario || 0).toFixed(2)}
          </div>
        </td>
        <td className={`${tdYellowLast} min-w-[70px]`}>
          <div className={readOnlyTextClass}>
            {Number(adicionales || 0).toFixed(2)}
          </div>
        </td>
      </tr>
      {!isFinalizado && (
        <EditTimeModal
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          datosAsistencia={datosAsistencia}
          onConfirm={handleConfirmarEdicionTiempo}
        />
      )}
    </>
  );
};

export default TrAsistenciaAdministrativa;
