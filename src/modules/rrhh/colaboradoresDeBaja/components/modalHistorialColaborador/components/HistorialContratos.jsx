import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Chip,
} from "@nextui-org/react";
import { tablaClassNames } from "../../../../../../assets/classNames";
const HistorialContratos = ({ contratos }) => {
  const parseFecha = (fecha) => {
    const [dia, mes, anio] = fecha.split("/");
    return new Date(`${anio}-${mes}-${dia}`); // formato aceptado por Date
  };

  const calcularDiasRestantes = (fechaInicio, fechaFinal) => {
    const inicio = parseFecha(fechaInicio);
    const fin = parseFecha(fechaFinal);
    const ahora = new Date();

    if (!inicio || !fin) return "Fecha inválida";

    return fin < ahora
      ? -Math.floor((ahora - fin) / (1000 * 60 * 60 * 24))
      : Math.ceil((fin - ahora) / (1000 * 60 * 60 * 24));
  };

  return (
    <Table
      aria-label="Tabla de itinerarios"
      color="default"
      classNames={{
        ...tablaClassNames,
        base: "min-w-full max-h-[75vh] p-4",
      }}
      radius="sm"
      isCompact={true}
      isHeaderSticky
    >
      <TableHeader>
        <TableColumn>#</TableColumn>

        <TableColumn>TIPO DE CONTRATO</TableColumn>
        <TableColumn>FECHA DE INICIO</TableColumn>
        <TableColumn>FECHA FINAL</TableColumn>
        <TableColumn>
          DIAS POR <br />
          VENCER
        </TableColumn>
        <TableColumn>ARCHIVO ADJUNTO</TableColumn>
      </TableHeader>
      <TableBody>
        {contratos?.map((contrato, index) => (
          <TableRow className="group" key={contrato.id}>
            <TableCell className="text-xs py-2">{index + 1}</TableCell>
            <TableCell className="text-xs py-2">
              {contrato.tipo_contrato}
            </TableCell>
            <TableCell className="text-xs py-2">
              {contrato.fecha_inicio}
            </TableCell>
            <TableCell className="text-xs py-2">
              {contrato.fecha_final}
            </TableCell>
            <TableCell className="text-xs py-2">
              {calcularDiasRestantes(
                contrato.fecha_inicio,
                contrato.fecha_final
              )}{" "}
              días restantes
            </TableCell>
            <TableCell className="text-xs py-2">
              <a
                href={`${import.meta.env.VITE_LARAVEL_URL}/contratos/${
                  contrato.documento_contrato
                }`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Chip color="danger" size="sm">
                  Ver Archivo{" "}
                </Chip>
              </a>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default HistorialContratos;
