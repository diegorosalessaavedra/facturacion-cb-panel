import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  useDisclosure,
} from "@nextui-org/react";
import { useCallback, useEffect, useState } from "react";
import ModalAgregarProducto from "./ModalAgregarProducto";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import ModalEditarProductoCotizacion from "./ModalEditarProductoCotizacion";
import {
  formatCantidad,
  formatNumber,
  formatPrecio,
} from "../../../../../../assets/formats";
import config from "../../../../../../utils/getToken";
import axios from "axios";
import { botonColor } from "../../../../../../assets/classNames";

const TablaAgregarProducto = ({
  productos,
  setProductos,
  tipoOperacion,
  monto,
  tipo_productos,
  isMerma,
  activeDiesPriceInput = false,
}) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [selectModal, setSelectModal] = useState();
  const [selectProduct, setSelectProduct] = useState();
  const [centroCostos, setCentroCostos] = useState([]);

  const eliminarProducto = (id) => {
    setProductos((prevProductos) =>
      prevProductos.filter((producto) => producto.id !== id),
    );
  };
  const saveEditedProduct = (updatedProducto) => {
    setProductos((prev) =>
      prev.map((prod) =>
        prod.id === updatedProducto.id ? updatedProducto : prod,
      ),
    );
  };

  const total = productos?.reduce(
    (acc, producto) => acc + Number(producto.total),
    0,
  );

  const opGravadas = total / 1.18;

  const handleFindCentroCostos = useCallback(async () => {
    try {
      const url = `${import.meta.env.VITE_URL_API}/ajustes/centro-costos`;
      const response = await axios.get(url, config);

      setCentroCostos(response.data.centroCostos || []);
    } catch (error) {
      console.error("Error al obtener centros de costos:", error);
      setCentroCostos([]);
    }
  }, []);

  useEffect(() => {
    handleFindCentroCostos();
  }, [handleFindCentroCostos]);

  const columns = [
    { key: "index", label: "#" },
    { key: "nombre", label: "Nombre" },
    ...(tipo_productos === "Costos y gastos"
      ? [{ key: "descripcion", label: "Descripción" }]
      : []),
    ...(tipo_productos !== "Costos y gastos"
      ? [{ key: "stockDisponible", label: "Stock Disponible" }]
      : []),

    { key: "cantidad", label: "Cantidad" },
    { key: "precioUnitario", label: "Precio Unitario" },
    { key: "subtotal", label: "Precio Total" },
    { key: "acciones", label: "Acciones" },
  ];

  return (
    <div className="w-full  flex flex-col gap-2">
      {selectModal === "agregar" && (
        <ModalAgregarProducto
          onOpenChange={onOpenChange}
          isOpen={isOpen}
          setProductos={setProductos}
          tipo_productos={tipo_productos || "Comercialización y servicios"}
          centroCostos={centroCostos}
          activeDiesPriceInput={activeDiesPriceInput}
        />
      )}
      {selectModal === "editar" && (
        <ModalEditarProductoCotizacion
          key={selectProduct.id}
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          selectProduct={selectProduct}
          centroCostos={centroCostos}
          tipo_productos={tipo_productos}
          onSave={saveEditedProduct}
          activeDiesPriceInput={activeDiesPriceInput}
        />
      )}
      <Button
        className={`ml-2 w-32 h-9 ${botonColor.crear}`}
        size="sm"
        onPress={() => {
          onOpen();
          setSelectModal("agregar");
        }}
      >
        Agregar Producto
      </Button>
      <Table
        aria-label="Tabla de itinerarios"
        color="default"
        isStriped
        classNames={{
          base: "min-w-full  overflow-hidden  p-2 ",
          wrapper: "p-0",
        }}
        radius="sm"
        isCompact={true}
        isHeaderSticky
      >
        <TableHeader columns={columns}>
          {(column) => (
            <TableColumn
              key={column.key}
              className=" min-w-14 text-xs text-white bg-black"
            >
              {column.label}
            </TableColumn>
          )}
        </TableHeader>
        <TableBody>
          {productos?.map((producto, index) => (
            <TableRow key={producto.id}>
              {(columnKey) => {
                switch (columnKey) {
                  case "index":
                    return (
                      <TableCell className="text-xs py-2">
                        {index + 1}
                      </TableCell>
                    );
                  case "nombre":
                    return (
                      <TableCell className="text-xs py-2">
                        {producto.nombre}
                      </TableCell>
                    );
                  case "descripcion":
                    return (
                      <TableCell className="text-xs py-2">
                        {producto.descripcion}
                      </TableCell>
                    );
                  case "stockDisponible":
                    return (
                      <TableCell className="text-xs py-2">
                        {formatCantidad(producto.stock)}
                      </TableCell>
                    );
                  case "cantidad":
                    return (
                      <TableCell className="text-xs py-2">
                        {formatCantidad(producto.cantidad)}
                      </TableCell>
                    );
                  case "precioUnitario":
                    return (
                      <TableCell className="text-xs py-2">
                        S/ {formatPrecio(producto.precioUnitario)}
                      </TableCell>
                    );
                  case "subtotal":
                    return (
                      <TableCell className="text-xs py-2">
                        S/ {formatNumber(producto.total)}
                      </TableCell>
                    );

                  case "acciones":
                    return (
                      <TableCell className="text-xs py-2">
                        <div className="flex items-center gap-2">
                          <FaEdit
                            className="text-xl text-amber-500 cursor-pointer"
                            onClick={() => {
                              setSelectModal("editar");
                              setSelectProduct(producto);
                              onOpen();
                            }}
                          />

                          <FaTrashAlt
                            className="text-lg text-red-500 cursor-pointer"
                            onClick={() => {
                              eliminarProducto(producto.id);
                            }}
                          />
                        </div>
                      </TableCell>
                    );
                  default:
                    return <TableCell className="text-xs py-2">-</TableCell>;
                }
              }}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className=" w-full flex flex-col items-end pr-6">
        {tipoOperacion === "OPERACIÓN SUJETA A DETRACCIÓN" && (
          <div className=" flex text-sm gap-2 justify-end ">
            <p>M. DETRACCIÓN:</p>
            <span className="min-w-28">S/{formatNumber(monto)}</span>
          </div>
        )}
        {!isMerma && (
          <>
            <div className=" flex text-sm gap-2 justify-end ">
              <p>OP. GRAVADAS:</p>
              <span className="min-w-28">S/{formatNumber(opGravadas)}</span>
            </div>
            <div className="text-sm  flex gap-2 justify-end ">
              <p>IGV:</p>
              <span className="min-w-28">
                S/{formatNumber(opGravadas * 0.18)}
              </span>
            </div>
          </>
        )}
        <div className="text-sm  flex gap-2 justify-end font-semibold">
          <p>TOTAL A PAGAR :</p>
          <span className="min-w-28">S/{formatNumber(total)}</span>
        </div>
        {tipoOperacion === "OPERACIÓN SUJETA A DETRACCIÓN" && (
          <div className="text-sm  flex gap-2 justify-end">
            <p>M. PENDIENTE: </p>
            <span className="min-w-28">S/{formatNumber(total - monto)}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TablaAgregarProducto;
