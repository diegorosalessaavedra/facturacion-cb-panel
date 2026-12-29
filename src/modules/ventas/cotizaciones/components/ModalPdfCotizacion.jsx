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
import plantillaCotizacionPdf from "../../../../assets/cotizacionPdf";
import formatDate from "../../../../hooks/FormatDate";
import {
  formatCantidad,
  formatNumber,
  formatWithLeadingZeros,
} from "../../../../assets/formats";
import { LOGO_EMPRESA } from "../../../../assets/logoEmpresa";
import axios from "axios";
import config from "../../../../utils/getToken";
import { botonColor } from "../../../../assets/classNames";

const ModalPdfCotizacion = ({ onOpenChange, isOpen, idCotizacion }) => {
  const [cotizacion, setCotizacion] = useState(null);
  const [cuentasBancarias, setCuentasBancarias] = useState([]);

  const handleFindCuentasBancarias = () => {
    const url = `${import.meta.env.VITE_URL_API}/ajustes/cuentas-banco`;

    axios
      .get(url, config)
      .then((res) => setCuentasBancarias(res.data.cuentasBancarias));
  };

  useEffect(() => {
    handleFindCuentasBancarias();
  }, []);

  useEffect(() => {
    const url = `${
      import.meta.env.VITE_URL_API
    }/ventas/cotizaciones/${idCotizacion}`;

    axios.get(url, config).then((res) => setCotizacion(res.data.cotizacion));
  }, []);

  const totalPagos = cotizacion?.pagos.reduce(
    (acc, pago) => acc + Number(pago.monto),
    0,
  );

  const opGravadas = Number(cotizacion?.saldoInicial) / 1.18;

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
                    <p className="text-[11px]">COTIZACIÓN</p>
                    <h3 className="text-[14px]">
                      COT-{formatWithLeadingZeros(cotizacion?.id, 6)}
                    </h3>
                  </div>
                </div>

                {/* Información del cliente y detalles */}
                <div className="w-full flex justify-between gap-6">
                  <dl className="grid grid-cols-[auto_1fr] gap-x-6 content-start text-[11px]">
                    <dt>Cliente:</dt>
                    <dd>
                      {cotizacion?.cliente.nombreComercial ||
                        cotizacion?.cliente.nombreApellidos}
                    </dd>
                    <dt>{cotizacion?.cliente?.tipoDocIdentidad}:</dt>
                    <dd>{cotizacion?.cliente.numeroDoc}</dd>
                    <dt>Dirección:</dt>
                    <dd>{cotizacion?.direccionEnvio}</dd>
                    <dt>Vendedor:</dt>
                    <dd>{cotizacion?.vendedor}</dd>
                  </dl>
                  <dl className="grid grid-cols-[auto_auto] gap-x-6 content-start shrink-0 whitespace-nowrap text-[11px]">
                    <dt>Fecha de emisión:</dt>
                    <dd>{formatDate(cotizacion?.fechaEmision)}</dd>
                    <dt>Fecha de entrega:</dt>
                    <dd>{formatDate(cotizacion?.fechaEntrega)}</dd>
                  </dl>
                </div>

                {/* Observación */}
                <div className="w-full border border-zinc-300 rounded-sm px-3 py-2 text-[11px]">
                  <p className="font-semibold">OBSERVACIÓN:</p>
                  <p className="whitespace-pre-wrap break-words">
                    {cotizacion?.observacion || "Ninguna"}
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
                      {cotizacion?.productos.map((producto) => (
                        <tr
                          className="border-b-1 border-black text-[11px]"
                          key={producto.id}
                        >
                          <td className="px-2 py-[3px]">{formatCantidad(producto.cantidad)}</td>
                          <td>{producto.producto?.codUnidad}</td>

                          {/* Columna de DESCRIPCIÓN con mejora visual para el BONO */}
                          <td>
                            <div className="flex items-center mt-1 mb-1">
                              {(producto.bono ||
                                producto.tipo_producto === "BONO") && (
                                <span className="bg-emerald-100 text-emerald-700 border border-emerald-300 px-2 py-[2px] rounded-md text-[9px] font-bold tracking-wider mr-2 shadow-sm whitespace-nowrap">
                                  BONO
                                </span>
                              )}
                              <span>
                                {producto.producto?.nombre ||
                                  (producto.tipo_producto === "BONO"
                                    ? "Producto de Bono"
                                    : "")}
                              </span>
                            </div>
                          </td>

                          <td>{formatNumber(producto.precioUnitario)}</td>
                          <td>{formatNumber(producto.total)}</td>
                        </tr>
                      ))}

                      <tr className="text-[13px] font-semibold">
                        <td colSpan={2}></td>
                        <td className="text-end px-2" colSpan={2}>
                          OP. GRAVADAS:S/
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
                          TOTAL A PAGAR: S/
                        </td>
                        <td className="px-2">
                          {formatNumber(cotizacion?.saldoInicial)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="text-[10px]">
                  SON:{" "}
                  {numeroALetras(cotizacion?.saldoInicial, {
                    plural: "SOLES",
                    singular: "SOLES",
                    centPlural: "CENTIMOS",
                    centSingular: "CENTIMOS",
                  })}
                </p>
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
                      {cotizacion?.pagos.map((pago) => (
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
                  <b>SALDO:</b> S/{" "}
                  {formatNumber(cotizacion?.saldoInicial - totalPagos)}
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
                onClick={() =>
                  plantillaCotizacionPdf(cotizacion, cuentasBancarias)
                }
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

export default ModalPdfCotizacion;
