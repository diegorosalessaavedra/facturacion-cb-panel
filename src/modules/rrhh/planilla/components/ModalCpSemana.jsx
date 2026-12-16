import React, { useEffect, useState, useRef } from "react";
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
  Spinner,
} from "@nextui-org/react";
import { toast } from "sonner";
import axios from "axios";
import { useForm } from "react-hook-form";

import { handleAxiosError } from "../../../../utils/handleAxiosError";
import { API, API_DOC } from "../../../../utils/api";
import config from "../../../../utils/getToken";

const obtenerTextosPeriodo = (semana, mesName, yearName) => {
  const tipo = semana?.tipo_semana?.toUpperCase() || "NORMAL";
  const mes = (mesName || semana?.mes_planilla?.mes || "").trim().toUpperCase();
  const year = yearName || semana?.year_planilla?.year || "";
  const etiquetaMesAnio = [mes, year].filter(Boolean).join(" - ");

  switch (tipo) {
    case "GRATIFICACIONES": {
      const motivo =
        mes === "DICIEMBRE"
          ? "NAVIDAD"
          : mes === "JULIO"
            ? "FIESTAS PATRIAS"
            : mes;
      const detalle = [motivo, year].filter(Boolean).join(" - ");

      return {
        titulo: detalle
          ? `Adjunto en Gratificación (${detalle})`
          : "Adjunto en Gratificación",
        mensajeExistente:
          "Ya existe un archivo guardado para esta gratificación.",
        mensajeVacio:
          "No hay ningún archivo adjunto subido para esta gratificación todavía.",
      };
    }

    case "CTS":
      return {
        titulo: etiquetaMesAnio
          ? `Adjunto en CTS (${etiquetaMesAnio})`
          : "Adjunto en CTS",
        mensajeExistente: "Ya existe un archivo guardado para esta CTS.",
        mensajeVacio:
          "No hay ningún archivo adjunto subido para esta CTS todavía.",
      };

    case "OTROS":
      return {
        titulo: etiquetaMesAnio
          ? `Adjunto en Otros (${etiquetaMesAnio})`
          : "Adjunto en Otros",
        mensajeExistente:
          "Ya existe un archivo guardado para este periodo de otros pagos.",
        mensajeVacio:
          "No hay ningún archivo adjunto subido para este periodo todavía.",
      };

    case "NORMAL":
    default:
      return {
        titulo: `Adjunto de la Semana ${semana?.numero_semana ?? ""}`.trim(),
        mensajeExistente: "Ya existe un archivo guardado para esta semana.",
        mensajeVacio:
          "No hay ningún archivo adjunto subido para esta semana todavía.",
      };
  }
};

