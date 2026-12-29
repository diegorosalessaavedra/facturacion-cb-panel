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
import formatDate from "../../../../hooks/FormatDate";
import { formatNumber } from "../../../../assets/formats";
import { Link } from "react-router-dom";
import { tablaClassNames, botonColor } from "../../../../assets/classNames";

const TablaMisComprobantes = ({
  comprobantes,
  loading,
  onOpen,
  setSelectModal,
  setSelectComprobante,
  setSelectNota,
}) => {
  const baseUrl = import.meta.env.VITE_LARAVEL_URL;

  return (
    <div className="w-full flex items-center">
      {loading ? (
        <Spinner className="m-auto" label="Cargando..." color="success" />
      ) : (
        <div className="w-full ">
          <Table
            aria-label="Tabla de itinerarios"
            color="default"
            classNames={{
              ...tablaClassNames,
              base: "min-w-full max-h-[70vh] overflow-scroll p-4",
            }}
            radius="sm"
            isCompact={true}
            isHeader
          >
            <TableHeader>
              <TableColumn>#</TableColumn>

              <TableColumn>
                Fecha <br />
                Emisión
              </TableColumn>
              <TableColumn>Vendedor</TableColumn>
              <TableColumn>Cliente</TableColumn>
              <TableColumn>Serie</TableColumn>
              <TableColumn>T.Gravado</TableColumn>
              <TableColumn>T.Igv</TableColumn>
              <TableColumn>Total</TableColumn>
              <TableColumn>Cotizacion</TableColumn>
              <TableColumn>Estado del comprobante</TableColumn>
              <TableColumn>
                Notas de credito <br /> y debito
              </TableColumn>
              <TableColumn>
                Archivos de <br />
                Comprobantes
              </TableColumn>

              <TableColumn>Acciones</TableColumn>
            </TableHeader>
            <TableBody>
              {comprobantes?.map((comprobante, index) => (
                <TableRow className="group" key={comprobante.id}>
                  <TableCell className="min-w-[80px] text-xs  z-10 ">
                    {index + 1}
                  </TableCell>
                  <TableCell className=" min-w-[100px]  text-xs   z-10 ">
                    {formatDate(comprobante.fechaEmision)}
                  </TableCell>
                  <TableCell className=" min-w-[150px] text-[0.7rem]   z-10 ">
                    {comprobante.vendedor}
                  </TableCell>

                  <TableCell className=" min-w-[150px] text-[0.7rem]   z-10 ">
                    {comprobante.cliente.nombreApellidos ||
                      comprobante.cliente.nombreComercial}{" "}
                    <br />
                    <b>{comprobante.cliente.numeroDoc}</b>
                  </TableCell>

                  <TableCell className=" min-w-[150px]  text-xs  ">
                    <b>
                      {comprobante.serie}-{comprobante.numeroSerie}
                    </b>
                    <br />
                    <span className="text-[0.6rem]">
                      {comprobante.tipoComprobante}
                    </span>
                  </TableCell>
                  <TableCell className=" min-w-[110px]  text-xs  ">
                    S/. {formatNumber(comprobante.total_valor_venta)}
                  </TableCell>
                  <TableCell className="min-w-[110px]  text-xs  ">
                    S/. {formatNumber(comprobante.total_igv)}
                  </TableCell>
                  <TableCell
                    className={`min-w-[110px]  text-xs  font-semibold `}
                  >
                    S/. {formatNumber(comprobante.total_venta)}
                  </TableCell>
                  <TableCell className=" min-w-[80px] text-xs">
                    {comprobante?.cotizacion?.saldo
                      ? "Con Cotizacion"
                      : "Sin Cotizacion"}
                  </TableCell>
                  <TableCell
                    className={`min-w-[80p ${
                      comprobante.estado === "ACEPTADA"
                        ? "text-green-600"
                        : "text-red-500"
                    }  text-xs  font-semibold `}
                  >
                    {comprobante?.estado}
                  </TableCell>
                  <TableCell className=" min-w-[180px] text-xs">
                    <div className="w-full flex flex-wrap items-center justify-center">
                      {comprobante.notas_comprobante ? (
                        <Button
                          className={`scale-85 ${botonColor.ver}`}
                          size="sm"
                          onPress={() => {
                            setSelectNota(comprobante.notas_comprobante);
                            setSelectModal("verNota");
                            onOpen();
                          }}
                        >
                          {comprobante.notas_comprobante.tipo_nota ===
                          "NOTA DE CREDITO"
                            ? "VER NC"
                            : "VER NB"}
                        </Button>
                      ) : (
                        "-"
                      )}
                      {comprobante?.notas_comprobante &&
                        comprobante.notas_comprobante.urlXml !== null && (
                          <Button
                            className={`scale-85 ${botonColor.excel}`}
                            size="sm"
                            onPress={async () => {
                              try {
                                const fileName =
                                  comprobante?.notas_comprobante?.urlXml
                                    .split("/")
                                    .pop();
                                const response = await fetch(
                                  `${baseUrl}/api/download-xml?file=${encodeURIComponent(
                                    fileName,
                                  )}`,
                                  {
                                    method: "GET",
                                    headers: {
                                      Accept: "application/xml",
                                    },
                                  },
                                );

                                if (!response.ok)
                                  throw new Error(
                                    "Error al descargar el archivo",
                                  );

                                // Crear blob y descargar
                                const blob = await response.blob();
                                const url = window.URL.createObjectURL(blob);
                                const a = document.createElement("a");
                                a.href = url;
                                a.download = fileName;
                                document.body.appendChild(a);
                                a.click();
                                window.URL.revokeObjectURL(url);
                                a.remove();
                              } catch (error) {
                                console.error("Error:", error);
                                // Aquí podrías mostrar una notificación al usuario
                              }
                            }}
                          >
                            XML
                          </Button>
                        )}

                      {comprobante?.notas_comprobante &&
                        comprobante.notas_comprobante.cdr !== null && (
                          <a
                            href={`${baseUrl + comprobante.notas_comprobante.cdr}`}
                            target="_blank"
                          >
                            <Button
                              className={`scale-85 ${botonColor.descargar}`}
                              size="sm"
                            >
                              CDR
                            </Button>
                          </a>
                        )}
                    </div>
                  </TableCell>
                  <TableCell className=" min-w-[180px] text-xs   ">
                    <div className="w-full flex flex-wrap items-center justify-center">
                      {comprobante.urlXml !== null && (
                        <Button
                          className={`scale-85 ${botonColor.excel}`}
                          size="sm"
                          onPress={async () => {
                            try {
                              const fileName = comprobante.urlXml
                                .split("/")
                                .pop();
                              const response = await fetch(
                                `${baseUrl}/api/download-xml?file=${encodeURIComponent(
                                  fileName,
                                )}`,
                                {
                                  method: "GET",
                                  headers: {
                                    Accept: "application/xml",
                                  },
                                },
                              );

                              if (!response.ok)
                                throw new Error(
                                  "Error al descargar el archivo",
                                );

                              // Crear blob y descargar
                              const blob = await response.blob();
                              const url = window.URL.createObjectURL(blob);
                              const a = document.createElement("a");
                              a.href = url;
                              a.download = fileName;
                              document.body.appendChild(a);
                              a.click();
                              window.URL.revokeObjectURL(url);
                              a.remove();
                            } catch (error) {
                              console.error("Error:", error);
                              // Aquí podrías mostrar una notificación al usuario
                            }
                          }}
                        >
                          XML
                        </Button>
                      )}
                      <Button
                        className={`scale-85 ${botonColor.pdf}`}
                        size="sm"
                        onPress={() => {
                          setSelectComprobante(comprobante);
                          setSelectModal("verComprobante");
                          onOpen();
                        }}
                      >
                        PDF
                      </Button>
                      {comprobante.cdr !== null && (
                        <a
                          href={`${baseUrl + comprobante.cdr}`}
                          target="_blank"
                        >
                          <Button
                            className={`scale-85 ${botonColor.descargar}`}
                            size="sm"
                          >
                            CDR
                          </Button>
                        </a>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="min-w-[80px] text-xs ">
                    <div className="w-full flex flex-wrap items-center justify-center">
                      {(() => {
                        if (comprobante.notas_comprobante !== null) {
                          return "-";
                        }

                        // 👇 CORRECCIÓN AQUÍ
                        if (
                          comprobante.tipoComprobante === "NOTA DE VENTA" ||
                          comprobante.tipoComprobante === "MERMA"
                        ) {
                          return (
                            <Button
                              className={`scale-85 ${botonColor.eliminar}`}
                              size="sm"
                              onPress={() => {
                                setSelectModal("anular");
                                setSelectComprobante(comprobante);
                                onOpen();
                              }}
                            >
                              ANULAR
                            </Button>
                          );
                        }

                        if (comprobante.estado !== "ACEPTADA") {
                          return "-";
                        }

                        return (
                          <Link
                            to={`/comprobantes/nota-credito-debito/${comprobante.id}`}
                          >
                            <Button
                              className={`scale-85 ${botonColor.crear}`}
                              size="sm"
                            >
                              NUEVA NOTA
                            </Button>
                          </Link>
                        );
                      })()}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default TablaMisComprobantes;
