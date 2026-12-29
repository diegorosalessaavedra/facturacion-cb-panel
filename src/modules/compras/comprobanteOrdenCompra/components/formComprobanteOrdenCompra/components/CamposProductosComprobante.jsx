import {
  Divider,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@nextui-org/react";
import React from "react";
import {
  formatCantidad,
  formatNumber,
} from "../../../../../../assets/formats";
import { tablaClassNames } from "../../../../../../assets/classNames";

const CamposProductosComprobante = ({ selectCotizacion }) => {
  const total = selectCotizacion.productos.reduce(
    (acc, producto) => acc + Number(producto.total),
    0
  );

  return (
    <div>
      <h3>Productos</h3>
      <Divider />

      <div>
        <Table
          aria-label="Tabla de itinerarios"
          color="default"
          classNames={{
            ...tablaClassNames,
            base: "min-w-full overflow-hidden p-2",
          }}
          radius="sm"
          isCompact={true}
          isHeaderSticky
        >
          <TableHeader>
            <TableColumn>#</TableColumn>

            <TableColumn>Nombre</TableColumn>
            <TableColumn>Cantidad</TableColumn>
            <TableColumn>Stock</TableColumn>
            <TableColumn>Precio Total</TableColumn>
          </TableHeader>
          <TableBody>
            {selectCotizacion?.productos?.map((producto, index) => (
              <TableRow className="group" key={producto.id}>
                <TableCell className="min-w-[80px] text-xs sticky left-[0px] z-10 bg-white">
                  {index + 1}
                </TableCell>
                <TableCell className="min-w-[80px] text-xs sticky left-[0px] z-10 bg-white">
                  {producto?.producto.nombre}
                </TableCell>
                <TableCell className=" min-w-[80px]  text-xs sticky left-[80px] z-10 bg-white">
                  {formatCantidad(producto.cantidad)}
                </TableCell>
                <TableCell className=" min-w-[80px] text-xs sticky left-[160px] z-10 bg-white">
                  {formatCantidad(producto.producto.stock)}
                </TableCell>
                <TableCell className=" min-w-[80px] text-xs sticky left-[160px] z-10 bg-white">
                  S/ {formatNumber(producto.total)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="w-full flex items-center justify-end gap-3 pr-16">
        <h3 className="text-sm font-semibold">Total:</h3>
        <h4 className="text-sm font-semibold">S/ {formatNumber(total)}</h4>
      </div>
    </div>
  );
};

export default CamposProductosComprobante;
