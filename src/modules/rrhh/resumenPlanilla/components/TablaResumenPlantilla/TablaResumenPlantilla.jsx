import React, { useState, useEffect } from "react";
import { Checkbox } from "@nextui-org/react";
import FilaResumenColaborador from "./components/FilaResumenColaborador";

// Helper simple para moneda
const formatMoney = (amount) =>
  `S/ ${Number(amount || 0).toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const construirItemPdf = (colaborador, index, datos = {}) => ({
  orden: index,
  colaborador,
  bruto: Number(datos.bruto || 0),
  asigFam: Number(datos.asigFam || 0),
  onpAfp: Number(datos.onpAfp || 0),
  descuentos_5ta: Number(datos.descuentos_5ta || 0),
  descuentos: Number(datos.descuentos || 0),
  descuentos_tardanza: Number(datos.descuentos_tardanza || 0),
  totalPagar: Number(datos.totalPagar || 0),
  adicionales: Number(datos.adicionales || 0),
  numeroDestino: datos.numeroDestino || "",
});

const TablaResumenPlantilla = ({
  colaboradores,
  semana_id,
  dataSemana,
  setSelectColaborador,
  onOpen,
  isOpen,
  totalSemanas,
  setSelectDatosText,
  selectDatosPdf = [],
  setSelectDatosPdf,
}) => {
  const isFinalizado = dataSemana?.estado_planilla !== "EN PROCESO";
  const [totalesTabla, setTotalesTabla] = useState({});

  useEffect(() => {
    setTotalesTabla((prevTotales) => {
      const idsActuales = colaboradores?.map((c) => c.id) || [];
      const nuevosTotales = { ...prevTotales };
      let seModifico = false;

      Object.keys(nuevosTotales).forEach((idGuardado) => {
        if (!idsActuales.includes(Number(idGuardado))) {
          delete nuevosTotales[idGuardado];
          seModifico = true;
        }
      });

      return seModifico ? nuevosTotales : prevTotales;
    });
  }, [colaboradores]);

  // Mantiene sincronizados los datos de selectDatosPdf si se edita tardanza, tareo o número destino
  useEffect(() => {
    if (!setSelectDatosPdf) return;

    setSelectDatosPdf((prev) => {
      const prevArray = Array.isArray(prev) ? prev : [];
      if (prevArray.length === 0) return prev;

      let cambio = false;
      const actualizado = prevArray.map((item) => {
        const colId = item.colaborador?.id;
        const datos = totalesTabla[colId];
        if (!datos) return item;

        const idx = (colaboradores || []).findIndex((c) => c.id === colId);
        const nuevoItem = construirItemPdf(
          item.colaborador,
          idx >= 0 ? idx : item.orden,
          datos,
        );

        const difiere =
          item.orden !== nuevoItem.orden ||
          item.bruto !== nuevoItem.bruto ||
          item.asigFam !== nuevoItem.asigFam ||
          item.onpAfp !== nuevoItem.onpAfp ||
          item.descuentos_5ta !== nuevoItem.descuentos_5ta ||
          item.descuentos !== nuevoItem.descuentos ||
          item.descuentos_tardanza !== nuevoItem.descuentos_tardanza ||
          item.totalPagar !== nuevoItem.totalPagar ||
          item.adicionales !== nuevoItem.adicionales ||
          item.numeroDestino !== nuevoItem.numeroDestino;

        if (difiere) {
          cambio = true;
          return nuevoItem;
        }
        return item;
      });

      return cambio ? actualizado : prev;
    });
  }, [totalesTabla, colaboradores, setSelectDatosPdf]);

  const handleColaboradorClick = (id) => {
    setSelectColaborador(id);
    onOpen();
  };

  const handleTotalesCalculados = (colaboradorId, nuevosTotales) => {
    setTotalesTabla((prev) => {
      const prevData = prev[colaboradorId] || {};
      const hasChanged = Object.keys(nuevosTotales).some(
        (key) => prevData[key] !== nuevosTotales[key],
      );
      if (!hasChanged) return prev;

      return {
        ...prev,
        [colaboradorId]: { ...prevData, ...nuevosTotales },
      };
    });
  };

  const handleToggleFilaPdf = (colaborador, index, isSelected) => {
    if (!setSelectDatosPdf || !colaborador?.id) return;

    setSelectDatosPdf((prev) => {
      const prevArray = Array.isArray(prev) ? prev : [];

      if (isSelected) {
        const datosFila = construirItemPdf(
          colaborador,
          index,
          totalesTabla[colaborador.id] || {},
        );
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

  // Checkbox general en cabecera
  const seleccionadosVisibles = (colaboradores || []).filter((col) =>
    selectDatosPdf.some((item) => item.colaborador?.id === col.id),
  ).length;

  const todosSeleccionados =
    (colaboradores?.length || 0) > 0 &&
    seleccionadosVisibles === colaboradores.length;

  const algunosSeleccionados = seleccionadosVisibles > 0 && !todosSeleccionados;

  const handleToggleTodosPdf = (isSelected) => {
    if (!setSelectDatosPdf || !colaboradores) return;

    if (isSelected) {
      setSelectDatosPdf((prev) => {
        const prevArray = Array.isArray(prev) ? prev : [];
        const mapPorId = new Map(
          prevArray.map((item) => [item.colaborador?.id, item]),
        );

        colaboradores.forEach((col, idx) => {
          mapPorId.set(
            col.id,
            construirItemPdf(col, idx, totalesTabla[col.id] || {}),
          );
        });

        return Array.from(mapPorId.values());
      });
    } else {
      const idsVisibles = new Set(colaboradores.map((c) => c.id));
      setSelectDatosPdf((prev) =>
        (Array.isArray(prev) ? prev : []).filter(
          (item) => !idsVisibles.has(item.colaborador?.id),
        ),
      );
    }
  };

  const granTotal = Object.values(totalesTabla).reduce(
    (acc, curr) => ({
      bruto: acc.bruto + Number(curr.bruto || 0),
      asigFam: acc.asigFam + Number(curr.asigFam || 0),
      onpAfp: acc.onpAfp + Number(curr.onpAfp || 0),
      descuentos: acc.descuentos + Number(curr.descuentos || 0),
      descuentos_5ta: acc.descuentos_5ta + Number(curr.descuentos_5ta || 0),
      descuentos_tardanza:
        acc.descuentos_tardanza + Number(curr.descuentos_tardanza || 0),
      totalPagar: acc.totalPagar + Number(curr.totalPagar || 0),
      adicionales: acc.adicionales + Number(curr.adicionales || 0),
    }),
    {
      bruto: 0,
      asigFam: 0,
      onpAfp: 0,
      descuentos: 0,
      descuentos_5ta: 0,
      descuentos_tardanza: 0,
      totalPagar: 0,
      adicionales: 0,
    },
  );

  const mainWrapperClass = `flex flex-col xl:flex-row items-start gap-2 w-full mt-4 pb-4 max-h-[600px] overflow-y-auto overflow-x-auto custom-scrollbar transition-all duration-300 ${
    isFinalizado ? "opacity-80" : ""
  }`;

  const tableContainerClass =
    "shadow-md border border-slate-200 rounded-xl bg-white";

  // --- CLASES DE CABECERA Y FOOTER ---
  const thInfo =
    "bg-slate-900 border-r border-sky-950 px-2 py-2 font-bold uppercase text-[10px] tracking-wider text-slate-100 whitespace-nowrap text-center";
  const thFinance =
    "bg-green-600 border-r border-green-700 px-2 py-2 font-bold uppercase text-[10px] tracking-wider text-slate-100 whitespace-nowrap text-center";
  const thTotal =
    "bg-amber-500 px-2 py-2 font-extrabold uppercase text-[9px] tracking-wider text-white whitespace-nowrap text-center shadow-inner";
  const thExtra =
    "bg-slate-900 border-r border-slate-900 px-2 py-2 font-bold uppercase text-[9px] tracking-wider text-slate-100 whitespace-nowrap text-center";
  const thExtraLast =
    "bg-slate-900 px-2 py-2 font-bold uppercase text-[9px] tracking-wider text-slate-100 whitespace-nowrap text-center";
  const thBlue =
    "bg-blue-300 border-r border-blue-400 px-2 py-2 font-bold uppercase text-[9px] tracking-wider text-slate-900 whitespace-nowrap text-center";
  const thBlueLast =
    "bg-blue-300 px-2 py-2 font-bold uppercase text-[9px] tracking-wider text-slate-900 text-center";

  const tfootClass =
    "z-20 bg-slate-800 shadow-[0_-2px_4px_rgba(0,0,0,0.1)] border-t-2 border-slate-300 text-[10px]";

  return (
    <div className={mainWrapperClass}>
      {/* --- TABLA 1: DATOS PRINCIPALES --- */}
      <div className={`shrink-0 w-fit ${tableContainerClass}`}>
        <table className="w-fit border-collapse relative">
          <thead className="sticky top-0 z-20 shadow-sm">
            <tr className="h-[43px]">
              <th className={`${thInfo} rounded-tl-xl`}>
                <div className="flex justify-center items-center">
                  <Checkbox
                    size="sm"
                    color="warning"
                    aria-label="Seleccionar todos para PDF"
                    isSelected={todosSeleccionados}
                    isIndeterminate={algunosSeleccionados}
                    onValueChange={handleToggleTodosPdf}
                    isDisabled={!colaboradores || colaboradores.length === 0}
                    classNames={{
                      wrapper: "m-0 before:border-slate-300",
                    }}
                  />
                </div>
              </th>
              <th className={thInfo}>REGIMEN</th>
              <th className={thInfo}>GRUPO</th>
              <th className={thInfo}>APELLIDOS Y NOMBRES</th>
              <th className={thInfo}>DNI</th>
              <th className={thInfo}>BCO</th>
              <th className={thInfo}>Nº CUENTA BCO</th>
              <th className={thFinance}>
                <span className="text-sm">+</span> BRUTO
              </th>
              <th className={thFinance}>
                <span className="text-sm">+</span> ASIG. FAM
              </th>
              <th className={thFinance}>
                <span className="text-sm">-</span> ONP - AFP
              </th>
              <th className={thFinance}>
                <span className="text-sm">-</span> DESC 5TA
              </th>
              <th className={thFinance}>
                <span className="text-sm">-</span> DESCUENTOS
              </th>
              <th className={`${thFinance} max-w-[120px]`}>
                <span className="text-sm">-</span> DESCUENTO <br /> TARDANZA
              </th>
              <th className={`${thTotal} rounded-tr-xl`}>
                <span className="text-sm">=</span> TOTAL POR PAGAR
              </th>
            </tr>
          </thead>
          <tbody>
            {!colaboradores || colaboradores.length === 0 ? (
              <tr>
                <td
                  colSpan={14}
                  className="text-center h-[60px] p-3 text-slate-500 bg-slate-50 text-sm font-medium"
                >
                  No hay colaboradores registrados.
                </td>
              </tr>
            ) : (
              colaboradores.map((colaborador, index) => (
                <FilaResumenColaborador
                  key={`principal-${colaborador.id}`}
                  index={index}
                  tipoTabla="principal"
                  colaborador={colaborador}
                  semana_id={semana_id}
                  mes_id={dataSemana?.mes_plantilla_id}
                  handleColaboradorClick={handleColaboradorClick}
                  isOpen={isOpen}
                  isFinalizado={isFinalizado}
                  totalSemanas={totalSemanas}
                  onTotalesCalculados={handleTotalesCalculados}
                  isSelectedPdf={selectDatosPdf.some(
                    (item) => item.colaborador?.id === colaborador.id,
                  )}
                  onTogglePdf={handleToggleFilaPdf}
                />
              ))
            )}
          </tbody>
          <tfoot className={tfootClass}>
            <tr className="h-[38px]">
              <td
                colSpan={7}
                className="text-right font-extrabold pr-4 text-slate-100 rounded-bl-xl"
              >
                TOTALES GENERALES:
              </td>
              <td className="text-center font-bold text-green-400 border-r border-slate-300">
                {formatMoney(granTotal.bruto)}
              </td>
              <td className="text-center font-bold text-green-400 border-r border-slate-300">
                {formatMoney(granTotal.asigFam)}
              </td>
              <td className="text-center font-bold text-red-400 border-r border-slate-300">
                {formatMoney(granTotal.onpAfp)}
              </td>
              <td className="text-center font-bold text-red-400 border-r border-slate-300">
                {formatMoney(granTotal.descuentos_5ta)}
              </td>
              <td className="text-center font-bold text-red-400 border-r border-slate-300">
                {formatMoney(granTotal.descuentos)}
              </td>
              <td className="text-center font-bold text-red-400 border-r border-slate-300">
                {formatMoney(granTotal.descuentos_tardanza)}
              </td>
              <td className="text-center font-extrabold text-amber-400 rounded-br-xl">
                {formatMoney(granTotal.totalPagar)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* --- TABLA 2: ADICIONALES Y DESTINO --- */}
      <div className={`shrink-0 w-[200px] ${tableContainerClass}`}>
        <table className="w-full border-collapse relative">
          <thead className="sticky top-0 z-20 shadow-sm">
            <tr className="h-[43px]">
              <th className={`${thExtra} rounded-tl-xl`}>
                <span className="text-sm">+</span> ADICIONALES
              </th>
              <th className={`${thExtraLast} rounded-tr-xl`}>Nº DESTINO</th>
            </tr>
          </thead>
          <tbody>
            {!colaboradores || colaboradores.length === 0 ? (
              <tr>
                <td
                  colSpan={2}
                  className="text-center h-[60px] p-3 text-slate-500 bg-slate-50 text-sm font-medium"
                >
                  -
                </td>
              </tr>
            ) : (
              colaboradores.map((colaborador) => (
                <FilaResumenColaborador
                  key={`adicionales-${colaborador.id}`}
                  tipoTabla="adicionales"
                  colaborador={colaborador}
                  semana_id={semana_id}
                  mes_id={dataSemana?.mes_plantilla_id}
                  isFinalizado={isFinalizado}
                  onTotalesCalculados={handleTotalesCalculados}
                />
              ))
            )}
          </tbody>
          <tfoot className={tfootClass}>
            <tr className="h-[38px]">
              <td className="text-center font-bold text-green-500 border-r border-slate-300 rounded-bl-xl">
                {formatMoney(granTotal.adicionales)}
              </td>
              <td className="rounded-br-xl"></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* --- TABLA 3: VALIDACIÓN Y PAGO MASIVO --- */}
      <div className={`shrink-0 w-[180px] ${tableContainerClass}`}>
        <table className="w-full border-collapse relative">
          <thead className="sticky top-0 z-20 shadow-sm">
            <tr className="h-[43px]">
              <th className={`${thBlue} rounded-tl-xl`}>VALIDACIÓN</th>
              <th className={`${thBlueLast} rounded-tr-xl`}>
                ENVIAR A PAGO MASIVO
              </th>
            </tr>
          </thead>
          <tbody>
            {!colaboradores || colaboradores.length === 0 ? (
              <tr>
                <td
                  colSpan={2}
                  className="text-center h-[60px] p-3 text-slate-500 bg-slate-50 text-sm font-medium"
                >
                  -
                </td>
              </tr>
            ) : (
              colaboradores.map((colaborador) => (
                <FilaResumenColaborador
                  key={`validacion-${colaborador.id}`}
                  tipoTabla="validacion"
                  colaborador={colaborador}
                  semana_id={semana_id}
                  mes_id={dataSemana?.mes_plantilla_id}
                  isFinalizado={isFinalizado}
                  totalSemanas={totalSemanas}
                  setSelectDatosText={setSelectDatosText}
                />
              ))
            )}
          </tbody>
          <tfoot className={tfootClass}>
            <tr className="h-[38px]">
              <td colSpan={2} className="rounded-b-xl"></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};

export default TablaResumenPlantilla;
