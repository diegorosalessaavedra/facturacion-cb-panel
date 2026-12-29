import {
  Chip,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@nextui-org/react";
import React from "react";
import { FaTrashAlt } from "react-icons/fa";

const TablaEncargados = ({
  onOpen,
  setSelectModal,
  encargados,
  setSelectedEncargado,
  handleCambiarStatus,
}) => {
  return (
    <Table
      aria-label="Tabla de itinerarios"
      color="default"
      isStriped
      classNames={{
        base: "min-w-full  overflow-hidden  p-4 ",
        wrapper: "p-0",
      }}
      radius="sm"
      isCompact={true}
      isHeaderSticky
    >
      <TableHeader>
        <TableColumn className=" text-xs text-white  bg-blue-700">
          #
        </TableColumn>

        <TableColumn className=" text-xs text-white  bg-blue-700">
          NOMBRE
        </TableColumn>
        <TableColumn className=" text-xs text-white  bg-blue-700">
          CARGO
        </TableColumn>
        <TableColumn className=" text-xs text-white  bg-blue-700">
          ESTADO
        </TableColumn>
        <TableColumn className=" text-xs text-white  bg-blue-700">
          ACCIONES{" "}
        </TableColumn>
      </TableHeader>
      <TableBody>
        {encargados?.map((encargado, index) => (
          <TableRow key={encargado.id}>
            <TableCell className="text-xs py-2">{index + 1}</TableCell>
            <TableCell className="text-xs py-2">{encargado.nombre}</TableCell>
            <TableCell className="text-xs py-2">{encargado.cargo}</TableCell>
            <TableCell className="text-xs py-2">
              <Chip
                size="sm"
                variant="flat"
                color={encargado.status === "disabled" ? "danger" : "success"}
              >
                {encargado.status === "disabled" ? "Desactivado" : "Activo"}
              </Chip>
            </TableCell>

            <TableCell className="text-xs py-2">
              <div className="flex items-center gap-3">
                <Switch
                  size="sm"
                  color="success"
                  aria-label={`Activar o desactivar a ${encargado.nombre}`}
                  isSelected={encargado.status !== "disabled"}
                  onValueChange={(activo) =>
                    handleCambiarStatus(
                      encargado,
                      activo ? "active" : "disabled",
                    )
                  }
                />
                <FaTrashAlt
                  className="text-lg text-red-500 cursor-pointer"
                  onClick={() => {
                    setSelectModal("eliminar");
                    setSelectedEncargado(encargado);
                    onOpen();
                  }}
                />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default TablaEncargados;
