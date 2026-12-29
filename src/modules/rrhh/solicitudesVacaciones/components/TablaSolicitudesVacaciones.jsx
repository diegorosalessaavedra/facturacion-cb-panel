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

const TablaSolicitudesVacaciones = ({
  loading,
  solicitudesVacaciones,
  onOpen,
  setSelectSolicitdesVacaciones,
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

            <TableColumn>ARCHIVO ADJUNTO</TableColumn>
            <TableColumn>FECHA DE INICO</TableColumn>
            <TableColumn>FECHA FINAL</TableColumn>
            <TableColumn>DIAS TOTALES</TableColumn>
            <TableColumn>ESTADO</TableColumn>
          </TableHeader>
          <TableBody>
            {solicitudesVacaciones?.map((vacacionesSolicitada, index) => (
              <TableRow className="group" key={vacacionesSolicitada.id}>
                <TableCell className="text-xs py-2">{index + 1}</TableCell>
                <TableCell className="text-xs py-2">
                  {vacacionesSolicitada.colaborador.nombre_colaborador}{" "}
                  {vacacionesSolicitada.colaborador.apellidos_colaborador}
                </TableCell>

                <TableCell className="text-xs py-2">
                  {vacacionesSolicitada.fecha_solicitud}
                </TableCell>

                <TableCell className="text-xs py-2">
                  <a
                    href={`${import.meta.env.VITE_LARAVEL_URL}/solped/${
                      vacacionesSolicitada?.solicitud_adjunto
                    }`}
                    target="_blank"
                  >
                    <Button className={botonColor.ver} size="sm">
                      Ver archivo
                    </Button>
                  </a>
                </TableCell>
                <TableCell className="text-xs py-2">
                  {vacacionesSolicitada.fecha_inicio}
                </TableCell>
                <TableCell className="text-xs py-2">
                  {vacacionesSolicitada.fecha_final}
                </TableCell>
                <TableCell className="text-xs py-2  text-blue-500">
                  {vacacionesSolicitada.dias_totales} días
                </TableCell>

                <TableCell className="text-xs py-2">
                  <Button
                    className={`text-white text-xs ${
                      vacacionesSolicitada.pendiente_autorizacion ===
                      "PENDIENTE"
                        ? "bg-accion-editar text-slate-900"
                        : vacacionesSolicitada.pendiente_autorizacion ===
                          "ACEPTADO"
                        ? "bg-accion-guardar"
                        : "bg-accion-eliminar"
                    }`}
                    size="sm"
                    onPress={() => {
                      setSelectSolicitdesVacaciones(vacacionesSolicitada);
                      setSelectModal("cambiar_estado");
                      onOpen();
                    }}
                  >
                    {vacacionesSolicitada.pendiente_autorizacion}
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

export default TablaSolicitudesVacaciones;
