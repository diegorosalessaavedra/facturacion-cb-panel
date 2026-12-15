import React, { useState, useEffect } from "react";
import { Checkbox } from "@nextui-org/react";
import FilaGratificacionesColaborador from "./components/FilaGratificacionesColaborador";

const formatMoney = (amount) =>
  `S/ ${Number(amount || 0).toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatNegativeMoney = (amount) => {
  const num = Math.abs(Number(amount || 0));
  if (num === 0) return "S/ 0.00";
  return `-S/ ${num.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const TablaGratificaciones = ({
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

  // Control del checkbox general (Seleccionar / Deseleccionar todos los visibles)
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
          const fila = totalesTabla[col.id] || {};
          mapPorId.set(col.id, {
            orden: idx,
            colaborador: col,
            fechaIngreso:
              fila.fechaIngreso ?? col?.contratos?.[0]?.fecha_inicio ?? "-",
            sueldo: Number(fila.sueldo || 0),
            asigFam: Number(fila.asigFam || 0),
            otrosIngresos: Number(fila.otrosIngresos || 0),
            computable: Number(fila.computable || 0),
            mesesLaborados: Number(fila.mesesLaborados || 0),
            diasLaborados: Number(fila.diasLaborados || 0),
            bruto: Number(fila.bruto || 0),
            bonif9: Number(fila.bonif9 || 0),
            descuentosPrestamo: Number(fila.descuentosPrestamo || 0),
            otrosDescuentos: Number(fila.otrosDescuentos || 0),
            neta: Number(fila.neta || 0),
          });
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
      sueldo: acc.sueldo + Number(curr.sueldo || 0),
      asigFam: acc.asigFam + Number(curr.asigFam || 0),
      otrosIngresos: acc.otrosIngresos + Number(curr.otrosIngresos || 0),
      computable: acc.computable + Number(curr.computable || 0),
      bruto: acc.bruto + Number(curr.bruto || 0),
      bonif9: acc.bonif9 + Number(curr.bonif9 || 0),
      descuentosPrestamo:
        acc.descuentosPrestamo + Number(curr.descuentosPrestamo || 0),
      otrosDescuentos: acc.otrosDescuentos + Number(curr.otrosDescuentos || 0),
      neta: acc.neta + Number(curr.neta || 0),
    }),
    {
      sueldo: 0,
      asigFam: 0,
      otrosIngresos: 0,
      computable: 0,
      bruto: 0,
      bonif9: 0,
      descuentosPrestamo: 0,
      otrosDescuentos: 0,
      neta: 0,
    },
  );

  const mainWrapperClass = `flex flex-col xl:flex-row items-start gap-2 w-full mt-4 pb-4 max-h-[600px] overflow-y-auto overflow-x-auto custom-scrollbar transition-all duration-300 ${
    isFinalizado ? "opacity-80" : ""
  }`;

  const tableContainerClass =
    "shadow-md border border-slate-200 rounded-xl bg-white";

  // --- CLASES DE CABECERA (Estilo Excel Gratificaciones) ---
  const thNavy =
    "bg-[#1e3a5f] border-r border-slate-700 px-2 py-2 font-bold uppercase text-[10px] tracking-wider text-white whitespace-nowrap text-center";
  const thNavyLast =
    "bg-[#1e3a5f] px-2 py-2 font-bold uppercase text-[10px] tracking-wider text-white whitespace-nowrap text-center";
  const thYellow =
    "bg-amber-200 border-r border-amber-300 px-2 py-2 font-bold uppercase text-[10px] tracking-wider text-slate-900 whitespace-nowrap text-center";
  const thRed =
    "bg-red-700 border-r border-red-800 px-2 py-2 font-bold uppercase text-[10px] tracking-wider text-white whitespace-nowrap text-center";
  const thBlue =
    "bg-blue-300 border-r border-blue-400 px-2 py-2 font-bold uppercase text-[9px] tracking-wider text-slate-900 whitespace-nowrap text-center";
  const thBlueLast =
    "bg-blue-300 px-2 py-2 font-bold uppercase text-[9px] tracking-wider text-slate-900 text-center";

  const tfootClass =
    " bg-white shadow-[0_-2px_4px_rgba(0,0,0,0.1)] border-t-2 border-slate-400 text-[10px]";

  return (
    <div className={mainWrapperClass}>
      {/* --- TABLA 1: PLANILLA DE GRATIFICACIONES --- */}
      <div className={`shrink-0 w-fit ${tableContainerClass}`}>
        <table className="w-fit border-collapse relative">
          <thead className="sticky top-0 z-20 shadow-sm">
            <tr className="h-[46px]">
              <th className={`${thNavy} rounded-tl-xl`}>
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
              <th className={thNavy}>N°</th>
              <th className={thNavy}>
                REGIMEN <br /> LABORAL
              </th>
              <th className={thNavy}>DOC.</th>
              <th className={thNavy}>APELLIDOS Y NOMBRES</th>
              <th className={thNavy}>CARGO</th>
              <th className={thNavy}>
                FECHA DE <br /> INGRESO
              </th>
              <th className={thNavy}>SUELDO</th>
              <th className={thNavy}>ASIG. FAM</th>
              <th className={thNavy}>OTROS INGR.</th>
              <th className={thNavy}>COMPUTABLE</th>
              <th className={thYellow}>
                MESES <br /> LABORADOS
              </th>
              <th className={thNavy}>
                DIAS <br /> LABORADOS
              </th>
              <th className={thNavy}>(BRUTO)</th>
              <th className={thNavy}>BONIF. 9%</th>
              <th className={thRed}>
                DESCUENTOS <br /> POR PREST
              </th>
              <th className={thRed}>
                OTROS <br /> DESCUENTOS
              </th>
              <th className={thNavy}>NETA</th>
              <th className={thNavy}>BANCO</th>
              <th className={`${thNavyLast} rounded-tr-xl`}>N° CUENTA</th>
            </tr>
          </thead>

          <tbody>
            {!colaboradores || colaboradores.length === 0 ? (
              <tr>
                <td
                  colSpan={20}
                  className="text-center h-[60px] p-3 text-slate-500 bg-slate-50 text-sm font-medium"
                >
                  No hay colaboradores registrados con beneficio de
                  gratificaciones.
                </td>
              </tr>
            ) : (
              colaboradores.map((colaborador, index) => (
                <FilaGratificacionesColaborador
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
                  selectDatosPdf={selectDatosPdf}
                  setSelectDatosPdf={setSelectDatosPdf}
                />
              ))
            )}
          </tbody>

          <tfoot className={tfootClass}>
            <tr className="h-[38px]">
              <td
                colSpan={7}
                className="bg-[#1e3a5f] text-center font-extrabold text-white rounded-bl-xl border-r border-slate-700"
              >
                TOTALES
              </td>
              <td className="px-2 text-right font-bold text-slate-900 border-r border-slate-300 whitespace-nowrap">
                {formatMoney(granTotal.sueldo)}
              </td>
              <td className="px-2 text-right font-bold text-slate-900 border-r border-slate-300 whitespace-nowrap">
                {formatMoney(granTotal.asigFam)}
              </td>
              <td className="px-2 text-right font-bold text-slate-900 border-r border-slate-300 whitespace-nowrap">
                {formatMoney(granTotal.otrosIngresos)}
              </td>
              <td className="px-2 text-right font-bold text-slate-900 border-r border-slate-300 whitespace-nowrap">
                {formatMoney(granTotal.computable)}
              </td>
              <td
                colSpan={2}
                className="bg-slate-100 border-r border-slate-300"
              ></td>
              <td className="px-2 text-right font-bold text-slate-900 border-r border-slate-300 whitespace-nowrap">
                {formatMoney(granTotal.bruto)}
              </td>
              <td className="px-2 text-right font-bold text-slate-900 border-r border-slate-300 whitespace-nowrap">
                {formatMoney(granTotal.bonif9)}
              </td>
              <td className="px-2 text-right font-bold text-red-700 border-r border-slate-300 whitespace-nowrap">
                {formatNegativeMoney(granTotal.descuentosPrestamo)}
              </td>
              <td className="px-2 text-right font-bold text-red-700 border-r border-slate-300 whitespace-nowrap">
                {formatNegativeMoney(granTotal.otrosDescuentos)}
              </td>
              <td className="px-2 text-right font-extrabold text-slate-900 bg-yellow-300 border-r border-slate-300 whitespace-nowrap">
                {formatMoney(granTotal.neta)}
              </td>
              <td colSpan={2} className="bg-slate-100 rounded-br-xl"></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* --- TABLA 2: VALIDACIÓN Y PAGO MASIVO --- */}
      <div className={`shrink-0 w-[180px] ${tableContainerClass}`}>
        <table className="w-full border-collapse relative">
          <thead className="sticky top-0 z-20 shadow-sm">
            <tr className="h-[46px]">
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
              colaboradores.map((colaborador, index) => (
                <FilaGratificacionesColaborador
                  key={`validacion-${colaborador.id}`}
                  index={index}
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
              <td colSpan={2} className="bg-slate-100 rounded-b-xl"></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};

export default TablaGratificaciones;
