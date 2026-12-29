import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@nextui-org/react";
import { tablaClassNames } from "../../../../assets/classNames";

const TablaReporteKardex = ({ productos }) => {
  function cantidadTotal(productos, item) {
    const total = productos.reduce(
      (acumulador, producto) => acumulador + Number(producto[item]),
      0
    );
    return total;
  }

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
        <TableColumn className="min-w-14">#</TableColumn>
        <TableColumn>NOMBRE</TableColumn>
        <TableColumn>CODIGO INTERNO</TableColumn>
        <TableColumn>CODIGO SUNAT</TableColumn>
        <TableColumn>CANT. ENTRADAS</TableColumn>
        <TableColumn>PT. ENTRADAS</TableColumn>
        <TableColumn>CANT. SALIDAS</TableColumn>
        <TableColumn>PT. SALIDAS</TableColumn>
      </TableHeader>
      <TableBody>
        {productos?.map((producto, index) => (
          <TableRow className="group" key={producto.id}>
            <TableCell className="text-xs py-2">{index + 1}</TableCell>
            <TableCell className="text-xs py-2">{producto.nombre}</TableCell>
            <TableCell className="text-xs py-2">
              {producto.codigoInterno}
            </TableCell>
            <TableCell className="text-xs py-2">
              {producto.codigoSunat}
            </TableCell>
            <TableCell className="text-xs py-2">
              {cantidadTotal(producto.productosOrdenCompras, "cantidad")}
            </TableCell>
            <TableCell className="text-xs py-2">
              {cantidadTotal(producto.productosOrdenCompras, "total")}
            </TableCell>
            <TableCell className="text-xs py-2">
              {cantidadTotal(producto.productosCotizaciones, "cantidad")}
            </TableCell>
            <TableCell className="text-xs py-2">
              {cantidadTotal(producto.productosCotizaciones, "total")}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default TablaReporteKardex;
