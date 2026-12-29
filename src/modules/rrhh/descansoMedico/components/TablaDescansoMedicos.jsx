import {
  Button,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@nextui-org/react";
import { tablaClassNames, botonColor } from "../../../../assets/classNames";

const TablaDescansoMedicos = ({
  onOpen,
  descansoMedicos,
  loading,
  setSelectColaborador,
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
            base: "min-w-full h-[75vh] p-4",
          }}
          radius="sm"
          isCompact={true}
          isHeaderSticky
        >
          <TableHeader>
            <TableColumn>#</TableColumn>

            <TableColumn>NOMBRE Y APELLIDO</TableColumn>
            <TableColumn>DNI</TableColumn>
            <TableColumn>TELÉFONO</TableColumn>
            <TableColumn>CORREO</TableColumn>
            <TableColumn>DESCANSOS MEDICOS</TableColumn>
            <TableColumn className="text-center">
              AGREGAR <br />
              DESCANSO MEDICO
            </TableColumn>
          </TableHeader>
          <TableBody>
            {descansoMedicos?.map((colaborador, index) => (
              <TableRow className="group" key={colaborador.id}>
                <TableCell className="text-xs py-2">{index + 1}</TableCell>
                <TableCell className="text-xs py-2">
                  {colaborador.apellidos_colaborador}{" "}
                  {colaborador.nombre_colaborador}
                </TableCell>
                <TableCell className="text-xs py-2">
                  {colaborador.dni_colaborador}
                </TableCell>
                <TableCell className="text-xs py-2">
                  {colaborador.telefono_colaborador}
                </TableCell>
                <TableCell className="text-xs py-2">
                  {colaborador.correo_colaborador}
                </TableCell>
                <TableCell className="text-xs py-2 text-center">
                  <Button
                    className={botonColor.ver}
                    onPress={() => {
                      setSelectModal("verMas");
                      setSelectColaborador(colaborador);
                      onOpen();
                    }}
                    size="sm"
                  >
                    Ver D. Medicos
                  </Button>
                </TableCell>
                <TableCell className="text-xs py-2 text-center">
                  <Button
                    onPress={() => {
                      setSelectModal("nuevo");
                      setSelectColaborador(colaborador);
                      onOpen();
                    }}
                    size="sm"
                    className={botonColor.crear}
                  >
                    Agregar D. Medico
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
};

export default TablaDescansoMedicos;
