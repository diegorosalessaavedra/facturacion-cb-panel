import React, { useState, useEffect, useRef } from "react";
import { Input } from "@nextui-org/react";
import axios from "axios";
import { toast } from "sonner";
import config from "../../../../../../utils/getToken";
import { onInputPrice } from "../../../../../../assets/onInputs";
import { handleAxiosError } from "../../../../../../utils/handleAxiosError";

const toNumber = (value) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
};

const round2 = (value) =>
  Math.round((toNumber(value) + Number.EPSILON) * 100) / 100;

const TablaTotalesAsistenciaOperativos = ({
  semanaPlanillaId,
  colaboradorId,
  salarioBase = 0,
  adicionalesBase = 0,
  isFinalizado = false,
}) => {
  const [isDbLoaded, setIsDbLoaded] = useState(false);
  const [datosTotales, setDatosTotales] = useState({
    id: null,
    salario_exedente: "",
    salario_adicion: "",
    salario_total: "",
    adicionales_exedente: "",
    adicionales_adicion: "",
    adicionales_total: "",
  });

  const datosRef = useRef(datosTotales);
  const saveSeqRef = useRef(0);

  const limiteMaximo = round2(toNumber(salarioBase) + toNumber(adicionalesBase));
  const sumaTotalesActual = round2(
    toNumber(datosTotales.salario_total) +
      toNumber(datosTotales.adicionales_total),
  );
  const excedeLimite = isDbLoaded && sumaTotalesActual > limiteMaximo;

  useEffect(() => {
    datosRef.current = datosTotales;
  }, [datosTotales]);

  // Si aún no existe registro en BD, sincroniza los totales con la base de la tabla
  useEffect(() => {
    if (!isDbLoaded || datosRef.current.id) return;

    const excSal = toNumber(datosRef.current.salario_exedente);
    const adiSal = toNumber(datosRef.current.salario_adicion);
    const excAdi = toNumber(datosRef.current.adicionales_exedente);
    const adiAdi = toNumber(datosRef.current.adicionales_adicion);

    const updated = {
      ...datosRef.current,
      salario_total: round2(toNumber(salarioBase) - excSal + adiSal).toFixed(2),
      adicionales_total: round2(
        toNumber(adicionalesBase) - excAdi + adiAdi,
      ).toFixed(2),
    };

    datosRef.current = updated;
    setDatosTotales(updated);
  }, [salarioBase, adicionalesBase, isDbLoaded]);

  // --- GET: Carga datos de la BD ---
  const fetchTotales = () => {
    if (!semanaPlanillaId || !colaboradorId) return;

    setIsDbLoaded(false);
    const url = `${import.meta.env.VITE_URL_API}/totales-asistencia-operativo/${semanaPlanillaId}/${colaboradorId}`;

    axios
      .get(url, config)
      .then((res) => {
        if (res.data.totales?.id) {
          const t = res.data.totales;
          const loaded = {
            id: t.id,
            salario_exedente:
              toNumber(t.salario_exedente) === 0
                ? ""
                : String(t.salario_exedente),
            salario_adicion:
              toNumber(t.salario_adicion) === 0
                ? ""
                : String(t.salario_adicion),
            salario_total: round2(t.salario_total).toFixed(2),
            adicionales_exedente:
              toNumber(t.adicionales_exedente) === 0
                ? ""
                : String(t.adicionales_exedente),
            adicionales_adicion:
              toNumber(t.adicionales_adicion) === 0
                ? ""
                : String(t.adicionales_adicion),
            adicionales_total: round2(t.adicionales_total).toFixed(2),
          };
          datosRef.current = loaded;
          setDatosTotales(loaded);
        } else {
          const empty = {
            id: null,
            salario_exedente: "",
            salario_adicion: "",
            salario_total: round2(salarioBase).toFixed(2),
            adicionales_exedente: "",
            adicionales_adicion: "",
            adicionales_total: round2(adicionalesBase).toFixed(2),
          };
          datosRef.current = empty;
          setDatosTotales(empty);
        }
      })
      .catch((err) => console.error("Error cargando totales:", err))
      .finally(() => {
        setIsDbLoaded(true);
      });
  };

  useEffect(() => {
    fetchTotales();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [semanaPlanillaId, colaboradorId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = {
      ...datosRef.current,
      [name]: value,
    };

    // Si edita excedente o adición de salario, recalcula salario_total
    if (name === "salario_exedente" || name === "salario_adicion") {
      const exc = toNumber(updated.salario_exedente);
      const adi = toNumber(updated.salario_adicion);
      updated.salario_total = round2(
        toNumber(salarioBase) - exc + adi,
      ).toFixed(2);
    }

    // Si edita excedente o adición de adicionales, recalcula adicionales_total
    if (name === "adicionales_exedente" || name === "adicionales_adicion") {
      const exc = toNumber(updated.adicionales_exedente);
      const adi = toNumber(updated.adicionales_adicion);
      updated.adicionales_total = round2(
        toNumber(adicionalesBase) - exc + adi,
      ).toFixed(2);
    }

    datosRef.current = updated;
    setDatosTotales(updated);
  };

  const handleSave = () => {
    if (isFinalizado || !semanaPlanillaId || !colaboradorId || !isDbLoaded) {
      return;
    }

    const current = datosRef.current;
    const salarioTotalNum = round2(current.salario_total);
    const adicionalesTotalNum = round2(current.adicionales_total);
    const sumaTotal = round2(salarioTotalNum + adicionalesTotalNum);

    // Validación: la suma de totales no puede exceder salarioBase + adicionalesBase
    if (sumaTotal > limiteMaximo) {
      toast.error(
        `La suma de los totales (S/ ${sumaTotal.toFixed(2)}) no puede exceder S/ ${limiteMaximo.toFixed(2)}.`,
      );
      return;
    }

    const payload = {
      id: current.id,
      semana_planilla_id: semanaPlanillaId,
      colaborador_id: colaboradorId,
      salario_exedente: round2(current.salario_exedente),
      salario_adicion: round2(current.salario_adicion),
      salario_total: salarioTotalNum,
      adicionales_exedente: round2(current.adicionales_exedente),
      adicionales_adicion: round2(current.adicionales_adicion),
      adicionales_total: adicionalesTotalNum,
    };

    const mySeq = ++saveSeqRef.current;
    const toastId = toast.loading("Guardando totales...");
    const url = `${import.meta.env.VITE_URL_API}/totales-asistencia-operativo/${payload.id || "0"}`;

    axios
      .post(url, payload, config)
      .then((res) => {
        toast.success("Totales guardados", { id: toastId });
        const newId = res.data?.data?.id ?? payload.id;
        if (mySeq !== saveSeqRef.current) return;
        if (newId && newId !== datosRef.current.id) {
          setDatosTotales((prev) => ({ ...prev, id: newId }));
        }
      })
      .catch((err) => {
        toast.dismiss(toastId);
        handleAxiosError(err);
      });
  };

  const inputUIClasses = {
    inputWrapper:
      "min-h-[25px] h-[25px] px-1.5 bg-white shadow-sm border border-slate-200 hover:bg-white/90 data-[focus=true]:bg-white data-[focus=true]:shadow-md transition-all",
    input: "text-[10px] text-right text-slate-700 font-semibold",
  };

  const inputTotalUIClasses = {
    inputWrapper: `min-h-[25px] h-[25px] px-1.5 shadow-sm transition-all border ${
      excedeLimite
        ? "bg-red-50 border-red-500 hover:bg-red-50 data-[focus=true]:bg-red-50"
        : "bg-white border-slate-300 hover:bg-white data-[focus=true]:bg-white data-[focus=true]:shadow-md"
    }`,
    input: `text-[10px] text-right font-extrabold ${
      excedeLimite ? "text-red-700" : "text-slate-900"
    }`,
  };

  const thMainYellow =
    "bg-slate-800 border-b border-slate-900 p-2.5 font-bold uppercase text-[10px] tracking-widest text-white";
  const thSubYellow =
    "bg-green-100 border-r border-b border-green-300 p-3 font-bold uppercase text-[9px] tracking-wider text-slate-950 whitespace-nowrap";
  const thSubYellowLast =
    "bg-blue-100 border-b border-blue-300 p-3 px-1 font-bold uppercase text-[9px] tracking-wider text-slate-950 whitespace-nowrap";

  const tdTitle =
    "bg-sky-50 border-r border-b border-sky-200 p-2 font-bold text-[10px] text-left text-slate-600 uppercase";
  const tdValue =
    "bg-white border-r border-b border-slate-200 p-1 font-medium text-[9px] text-right text-slate-900 h-[33px]";
  const tdValueLast =
    "bg-white border-b border-slate-200 p-1 font-medium text-[9px] text-right text-slate-900 h-[33px]";

  const tdTotalTitle =
    "bg-slate-800 border-r border-slate-900 p-2 font-bold text-[10px] text-left text-slate-50 uppercase";
  const tdTotal =
    "bg-slate-50 border-r border-slate-300 p-1 font-extrabold text-[9px] text-right text-slate-900 h-[33px]";
  const tdTotalLast =
    "bg-slate-50 border-slate-300 p-1 font-extrabold text-[9px] text-right text-slate-900 h-[33px]";

  const renderInput = (name, label, isTotal = false) =>
    !isDbLoaded ? (
      <span className="pr-1">...</span>
    ) : (
      <Input
        isDisabled={isFinalizado}
        aria-label={label}
        type="text"
        onInput={onInputPrice}
        name={name}
        value={datosTotales[name]}
        onChange={handleChange}
        onBlur={handleSave}
        placeholder="0.00"
        size="sm"
        startContent={
          <span className="text-[9px] font-bold text-slate-400">S/</span>
        }
        classNames={isTotal ? inputTotalUIClasses : inputUIClasses}
      />
    );

  return (
    <div className="w-[300px] flex-1 overflow-hidden border border-slate-300 rounded-xl bg-white shadow-md custom-scrollbar">
      <table className="w-full border-collapse text-center">
        <thead>
          <tr>
            <th className="bg-white border-r border-b border-slate-200 p-2 w-[100px]"></th>
            <th colSpan={2} className={thMainYellow}>
              TOTALES
            </th>
          </tr>
          <tr>
            <th className="bg-slate-50 border-r border-b border-slate-200 p-2"></th>
            <th className={thSubYellow}>SALARIO</th>
            <th className={thSubYellowLast}>ADICIONALES</th>
          </tr>
        </thead>
        <tbody>
          <tr className="hover:bg-slate-50 transition-colors">
            <td className={tdTitle}>EXCEDENTE</td>
            <td className={tdValue}>
              {renderInput("salario_exedente", "Excedente salario")}
            </td>
            <td className={tdValueLast}>
              {renderInput("adicionales_exedente", "Excedente adicionales")}
            </td>
          </tr>
          <tr className="hover:bg-slate-50 transition-colors">
            <td className={tdTitle}>ADICIÓN</td>
            <td className={tdValue}>
              {renderInput("salario_adicion", "Adición salario")}
            </td>
            <td className={tdValueLast}>
              {renderInput("adicionales_adicion", "Adición adicionales")}
            </td>
          </tr>
          <tr className="bg-slate-50/50">
            <td className={tdTotalTitle}>TOTALES</td>
            <td className={tdTotal}>
              {renderInput("salario_total", "Total salario", true)}
            </td>
            <td className={tdTotalLast}>
              {renderInput("adicionales_total", "Total adicionales", true)}
            </td>
          </tr>
        </tbody>
      </table>

      {isDbLoaded && (
        <div
          className={`px-2.5 py-1.5 text-[10px] border-t flex items-center justify-between font-semibold ${
            excedeLimite
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-slate-50 border-slate-200 text-slate-600"
          }`}
        >
          <span>
            {excedeLimite
              ? `Excede en S/ ${round2(sumaTotalesActual - limiteMaximo).toFixed(2)}`
              : "Suma actual:"}
          </span>
          <span>
            S/ {sumaTotalesActual.toFixed(2)} / S/ {limiteMaximo.toFixed(2)}
          </span>
        </div>
      )}
    </div>
  );
};

export default TablaTotalesAsistenciaOperativos;