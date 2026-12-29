import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@nextui-org/react";
import React, { useEffect, useState } from "react";
import { numeroALetras } from "../../../../assets/numeroLetras";
import formatDate from "../../../../hooks/FormatDate";
import {
  formatCantidad,
  formatNumber,
  formatWithLeadingZeros,
} from "../../../../assets/formats";
import { LOGO_EMPRESA } from "../../../../assets/logoEmpresa";
import axios from "axios";
import config from "../../../../utils/getToken";
import plantillaOrdenCompraPdf from "../../../../assets/ordenCompraPdf";
import { botonColor } from "../../../../assets/classNames";

const ModalPdfOrdenCompraId = ({ onOpenChange, isOpen, id }) => {
  const [ordenCompra, setOrdenCompra] = useState();

  useEffect(() => {
    if (id) {
      const url = `${import.meta.env.VITE_URL_API}/compras/orden-compra/${id}`;

      axios
        .get(url, config)
        .then((res) => setOrdenCompra(res.data.ordenCompra));
    }
  }, [id]);

  const opGravadas = Number(ordenCompra?.saldoInicial) / 1.18;

  // Extraemos el monto de detracción si existe, de lo contrario es 0
  const montoDetraccion = ordenCompra?.detraccion?.monto_detraccion
    ? Number(ordenCompra.detraccion.monto_detraccion)
    : 0;

  // Calculamos el total neto restando la detracción al saldo inicial (total de la compra)
  const totalNeto = Number(ordenCompra?.saldoInicial || 0) - montoDetraccion;

  // El texto en letras ahora se basará en el total con la detracción ya restada
  const totalEnLetras = numeroALetras(totalNeto, {
    plural: "SOLES",
    singular: "SOLES",
    centPlural: "CENTIMOS",
    centSingular: "CENTIMOS",
  });

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      backdrop="blur"
      size="3xl"
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="text-sm font-semibold text-zinc-600">
              Previsualización del PDF
            </ModalHeader>
            <ModalBody>
              <div className="w-full flex flex-col gap-4 p-4">
                <div className="w-full flex gap-4 justify-between items-center">
                  <img
                    className="w-24 h-20 object-contain"
                    src={LOGO_EMPRESA}
                    alt="Logo"
                  />
                  <div className="flex flex-col">
                    <h2 className="text-[14px]">
                      {import.meta.env.VITE_NOMBRE}{" "}
                    </h2>
                    <h3 className="text-[13px]">{import.meta.env.VITE_RUC}</h3>
                    <ul className="text-[10px]">
                      <li>{import.meta.env.VITE_DIRRECION}</li>
                      <li>
                        Central telefónica: {import.meta.env.VITE_TELEFONO}
                      </li>
                      <li>Email: {import.meta.env.VITE_CORREO}</li>
                      <li>Web: {import.meta.env.VITE_WEB}</li>
                    </ul>
                  </div>
                  <div className="flex flex-col justify-center items-center border-1 border-black py-6 px-6">
                    <p className="text-[11px]">SOLPED</p>
                    <h3 className="text-[14px]">
                      COD-{formatWithLeadingZeros(`${ordenCompra?.id}`, 7)}
                    </h3>
                  </div>
                </div>

                {/* Información del cliente y detalles */}
                <div className="w-full flex justify-between">
                  <div className="flex gap-6">
                    <ul className="flex flex-col text-[11px]">
                      <li>Proveedor:</li>
                      <li>{ordenCompra?.proveedor?.tipoDocIdentidad}:</li>
                      <li>Dirección:</li>
                      <li>Comprador:</li>
                    </ul>
                    <ul className="flex flex-col text-[11px]">
                      <li>
                        {ordenCompra?.proveedor?.nombreComercial ||
                          ordenCompra?.proveedor?.nombreApellidos}
                      </li>
                      <li>{ordenCompra?.proveedor?.numeroDoc}</li>
                      <li>
                        {ordenCompra?.proveedor?.distrito?.distrito} -{" "}
                        {ordenCompra?.proveedor?.provincia?.provincia} -{" "}
                        {ordenCompra?.proveedor?.departamento?.departamento}
                      </li>
                      <li>{ordenCompra?.comprador}</li>
                    </ul>
                  </div>
                  <div className="flex gap-6">
                    <ul className="flex flex-col text-[12px] gap-4">
                      <li>Fecha de emisión:</li>
                      <li>Fecha de vencimiento:</li>
                    </ul>
                    <ul className="flex flex-col text-[12px] gap-4">
                      <li>{formatDate(ordenCompra?.fechaEmision)}</li>
                      <li>{formatDate(ordenCompra?.fechaVencimiento)}</li>
                    </ul>
                  </div>
                </div>

                {/* Observación */}
                <div className="w-full border border-zinc-300 rounded-sm px-3 py-2 text-[11px]">
                  <p className="font-semibold">OBSERVACIÓN:</p>
                  <p className="whitespace-pre-wrap break-words">
                    {ordenCompra?.observacion || "Ninguna"}
                  </p>
                </div>

                {/* Tabla de productos */}
                <div className="w-full">
                  <table className="w-full">
                    <thead>
                      <tr className="border-t-1 border-b-1 border-black text-[12px] bg-gray-100 h-[27px]">
                        <th className="text-start">CANT</th>
                        <th className="text-start">UNIDAD</th>
                        <th className="text-start">DESCRIPCIÓN</th>
                        <th className="text-start">PRECIO UNITARIO</th>
                        <th className="text-start">PRECIO TOTAL</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ordenCompra?.productos?.map((producto) => (
                        <tr
                          className="border-b-1 border-black text-[11px]"
                          key={producto.id}
                        >
                          <td className="px-2 py-[3px]">{formatCantidad(producto.cantidad)}</td>
                          <td>{producto.producto?.codUnidad}</td>
                          <td>{producto?.producto?.nombre}</td>
                          <td>{formatNumber(producto.precioUnitario)}</td>
                          <td>{formatNumber(producto.total)}</td>
                        </tr>
                      ))}
                      <tr className="text-[13px] font-semibold">
                        <td colSpan={2}></td>
                        <td className="text-end px-2" colSpan={2}>
                          OP. GRAVADAS: S/
                        </td>
                        <td className="px-2">{formatNumber(opGravadas)}</td>
                      </tr>
                      <tr className="text-[13px] font-semibold">
                        <td colSpan={2}></td>
                        <td className="text-end px-2" colSpan={2}>
                          IGV: S/
                        </td>
                        <td className="px-2">
                          {formatNumber(opGravadas * 0.18)}
                        </td>
                      </tr>
                      <tr className="text-[13px] font-semibold">
                        <td colSpan={2}></td>
                        <td className="text-end px-2" colSpan={2}>
                          TOTAL COMPRA: S/
                        </td>
                        <td className="px-2">
                          {formatNumber(ordenCompra?.saldoInicial)}
                        </td>
                      </tr>

                      {/* Fila de detracción si existe */}
                      {ordenCompra?.detraccion && (
                        <tr className="text-[13px] font-semibold text-red-600">
                          <td colSpan={2}></td>
                          <td className="text-end px-2" colSpan={2}>
                            DETRACCIÓN: S/
                          </td>
                          <td className="px-2">
                            - {formatNumber(montoDetraccion)}
                          </td>
                        </tr>
                      )}

                      <tr className="text-[13px] font-bold">
                        <td colSpan={2}></td>
                        <td className="text-end px-2" colSpan={2}>
                          TOTAL A PAGAR (NETO): S/
                        </td>
                        <td className="px-2">{formatNumber(totalNeto)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="text-[10px] uppercase">SON: {totalEnLetras}</p>

                {/* Tabla de Detracción renderizada si existe detracción */}
                {ordenCompra?.detraccion && (
                  <div className="w-full flex flex-col gap-2">
                    <h3>Detracción:</h3>
                    <table className="w-full">
                      <thead>
                        <tr className="border-t-1 border-b-1 border-black text-[12px] h-[27px]">
                          <th className="text-start pl-2">Código</th>
                          <th className="text-start">N° Serie / Correlativo</th>
                          <th className="text-start">Porcentaje</th>
                          <th className="text-start">Monto</th>
                          <th className="text-start">Fecha</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="text-[11px]">
                          <td className="px-2 py-[3px]">
                            {ordenCompra.detraccion.codigo_detraccion}
                          </td>
                          <td>{ordenCompra.detraccion.serie_correlativo}</td>
                          <td>
                            {ordenCompra.detraccion.porcentaje_detraccion}%
                          </td>
                          <td>
                            S/{" "}
                            {formatNumber(
                              ordenCompra.detraccion.monto_detraccion,
                            )}
                          </td>
                          <td>
                            {formatDate(
                              ordenCompra.detraccion.fecha_detraccion,
                            )}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="w-full flex flex-col gap-2">
                  <h3>Pagos:</h3>
                  <table className="w-full">
                    <thead>
                      <tr className="border-t-1 border-b-1 border-black text-[12px] h-[27px]">
                        <th className="text-start">Método de pago </th>
                        <th className="text-start pl-2">Banco</th>
                        <th className="text-start">Operación</th>
                        <th className="text-start">Monto</th>
                        <th className="text-start">Fecha</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ordenCompra?.pagos?.map((pago) => (
                        <tr key={pago.id} className="text-[11px]">
                          <td className="px-2 py-[3px]">
                            {pago.metodoPago.descripcion}
                          </td>
                          <td>{pago.banco.descripcion}</td>
                          <td>{pago.operacion}</td>
                          <td>S/{formatNumber(pago.monto)}</td>
                          <td>{formatDate(pago.fecha)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <h4 className="text-[14px]">
                  {/* Se ajusta el SALDO para que se muestre en base al Total Neto si aplica, o mantenemos el saldo enviado por base de datos si ya consideró la detracción */}
                  <b>SALDO:</b> S/{" "}
                  {formatNumber(
                    Number(ordenCompra?.saldo || 0) - montoDetraccion,
                  )}{" "}
                </h4>
              </div>
            </ModalBody>

            {/* Botones del modal */}
            <ModalFooter>
              <Button className={botonColor.cancelar} onPress={onClose}>
                Cancelar
              </Button>
              <Button
                className={botonColor.pdf}
                onPress={() => plantillaOrdenCompraPdf(ordenCompra)}
              >
                Descargar PDF
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default ModalPdfOrdenCompraId;
