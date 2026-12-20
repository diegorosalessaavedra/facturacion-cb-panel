import React, { useMemo } from "react";
import {
  Select,
  SelectItem,
  Input,
  Autocomplete,
  AutocompleteItem,
  Button,
  useDisclosure,
} from "@nextui-org/react";
import { FileText } from "lucide-react";
import {
  selectClassNames,
  inputClassNames,
} from "../../../../assets/classNames";
import ModalTxtPlanilla from "../../resumenPlanilla/components/ModalTxtPlanilla";

const EMPRESAS_INFO = {
  "Granjas Peruanas": {
    razonSocial: "GRANJAS PERUANAS CHICKENBABY",
    ruc: "20614310694",
  },
  "Multinacional Service": {
    razonSocial: "MULTINACIONAL SERVICE CORP",
    ruc: "20606198826",
  },
  "Diego Rosales": {
    razonSocial: "DIEGO ALONSO ROSALES SAAVEDRA",
    ruc: "10436760693",
  },
};

const FiltroResumenGratificaciones = ({
  dataFiltros,
  setDataFiltros,
  colaboradores = [],
  selectColaborador,
  setSelectColaborador,
  selectDatosText,
  dataSemana,
}) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const empresaSeleccionada = useMemo(() => {
    if (!dataFiltros?.empresa) return "";
    if (typeof dataFiltros.empresa === "string") return dataFiltros.empresa;
    return Array.from(dataFiltros.empresa)[0] || "";
  }, [dataFiltros?.empresa]);

  const rucEmpresa = EMPRESAS_INFO[empresaSeleccionada]?.ruc || "";

  const totalSeleccionados = selectDatosText?.length || 0;

  const sumaTotal = (selectDatosText || []).reduce((acumulador, item) => {
    return acumulador + Number(item?.dataValidacionTxt?.monto || 0);
  }, 0);

  const formatMoney = (monto) => {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency: "PEN",
    }).format(monto);
  };

  return (
    <section className="flex flex-wrap items-end justify-between px-2 w-full gap-4">
      {/* Lado Izquierdo: Empresa, RUC y Colaborador */}
      <div className="flex flex-wrap items-end gap-4">
        {/* 1. Selector de Empresa */}
        <Select
          className="w-64"
          selectionMode="single"
          isRequired
          classNames={selectClassNames}
          labelPlacement="outside"
          label="Razón Social / Empresa"
          placeholder="Seleccione una empresa..."
          variant="bordered"
          radius="sm"
          size="sm"
          selectedKeys={empresaSeleccionada ? [empresaSeleccionada] : []}
          onSelectionChange={(keys) => {
            setDataFiltros({ ...dataFiltros, empresa: keys });
            if (setSelectColaborador) setSelectColaborador(null);
          }}
        >
          {Object.entries(EMPRESAS_INFO).map(([key, info]) => (
            <SelectItem key={key} textValue={info.razonSocial}>
              <p className="text-[11px] font-medium">{info.razonSocial}</p>
            </SelectItem>
          ))}
        </Select>

        {/* 2. RUC de la Empresa seleccionada */}
        <Input
          className="w-40"
          classNames={inputClassNames}
          labelPlacement="outside"
          label="RUC"
          placeholder="---"
          variant="bordered"
          radius="sm"
          size="sm"
          isReadOnly
          value={rucEmpresa}
        />

        {/* 3. Autocomplete para filtrar por Colaborador */}
        <div className="w-72">
          <Autocomplete
            label="Colaborador"
            labelPlacement="outside"
            aria-label="Seleccionar trabajador"
            placeholder="Todos los colaboradores..."
            variant="bordered"
            radius="sm"
            size="sm"
            isClearable
            selectedKey={selectColaborador ? String(selectColaborador) : null}
            onSelectionChange={(key) => {
              if (setSelectColaborador) {
                setSelectColaborador(key || null);
              }
            }}
            onInputChange={(value) => {
              if (!value.trim() && setSelectColaborador) {
                setSelectColaborador(null);
              }
            }}
            inputProps={{
              classNames: {
                label: "pb-1 text-[0.8rem] text-neutral-800 font-semibold",
                input: "text-xs font-bold text-slate-800 uppercase",
                inputWrapper:
                  "min-h-9 bg-white border border-slate-300 hover:border-slate-400 focus-within:!border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/15 shadow-2xs transition-all",
              },
            }}
          >
            {colaboradores.map((col) => (
              <AutocompleteItem
                key={String(col.id)}
                value={String(col.id)}
                textValue={`${col.apellidos_colaborador} ${col.nombre_colaborador}`}
              >
                <p className="text-[11px] font-semibold text-slate-700 uppercase">
                  {col.apellidos_colaborador} {col.nombre_colaborador}
                </p>
              </AutocompleteItem>
            ))}
          </Autocomplete>
        </div>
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

      {/* Modal para generar TXT */}
      {/* Modal para generar TXT */}
      <ModalTxtPlanilla
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        colaboradores={colaboradores}
        selectDatosText={selectDatosText}
        dataSemana={dataSemana}
        subtipoDefault="G"
      />
    </section>
  );
};

export default FiltroResumenGratificaciones;
