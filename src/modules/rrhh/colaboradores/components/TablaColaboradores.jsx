import React from "react";
import {
  Button,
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
import { IoDocumentTextSharp } from "react-icons/io5";
import { GoAlertFill } from "react-icons/go";
import { MdDangerous } from "react-icons/md";
import { tablaClassNames, botonColor } from "../../../../assets/classNames";

const TablaColaboradores = ({
  onOpen,
  colaboradores,
  loading,
  setSelectColaborador,
  setSelectModal,
}) => {
  const parseFecha = (fecha) => {
    const [dia, mes, anio] = fecha?.split("/");
    return new Date(`${anio}-${mes}-${dia}`);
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
    <div className="w-full flex items-center">
      {loading ? (
        <Spinner className="m-auto" label="Cargando..." color="success" />
      ) : (
        <Table
          aria-label="Tabla de itinerarios"
          color="default"
          classNames={{
            ...tablaClassNames,
            base: "min-w-full p-4",
            wrapper: `${tablaClassNames.wrapper} max-h-[calc(100vh-290px)] overflow-y-auto`,
          }}
          radius="sm"
          isCompact={true}
          isHeaderSticky
        >
          <TableHeader>
            <TableColumn>#</TableColumn>
            <TableColumn>EMPRESA</TableColumn>
            <TableColumn>NOMBRE Y APELLIDOS</TableColumn>
            <TableColumn>DNI</TableColumn>
            {/* <TableColumn>TELÉFONO</TableColumn>
            <TableColumn>CORREO</TableColumn> */}
            {/* <TableColumn>DIRRECCIÓN DE DOMICILIO</TableColumn> */}
            <TableColumn>CARGO LABORAL</TableColumn>
            <TableColumn>DIAS POR VENCER</TableColumn>
            <TableColumn>CONTRATOS</TableColumn>
            <TableColumn>MEMOS</TableColumn>
            <TableColumn>SUELDOS</TableColumn>
            <TableColumn>VER PERFIL</TableColumn>
            <TableColumn>ACCIONES</TableColumn>
          </TableHeader>
          <TableBody>
            {colaboradores?.map((colaborador, index) => (
              <TableRow className="group" key={colaborador.id}>
                <TableCell className="text-xs py-2">{index + 1}</TableCell>
                <TableCell className="text-xs py-2">
                  {colaborador.empresa}
                </TableCell>
                <TableCell className="text-xs py-2">
                  {colaborador.apellidos_colaborador}{" "}
                  {colaborador.nombre_colaborador}
                </TableCell>
                <TableCell className="text-xs py-2">
                  {colaborador.dni_colaborador}
                </TableCell>
                {/* <TableCell className="text-xs py-2">
                  {colaborador.telefono_colaborador}
                </TableCell>
                <TableCell className="text-xs py-2">
                  {colaborador.correo_colaborador}
                </TableCell> */}
                {/* <TableCell className="text-xs py-2">
                  {colaborador.direccion_colaborador}
                </TableCell> */}
                <TableCell className="text-xs py-2">
                  {colaborador.cargo_laboral?.cargo}
                </TableCell>
                <TableCell className="text-xs py-2">
                  <p
                    className={`text-xs py-2 ${
                      colaborador.contratos[0]?.estado_contrato === "expirado"
                        ? "text-red-500"
                        : ""
                    }`}
                  >
                    {colaborador.contratos.length > 0
                      ? colaborador.contratos[0]?.estado_contrato === "expirado"
                        ? colaborador.contratos[0]?.estado_contrato
                        : `${calcularDiasRestantes(
                            colaborador.contratos[0]?.fecha_inicio,
                            colaborador.contratos[0]?.fecha_final,
                          )} días restantes`
                      : "sin contratos"}
                  </p>
                </TableCell>

                <TableCell className="text-xs py-2">
                  <Button
                    onPress={() => {
                      setSelectModal("ver_contratos");
                      setSelectColaborador(colaborador);
                      onOpen();
                    }}
                    size="sm"
                    color="secondary"
                  >
                    Ver contratos
                  </Button>{" "}
                </TableCell>
                <TableCell className="text-xs py-2">
                  <Button
                    onPress={() => {
                      setSelectModal("ver_memos");
                      setSelectColaborador(colaborador);
                      onOpen();
                    }}
                    size="sm"
                    color="warning"
                  >
                    Ver memos
                  </Button>
                </TableCell>
                <TableCell className="text-xs py-2">
                  <Button
                    onPress={() => {
                      setSelectModal("ver_sueldos");
                      setSelectColaborador(colaborador);
                      onOpen();
                    }}
                    size="sm"
                    color="success"
                  >
                    Ver Sueldos
                  </Button>
                </TableCell>
                <TableCell className="text-xs py-2">
                  <Button
                    onPress={() => {
                      setSelectModal("verMas");
                      setSelectColaborador(colaborador);
                      onOpen();
                    }}
                    size="sm"
                    className={botonColor.crear}
                  >
                    Ver perfil
                  </Button>
                </TableCell>
                <TableCell className="text-xs py-2">
                  <div className="flex gap-4 items-center">
                    <Tooltip content="Editar" size="sm" showArrow={true}>
                      <span>
                        <FaEdit
                          className="text-xl text-amber-500 cursor-pointer"
                          onClick={() => {
                            setSelectModal("editar");
                            setSelectColaborador(colaborador);
                            onOpen();
                          }}
                        />
                      </span>
                    </Tooltip>
                    <Tooltip content="Eliminar" size="sm" showArrow={true}>
                      <span>
                        <FaTrashAlt
                          className="text-lg text-red-500 cursor-pointer"
                          onClick={() => {
                            setSelectModal("eliminar");
                            setSelectColaborador(colaborador);
                            onOpen();
                          }}
                        />
                      </span>
                    </Tooltip>
                    <Tooltip
                      content="Agregar Contrato"
                      size="sm"
                      showArrow={true}
                    >
                      <span>
                        <IoDocumentTextSharp
                          className="text-xl text-purple-600 cursor-pointer"
                          onClick={() => {
                            setSelectModal("agregar_contrato");
                            setSelectColaborador(colaborador);
                            onOpen();
                          }}
                        />
                      </span>
                    </Tooltip>
                    <Tooltip content="Agregar memo" size="sm" showArrow={true}>
                      <span>
                        <GoAlertFill
                          className="text-xl text-amber-400 cursor-pointer"
                          onClick={() => {
                            setSelectModal("agregar_memo");
                            setSelectColaborador(colaborador);
                            onOpen();
                          }}
                        />
                      </span>
                    </Tooltip>
                    <Tooltip
                      content="Dar de baja al colaborador"
                      size="sm"
                      showArrow={true}
                    >
                      <span>
                        <MdDangerous
                          className="text-xl text-red-600 cursor-pointer"
                          onClick={() => {
                            setSelectModal("dar_baja");
                            setSelectColaborador(colaborador);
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

export default TablaColaboradores;
