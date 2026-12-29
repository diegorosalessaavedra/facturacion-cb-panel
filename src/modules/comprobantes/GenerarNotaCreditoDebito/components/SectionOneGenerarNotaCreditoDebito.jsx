import EncabezadoModulo from "../../../../components/EncabezadoModulo";

const SectionOneGenerarNotaCreditoDebito = ({ comprobanteElectronico }) => (
  <EncabezadoModulo
    titulo={`Nueva Nota ${comprobanteElectronico?.serie ?? ""}-${
      comprobanteElectronico?.numeroSerie ?? ""
    }`}
  />
);

export default SectionOneGenerarNotaCreditoDebito;
