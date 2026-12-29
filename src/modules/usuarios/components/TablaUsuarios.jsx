import React from "react";
import {
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tooltip,
} from "@nextui-org/react";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import { tablaClassNames } from "../../../assets/classNames";

const TablaUsuarios = ({
  onOpen,
  usuarios,
  loading,
  setSelectUsuario,
  setSelectModal,
}) => {
  return (
    <div className="w-full flex items-center">
      {loading ? (
        <Spinner className="m-auto" label="Cargando..." color="success" />
      ) : (
        <Table
          aria-label="Tabla de itinerarios"
          color="default"
          classNames={{
            ...tablaClassNames,
            base: "min-w-full max-h-[75vh] overflow-auto p-4",
          }}
          radius="sm"
          isCompact={true}
          isHeaderSticky
        >
          <TableHeader>
            <TableColumn>#</TableColumn>

            <TableColumn>NOMBRE</TableColumn>
            <TableColumn>DNI</TableColumn>
            <TableColumn>CORREO</TableColumn>
            <TableColumn>TELÉFONO</TableColumn>
            <TableColumn>ROL</TableColumn>
            <TableColumn>ESTADO</TableColumn>
            <TableColumn>ACCIONES</TableColumn>
          </TableHeader>
          <TableBody>
            {usuarios?.map((usuario, index) => (
              <TableRow className="group" key={usuario.id}>
                <TableCell className="text-xs py-2">{index + 1}</TableCell>
                <TableCell className="text-xs py-2">{usuario.nombre}</TableCell>
                <TableCell className="text-xs py-2">{usuario.dni}</TableCell>
                <TableCell className="text-xs py-2">{usuario.correo}</TableCell>
                <TableCell className="text-xs py-2">
                  {usuario.celular}
                </TableCell>
                <TableCell className="text-xs py-2">{usuario.role}</TableCell>
                <TableCell className="text-xs py-2">{usuario.status}</TableCell>
                <TableCell className="text-xs py-2">
                  <div className="flex gap-4 items-center">
                    <Tooltip content="Editar">
                      <span>
                        <FaEdit
                          className="text-xl text-amber-500 cursor-pointer"
                          onClick={() => {
                            setSelectModal("editar");
                            setSelectUsuario(usuario);
                            onOpen();
                          }}
                        />
                      </span>
                    </Tooltip>
                    <Tooltip content="Eliminar" showArrow={true}>
                      <span>
                        <FaTrashAlt
                          className="text-lg text-red-500 cursor-pointer"
                          onClick={() => {
                            setSelectModal("eliminar");
                            setSelectUsuario(usuario);
                            onOpen();
                          }}
                        />
                      </span>
                    </Tooltip>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
};

export default TablaUsuarios;
