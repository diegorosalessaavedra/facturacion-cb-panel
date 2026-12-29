import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@nextui-org/react";
import React from "react";
import formatDate from "../../../../../hooks/FormatDate";
import { tablaClassNames } from "../../../../../assets/classNames";

const TablaHistorialCompraProducto = ({ ordenesCompra }) => {
  return (
    <div>
      {" "}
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
          <TableColumn className="min-w-14">#</TableColumn>
          <TableColumn>Proveedor</TableColumn>
          <TableColumn>Autorizado Por</TableColumn>
          <TableColumn></TableColumn>
          <TableColumn>Fecha Emision</TableColumn>
          <TableColumn>Cantidad</TableColumn>
          <TableColumn>Precio Unitario</TableColumn>
          <TableColumn>Stock</TableColumn>
        </TableHeader>
        <TableBody>
          {ordenesCompra?.map((ordenCompra, index) => (
            <TableRow className="group" key={ordenCompra?.id}>
              <TableCell className="text-xs py-2">{index + 1}</TableCell>
              <TableCell className="text-xs py-2">
                {ordenCompra?.ordenesCompra?.proveedor.nombreComercial ||
                  ordenCompra?.ordenesCompra?.proveedor.nombreApellidos}
              </TableCell>
              <TableCell className="text-xs py-2">
                {ordenCompra?.ordenesCompra?.autorizado}
              </TableCell>
              <TableCell className="text-xs py-2">
                {ordenCompra?.nombre}
              </TableCell>
              <TableCell className="text-xs py-2">
                {ordenCompra?.ordenesCompra?.fechaEmision
                  ? formatDate(ordenCompra?.ordenesCompra?.fechaEmision)
                  : ""}
              </TableCell>
              <TableCell className="text-xs py-2">
                {ordenCompra?.cantidad}
              </TableCell>
              <TableCell className="text-xs py-2">
                S/{ordenCompra?.precioUnitario}
              </TableCell>
              <TableCell className="text-xs py-2">
                {ordenCompra?.stock}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default TablaHistorialCompraProducto;
