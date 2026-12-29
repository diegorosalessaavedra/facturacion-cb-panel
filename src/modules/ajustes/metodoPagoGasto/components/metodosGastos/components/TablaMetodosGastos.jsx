import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@nextui-org/react";
import React from "react";
import { FaTrashAlt } from "react-icons/fa";
import { tablaClassNames } from "../../../../../../assets/classNames";

const TablaMetodosGastos = ({
  onOpen,
  setSelectModal,
  metodosGastos,
  setSelectGasto,
}) => {
  return (
    <Table
      aria-label="Tabla de itinerarios"
      color="default"
      classNames={{
        ...tablaClassNames,
        base: "min-w-full overflow-hidden p-4",
      }}
      radius="sm"
      isCompact={true}
      isHeaderSticky
    >
      <TableHeader>
        <TableColumn>#</TableColumn>

        <TableColumn>DESCRIPCIÓN</TableColumn>
        <TableColumn>ACCIONES</TableColumn>
      </TableHeader>
      <TableBody>
        {metodosGastos?.map((gasto, index) => (
          <TableRow className="group" key={gasto.id}>
            <TableCell className="text-xs py-2 min-w-10">{index + 1}</TableCell>
            <TableCell className="text-xs py-2 w-full">
              {gasto.descripcion}
            </TableCell>
            <TableCell className="text-xs py-2">
              <FaTrashAlt
                className="text-lg text-red-500 cursor-pointer"
                onClick={() => {
                  setSelectModal("eliminar");
                  setSelectGasto(gasto);
                  onOpen();
                }}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default TablaMetodosGastos;
