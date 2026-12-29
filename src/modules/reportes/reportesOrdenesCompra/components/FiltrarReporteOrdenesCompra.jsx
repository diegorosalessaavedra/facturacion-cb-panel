import React from "react";
import {
  inputClassNames,
  selectClassNames,
} from "../../../../assets/classNames";
import { Button, Input, Select, SelectItem } from "@nextui-org/react";

const FiltrarReporteOrdenesCompra = ({
  fechaInicio,
  setFechaInicio,
  fechaFinal,
  setFechaFinal,
  handleFindoOrdenesCompra,
  setEstadoPago,
  estadoPago,
  validados,
  setValidados,
}) => {
  const handleSelectEstadoPago = (e) => {
    setEstadoPago(e.target.value);
  };

  const handleSelectValidados = (e) => {
    setValidados(e.target.value);
  };
  return (
    <form className="w-full p-3 rounded-md bg-slate-50 border border-slate-200">
      <div className="w-full flex flex-wrap gap-3 items-end">
        <Input
          className="w-full max-w-[170px]"
          classNames={inputClassNames}
          value={fechaInicio}
          onChange={(e) => setFechaInicio(e.target.value)}
          labelPlacement="outside"
          type="date"
          variant="bordered"
          label="Emisión desde"
          id="fechaFinal"
          radius="sm"
          size="sm"
        />
        <Input
          className="w-full max-w-[170px] "
          classNames={inputClassNames}
          value={fechaFinal}
          onChange={(e) => setFechaFinal(e.target.value)}
          labelPlacement="outside"
          type="date"
          variant="bordered"
          label="Emisión hasta"
          id="fechaInicio"
          radius="sm"
          size="sm"
        />
        <Select
          className="w-full max-w-[170px]"
          label="Estado de pago"
          labelPlacement="outside"
          variant="bordered"
          selectedKeys={[estadoPago]}
          radius="sm"
          size="sm"
          onChange={handleSelectEstadoPago}
          classNames={selectClassNames}
        >
          <SelectItem key="TODOS">TODOS</SelectItem>
          <SelectItem key="PENDIENTE">PENDIENTE</SelectItem>
          <SelectItem key="CANCELADO">CANCELADO</SelectItem>
        </Select>
        <Select
          className="w-full max-w-[170px]"
          label="Validación"
          labelPlacement="outside"
          variant="bordered"
          selectedKeys={[validados]}
          radius="sm"
          size="sm"
          onChange={handleSelectValidados}
          classNames={selectClassNames}
        >
          <SelectItem key="TODOS">TODOS</SelectItem>
          <SelectItem key="VALIDADOS">VALIDADOS</SelectItem>
          <SelectItem key="NO VALIDADOS">NO VALIDADOS</SelectItem>
        </Select>
        <Button
          onPress={() => handleFindoOrdenesCompra()}
          className="h-9 px-6 bg-slate-900 text-white"
          radius="sm"
          size="sm"
        >
          Filtrar
        </Button>
      </div>
    </form>
  );
};

export default FiltrarReporteOrdenesCompra;
