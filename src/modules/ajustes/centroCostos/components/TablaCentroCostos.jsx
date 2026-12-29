import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@nextui-org/react";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import { tablaClassNames } from "../../../../assets/classNames";

const TablaCentroCostos = ({
  onOpen,
  setSelectModal,
  centroCostos,
  setSelectedCentroCosto,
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

        <TableColumn>CENTRO COSTOS</TableColumn>
        <TableColumn>GLOSA CENTRO COSTOS</TableColumn>
        <TableColumn>SUB CENTRO COSTOS</TableColumn>
        <TableColumn>SUB GLOSA CENTRO COSTOS</TableColumn>
        <TableColumn>ACCIONES</TableColumn>
      </TableHeader>
      <TableBody>
        {centroCostos?.map((centroCosto, index) => (
          <TableRow className="group" key={centroCosto.id}>
            <TableCell className="text-xs py-2">{index + 1}</TableCell>
            <TableCell className="text-xs py-2">
              {centroCosto.cod_centro_costos}
            </TableCell>
            <TableCell className="text-xs py-2">
              {centroCosto.glosa_centro_costos}
            </TableCell>

            <TableCell className="text-xs py-2">
              {centroCosto.cod_sub_centro_costo}
            </TableCell>
            <TableCell className="text-xs py-2">
              {centroCosto.glosa_sub_centro_costo}
            </TableCell>

            <TableCell className="text-xs py-2">
              <div className="flex items-center gap-2 ">
                <FaEdit
                  className="text-xl text-amber-500 cursor-pointer"
                  onClick={() => {
                    setSelectModal("editar");
                    setSelectedCentroCosto(centroCosto);
                    onOpen();
                  }}
                />

                <FaTrashAlt
                  className="text-lg text-red-500 cursor-pointer"
                  onClick={() => {
                    setSelectModal("eliminar");
                    setSelectedCentroCosto(centroCosto);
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

export default TablaCentroCostos;
