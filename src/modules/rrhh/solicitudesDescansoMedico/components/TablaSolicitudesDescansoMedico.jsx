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

const TablaSolicitudesDescansoMedico = ({
  loading,
  solicitudesDescansoMedico,
  onOpen,
  setSelectDescansoMedico,
  setSelectModal,
}) => {
  return (
    <div>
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
            <TableColumn>
              FECHA DE <br /> SOLICITUD
            </TableColumn>

            <TableColumn>FECHA DE INICO</TableColumn>
            <TableColumn>FECHA FINAL</TableColumn>
            <TableColumn>ARCHIVO ADJUNTO</TableColumn>
            <TableColumn>DIAGNOSTICO</TableColumn>
            <TableColumn>ESTADO</TableColumn>
          </TableHeader>
          <TableBody>
            {solicitudesDescansoMedico?.map((item, index) => (
              <TableRow className="group" key={item.id}>
                <TableCell className="text-xs py-2">{index + 1}</TableCell>
                <TableCell className="text-xs py-2">
                  {item.colaborador.nombre_colaborador}{" "}
                  {item.colaborador.apellidos_colaborador}
                </TableCell>

                <TableCell className="text-xs py-2">
                  {item.fecha_solicitud}
                </TableCell>

                <TableCell className="text-xs py-2">
                  {item.periodo_inicio}
                </TableCell>
                <TableCell className="text-xs py-2">
                  {item.periodo_final}
                </TableCell>
                <TableCell className="text-xs py-2">
                  <a
                    href={`${import.meta.env.VITE_LARAVEL_URL}/descanzoMedico/${
                      item?.archivo_descanso_medico
                    }`}
                    target="_blank"
                  >
                    {" "}
                    <Button className={botonColor.ver} size="sm">
                      Ver documento
                    </Button>
                  </a>{" "}
                </TableCell>

                <TableCell className="text-xs py-2  text-blue-500">
                  {item.titulo_descanso_medico}{" "}
                </TableCell>

                <TableCell className="text-xs py-2">
                  <Button
                    className={`text-white text-xs ${
                      item.pendiente_autorizacion === "PENDIENTE"
                        ? "bg-accion-editar text-slate-900"
                        : item.pendiente_autorizacion === "ACEPTADO"
                        ? "bg-accion-guardar"
                        : "bg-accion-eliminar"
                    }`}
                    size="sm"
                    onPress={() => {
                      setSelectDescansoMedico(item);
                      setSelectModal("cambiar_estado");
                      onOpen();
                    }}
                  >
                    {item.pendiente_autorizacion}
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

export default TablaSolicitudesDescansoMedico;
