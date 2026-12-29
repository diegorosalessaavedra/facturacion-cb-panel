import React, { useEffect, useState } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Select,
  SelectItem,
} from "@nextui-org/react";
import { toast } from "sonner";
import { generarTxtBcp } from "../../../../utils/txt/exportTxtBcp";
import { botonColor } from "../../../../assets/classNames";

const SUBTIPOS_PLANILLA = [
  { key: "X", label: "X - QUINTA CATEGORÍA", prefijoGlosa: "PAGO DE HABERES" },
  { key: "G", label: "G - GRATIFICACIÓN", prefijoGlosa: "GRATIFICACION" },
  { key: "O", label: "O - OTROS AFECTOS", prefijoGlosa: "PAGO DE OTROS" },
  { key: "T", label: "T - PRESTAMOS", prefijoGlosa: "PAGO DE PRESTAMO" },
  { key: "4", label: "4 - CUARTA CATEGORÍA", prefijoGlosa: "PAGO DE 4TA CAT" },
];

const formatearGlosa = (texto) =>
  String(texto || "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase()
    .slice(0, 40);

const construirGlosa = (subtipoKey, dataSemana) => {
  const configSubtipo = SUBTIPOS_PLANILLA.find((s) => s.key === subtipoKey);
  const prefijo = configSubtipo?.prefijoGlosa || "PAGO DE HABERES";

  if (dataSemana?.mes_planilla && dataSemana?.year_planilla) {
    const mes = dataSemana.mes_planilla.mes || "";
    const year = dataSemana.year_planilla.year || "";

    if (subtipoKey === "G") {
      return formatearGlosa(`${prefijo} ${mes} ${year}`);
    }

    const numSemana = dataSemana.numero_semana
      ? String(dataSemana.numero_semana).padStart(2, "0")
      : "";

    return formatearGlosa(
      numSemana
        ? `${prefijo} ${numSemana} SEM ${mes} ${year}`
        : `${prefijo} ${mes} ${year}`,
    );
  }

  return formatearGlosa(prefijo);
};

const ModalTxtPlanilla = ({
  isOpen,
  onOpenChange,
  dataSemana,
  selectDatosText,
  subtipoDefault,
}) => {
  const [subtipo, setSubtipo] = useState(new Set(["X"]));
  const [glosa, setGlosa] = useState("");

  const obtenerSubtipoInicial = () => {
    if (subtipoDefault) return subtipoDefault;
    if (dataSemana?.tipo_semana === "GRATIFICACIONES") return "G";
    if (dataSemana?.tipo_semana === "OTROS") return "O";
    return "X";
  };

  useEffect(() => {
    if (!isOpen) return;

    const subtipoInicial = obtenerSubtipoInicial();
    setSubtipo(new Set([subtipoInicial]));
    setGlosa(construirGlosa(subtipoInicial, dataSemana));
  }, [isOpen, dataSemana, subtipoDefault]);

  const handleSubtipoChange = (keys) => {
    const seleccionado = Array.from(keys)[0];
    if (!seleccionado) return;

    setSubtipo(new Set([seleccionado]));
    setGlosa(construirGlosa(seleccionado, dataSemana));
  };

  const handleDescargarTxt = () => {
    if (!selectDatosText || selectDatosText.length === 0) {
      toast.error(
        "No hay colaboradores seleccionados en la lista para generar el TXT.",
      );
      return;
    }

    const subtipoSeleccionado = Array.from(subtipo)[0];

    if (!subtipoSeleccionado) {
      toast.error("Debe seleccionar un Subtipo de planilla.");
      return;
    }

    const glosaSegura = formatearGlosa(glosa);

    if (!glosaSegura) {
      toast.error("Debe ingresar una glosa o descripción.");
      return;
    }

    try {
      generarTxtBcp(selectDatosText, glosaSegura, subtipoSeleccionado);
      toast.success("Archivo TXT generado exitosamente.");
      onOpenChange(false);
    } catch (error) {
      toast.error("Hubo un error al generar el archivo TXT.");
      console.error(error);
    }
  };

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="blur">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1 text-slate-800">
              Generar TXT para BCP
            </ModalHeader>
            <ModalBody>
              <p className="text-sm text-slate-500 mb-2">
                Configure los parámetros para generar el archivo TXT del banco.
              </p>

              <Select
                label="Subtipo de Planilla"
                variant="bordered"
                selectedKeys={subtipo}
                onSelectionChange={handleSubtipoChange}
                disallowEmptySelection
                isRequired
              >
                {SUBTIPOS_PLANILLA.map((item) => (
                  <SelectItem key={item.key} value={item.key}>
                    {item.label}
                  </SelectItem>
                ))}
              </Select>

              <Input
                label="Glosa / Descripción"
                placeholder="Ej. GRATIFICACION DICIEMBRE 2026"
                variant="bordered"
                value={glosa}
                onChange={(e) =>
                  setGlosa(String(e.target.value).toUpperCase().slice(0, 40))
                }
                maxLength={40}
                isRequired
              />
              <p className="text-xs text-slate-400 text-right mt-1">
                {glosa?.length || 0}/40 caracteres
              </p>
            </ModalBody>
            <ModalFooter>
              <Button className={botonColor.cancelar} onPress={onClose}>
                Cancelar
              </Button>
              <Button className={botonColor.descargar} onPress={handleDescargarTxt}>
                Descargar TXT
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default ModalTxtPlanilla;
