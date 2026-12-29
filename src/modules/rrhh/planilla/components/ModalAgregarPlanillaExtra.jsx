import React, { useState, useEffect } from "react";
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Select,
  SelectItem,
} from "@nextui-org/react";
import axios from "axios";
import { toast } from "sonner";
import config from "../../../../utils/getToken";
import { botonColor } from "../../../../assets/classNames";

const TIPOS_SEMANA_EXTRA = [
  { key: "CTS", label: "CTS" },
  { key: "GRATIFICACIONES", label: "GRATIFICACIONES" },
];

const ModalAgregarPlanillaExtra = ({
  isOpen,
  onOpenChange,
  yearPlantillaId,
  meses = [], // Lista de meses del año actual: [{ id, nombre_mes / mes }]
  mesPlantillaIdDefault = "", // Opcional: si ya tienes un mes seleccionado
  onSuccess, // Función para recargar las semanas/planillas
}) => {
  const [mesPlantillaId, setMesPlantillaId] = useState(mesPlantillaIdDefault);
  const [tipoSemana, setTipoSemana] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMesPlantillaId(
        mesPlantillaIdDefault ? String(mesPlantillaIdDefault) : "",
      );
      setTipoSemana("");
    }
  }, [isOpen, mesPlantillaIdDefault]);

  const handleSubmit = async (onClose) => {
    if (!yearPlantillaId || !mesPlantillaId || !tipoSemana) {
      toast.error("Selecciona el mes y el tipo de planilla extra.");
      return;
    }

    try {
      setLoading(true);
      // Ajusta el prefijo de tu ruta si es distinto (ej. /rrhh/semanas-planilla/extra)
      const url = `${import.meta.env.VITE_URL_API}/semanas-planilla/extra`;

      await axios.post(
        url,
        {
          year_plantilla_id: Number(yearPlantillaId),
          mes_plantilla_id: Number(mesPlantillaId),
          tipo_semana: tipoSemana,
        },
        config,
      );

      toast.success(`Planilla extra (${tipoSemana}) agregada correctamente.`);
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Error al crear la planilla extra.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      backdrop="blur"
      size="md"
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1 text-base">
              Agregar Planilla Extra
            </ModalHeader>

            <ModalBody className="flex flex-col gap-4">
              {/* Selector de Mes (si no viene fijo desde el padre) */}
              {meses.length > 0 && (
                <Select
                  isRequired
                  label="Mes"
                  labelPlacement="outside"
                  placeholder="Seleccione un mes"
                  variant="bordered"
                  radius="sm"
                  size="sm"
                  selectedKeys={mesPlantillaId ? [mesPlantillaId] : []}
                  onChange={(e) => setMesPlantillaId(e.target.value)}
                >
                  {meses.map((mes) => (
                    <SelectItem key={String(mes.id)} value={String(mes.id)}>
                      {mes.nombre_mes || mes.mes || `Mes ${mes.id}`}
                    </SelectItem>
                  ))}
                </Select>
              )}

              {/* Selector de Tipo de Semana Extra */}
              <Select
                isRequired
                label="Tipo de Planilla Extra"
                labelPlacement="outside"
                placeholder="Seleccione una opción"
                variant="bordered"
                radius="sm"
                size="sm"
                selectedKeys={tipoSemana ? [tipoSemana] : []}
                onChange={(e) => setTipoSemana(e.target.value)}
              >
                {TIPOS_SEMANA_EXTRA.map((item) => (
                  <SelectItem key={item.key} value={item.key}>
                    {item.label}
                  </SelectItem>
                ))}
              </Select>
            </ModalBody>

            <ModalFooter>
              <Button className={botonColor.cancelar} onPress={onClose}>
                Cancelar
              </Button>
              <Button
                className={botonColor.guardar}
                isLoading={loading}
                isDisabled={!tipoSemana || !mesPlantillaId}
                onPress={() => handleSubmit(onClose)}
              >
                Guardar
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default ModalAgregarPlanillaExtra;
