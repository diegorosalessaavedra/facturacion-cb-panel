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
import { tablaClassNames } from "../../../../assets/classNames";

const TablaCargoLaboral = ({
  onOpen,
  cargoLaborales,
  loading,
  setSelectCargoLaboral,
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

            <TableColumn>CARGO</TableColumn>
            <TableColumn>AGRUPACIÓN</TableColumn>
            <TableColumn>ACCIONES</TableColumn>
          </TableHeader>
          <TableBody>
            {cargoLaborales?.map((cargoLaboral, index) => (
              <TableRow className="group" key={cargoLaboral.id}>
                <TableCell className="text-xs py-2">{index + 1}</TableCell>
                <TableCell className="text-xs py-2">
                  {cargoLaboral.cargo}
                </TableCell>
                <TableCell className="text-xs py-2">
                  {cargoLaboral.agrupacion_cargo}
                </TableCell>
                <TableCell className="text-xs py-2">
                  <div className="flex gap-4 items-center">
                    <Tooltip content="Editar">
                      <span>
                        <FaEdit
                          className="text-xl text-amber-500 cursor-pointer"
                          onClick={() => {
                            setSelectModal("editar");
                            setSelectCargoLaboral(cargoLaboral);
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
                            setSelectCargoLaboral(cargoLaboral);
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

export default TablaCargoLaboral;
