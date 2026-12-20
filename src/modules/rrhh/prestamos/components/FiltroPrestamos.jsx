import React from "react";
import {
  Select,
  SelectItem,
  Input,
  Button,
  useDisclosure,
} from "@nextui-org/react";
import { FileText } from "lucide-react";
import {
  selectClassNames,
  inputClassNames,
} from "../../../../assets/classNames";
import ModalTxtPlanilla from "../../resumenPlanilla/components/ModalTxtPlanilla";

const FiltroPrestamos = ({
  filtroEstado,
  setFiltroEstado,
  fechaInicio,
  setFechaInicio,
  fechaFin,
  setFechaFin,
  onBuscar,
  selectDatosText = [],
  colaboradores = [],
  dataSemana = null,
}) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const estados = [
    { id: "TODOS", nombre: "Todos" },
    { id: "PENDIENTE", nombre: "Pendiente" },
    { id: "AUTORIZADO", nombre: "Autorizado" },
    { id: "RECHAZADO", nombre: "Rechazado" },
  ];

  const totalSeleccionados = selectDatosText?.length || 0;

  const sumaTotal = (selectDatosText || []).reduce((acumulador, item) => {
    const monto = item?.dataValidacionTxt?.monto ?? item?.monto ?? 0;
    return acumulador + Number(monto);
  }, 0);

  const formatMoney = (monto) => {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency: "PEN",
    }).format(monto);
  };

  return (
    <section className="flex flex-col mt-4 w-full">
      <div className="mb-2">
        <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
          Filtros de Búsqueda
        </h2>
      </div>

      <div className="flex flex-wrap items-end justify-between w-full gap-4">
        {/* Lado Izquierdo: Filtros */}
        <div className="flex flex-wrap gap-4 items-end">
          {/* FILTRO POR ESTADO */}
          <Select
            className="w-48"
            classNames={selectClassNames}
            labelPlacement="outside"
            label="Estado"
            placeholder="Seleccione..."
            variant="bordered"
            radius="sm"
            size="sm"
            selectedKeys={
              filtroEstado ? new Set([filtroEstado]) : new Set(["TODOS"])
            }
            onChange={(e) => setFiltroEstado(e.target.value)}
          >
            {estados.map((est) => (
              <SelectItem key={est.id} textValue={est.nombre}>
                {est.nombre}
              </SelectItem>
            ))}
          </Select>

          {/* FILTRO FECHA INICIO */}
          <Input
            type="date"
            className="w-40"
            classNames={inputClassNames}
            labelPlacement="outside"
            label="Fecha Inicio"
            variant="bordered"
            radius="sm"
            size="sm"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
          />

          {/* FILTRO FECHA FIN */}
          <Input
            type="date"
            className="w-40"
            classNames={inputClassNames}
            labelPlacement="outside"
            label="Fecha Fin"
            variant="bordered"
            radius="sm"
            size="sm"
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
          />

          {/* BOTÓN DE BUSCAR */}
          <Button
            className="bg-slate-900 text-slate-50 font-bold h-10 px-4"
            size="sm"
            onPress={onBuscar}
          >
            FILTRAR
          </Button>
        </div>

        {/* Lado Derecho: Resumen y Botón TXT */}
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-white border border-slate-200 rounded-lg shadow-sm h-[40px] overflow-hidden">
            <div className="flex items-center gap-1.5 px-3 border-r border-slate-200 bg-slate-50 h-full">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Total:
              </span>
              <span className="text-xs font-extrabold text-slate-700">
                {totalSeleccionados}
              </span>
            </div>

            <div className="flex items-center gap-1.5 px-3 h-full">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Monto:
              </span>
              <span className="text-xs font-extrabold text-emerald-600">
                {formatMoney(sumaTotal)}
              </span>
            </div>
          </div>

          <Button
            color="primary"
            variant="shadow"
            size="sm"
            className="font-bold tracking-wide flex items-center gap-2 h-[35px]"
            onPress={onOpen}
            isDisabled={totalSeleccionados === 0}
          >
            <FileText size={16} />
            DESCARGAR TXT
          </Button>
        </div>
      </div>

      {/* Modal para generar TXT */}
      <ModalTxtPlanilla
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        colaboradores={colaboradores}
        selectDatosText={selectDatosText}
        dataSemana={dataSemana}
        subtipoDefault="T"
      />
    </section>
  );
};

export default FiltroPrestamos;