const ModalCpSemana = ({
  selectSemana,
  isOpen,
  onOpenChange,
  mesName,
  yearName,
}) => {
  const [cpAdjunto, setCpAdjunto] = useState(null);
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState("");

  const fileInputRef = useRef(null);
  const { handleSubmit, register, reset } = useForm();

  const textos = obtenerTextosPeriodo(selectSemana, mesName, yearName);

  // Buscar si ya existe un archivo para este periodo
  const fetchCpSemana = async () => {
    if (!selectSemana?.id || !isOpen) return;

    setLoadingFetch(true);
    const url = `${API}/cp-semana-planilla/${selectSemana.id}`;

    axios
      .get(url, config)
      .then((res) => {
        setCpAdjunto(res.data.cpSemanaPlanilla);
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setCpAdjunto(null);
        } else {
          handleAxiosError(err);
        }
      })
      .finally(() => {
        setLoadingFetch(false);
      });
  };

  useEffect(() => {
    fetchCpSemana();

    if (!isOpen) {
      setCpAdjunto(null);
      setSelectedFileName("");
      reset();
    }
  }, [selectSemana, isOpen]);

  // Manejar el submit (Crear o Actualizar)
  const submit = (data) => {
    if (!data.file || data.file.length === 0) {
      toast.error("Seleccione un archivo primero");
      return;
    }

    setLoadingSubmit(true);
    const formData = new FormData();
    formData.append("file", data.file[0]);

    const isUpdate = !!cpAdjunto;
    const method = isUpdate ? "patch" : "post";
    const url = isUpdate
      ? `${API}/cp-semana-planilla/${cpAdjunto.id}`
      : `${API}/cp-semana-planilla/${selectSemana.id}`;

    const toastId = toast.loading(
      isUpdate ? "Actualizando archivo..." : "Subiendo archivo...",
    );

    axios[method](url, formData, config)
      .then((res) => {
        toast.success("Archivo guardado correctamente", { id: toastId });
        setCpAdjunto(
          res.data.cpSemanaPlanilla ||
            res.data.cpSemanaPLanilla ||
            res.data.data,
        );
        setSelectedFileName("");
        reset();
      })
      .catch((err) => {
        toast.error("Error al guardar archivo", { id: toastId });
        handleAxiosError(err);
      })
      .finally(() => {
        setLoadingSubmit(false);
      });
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFileName(e.target.files[0].name);
    } else {
      setSelectedFileName("");
    }
  };

  const handleVerAdjunto = () => {
    if (cpAdjunto?.file_url) {
      const fileUrl = `${API_DOC}/solped/${cpAdjunto.file_url}`;
      window.open(fileUrl, "_blank");
    }
  };

  const fileRegister = register("file", {
    onChange: handleFileChange,
  });

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      backdrop="blur"
      size="xl"
      classNames={{
        base: "rounded-[24px] overflow-hidden",
        header: "p-4 pb-0 bg-transparent z-20",
        body: "p-6",
      }}
    >
      <ModalContent>
        {() => (
          <>
            <ModalHeader className="flex flex-col gap-1 text-lg font-bold text-slate-800">
              {textos.titulo}
            </ModalHeader>
            <ModalBody>
              {loadingFetch ? (
                <div className="flex justify-center items-center py-10">
                  <Spinner size="lg" color="primary" />
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {cpAdjunto ? (
                    <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex flex-col items-center justify-center gap-3">
                      <p className="text-sm text-blue-800 font-medium text-center">
                        {textos.mensajeExistente}
                      </p>
                      <Button
                        color="primary"
                        variant="shadow"
                        onPress={handleVerAdjunto}
                      >
                        Ver Archivo Actual
                      </Button>
                    </div>
                  ) : (
                    <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                      <p className="text-sm text-slate-500 text-center">
                        {textos.mensajeVacio}
                      </p>
                    </div>
                  )}

                  <div className="border-t border-slate-200 pt-6">
                    <h4 className="text-sm font-bold text-slate-700 mb-3 text-center">
                      {cpAdjunto
                        ? "¿Deseas reemplazar el archivo?"
                        : "Subir nuevo archivo"}
                    </h4>

                    <form
                      className="flex flex-col items-center gap-4"
                      onSubmit={handleSubmit(submit)}
                    >
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*,application/pdf"
                        {...fileRegister}
                        ref={(e) => {
                          fileRegister.ref(e);
                          fileInputRef.current = e;
                        }}
                      />

                      <div className="flex flex-col sm:flex-row items-center gap-3 w-full justify-center">
                        <Button
                          color="default"
                          variant="bordered"
                          onPress={() => fileInputRef.current?.click()}
                        >
                          Seleccionar Archivo
                        </Button>

                        <Button
                          type="submit"
                          color={cpAdjunto ? "warning" : "success"}
                          className="font-bold text-white"
                          isLoading={loadingSubmit}
                          isDisabled={!selectedFileName}
                        >
                          {cpAdjunto ? "Reemplazar Adjunto" : "Guardar Adjunto"}
                        </Button>
                      </div>

                      {selectedFileName && (
                        <p className="text-xs text-slate-500 font-medium">
                          Seleccionado:{" "}
                          <span className="text-slate-800">
                            {selectedFileName}
                          </span>
                        </p>
                      )}
                    </form>
                  </div>
                </div>
              )}
            </ModalBody>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default ModalCpSemana;
