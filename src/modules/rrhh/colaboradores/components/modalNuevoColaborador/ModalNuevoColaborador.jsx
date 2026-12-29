import { useState } from "react";
import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
} from "@nextui-org/react";
import axios from "axios";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import config from "../../../../../utils/getToken";
import DatosPesonalesColaborador from "./components/DatosPesonalesColaborador";
import EducacionCargoLaboral from "./components/EducacionCargoLaboral";
import Loading from "../../../../../hooks/Loading";
import { FaPlus, FaTrash } from "react-icons/fa"; // Importamos FaTrash para el botón de eliminar
import { inputClassNames, botonColor } from "../../../../../assets/classNames";
import DatosPlanillaColaborador from "./components/DatosPlanillaColaborador";

const ModalNuevoColaborador = ({
  isOpen,
  onOpenChange,
  handleFindColaboradores,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();
  const [departamento, setDepartamento] = useState();
  const [provincia, setProvincia] = useState();
  const [distrito, setDistrito] = useState();
  const [archivosComplementarios, setArchivosComplementarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [foto, setfoto] = useState();

  // Función para agregar un nuevo par de campos de archivo complementario
  const handleAddArchivo = () => {
    setArchivosComplementarios([
      ...archivosComplementarios,
      { id: Date.now(), name: "", file: null }, // Usamos Date.now() como un id simple
    ]);
  };

  // Función para eliminar un par de campos de archivo complementario
  const handleRemoveArchivo = (id) => {
    setArchivosComplementarios(
      archivosComplementarios.filter((archivo) => archivo.id !== id),
    );
  };

  // Función para manejar el cambio en el nombre del archivo
  const handleFileNameChange = (id, value) => {
    setArchivosComplementarios(
      archivosComplementarios.map((archivo) =>
        archivo.id === id ? { ...archivo, name: value } : archivo,
      ),
    );
  };

  // Función para manejar la selección del archivo
  const handleFileChange = (id, selectedFile) => {
    setArchivosComplementarios(
      archivosComplementarios.map((archivo) =>
        archivo.id === id ? { ...archivo, file: selectedFile } : archivo,
      ),
    );
  };

  const submit = (data) => {
    setLoading(true);
    const url = `${import.meta.env.VITE_URL_API}/rrhh/colaboradores`;

    const formData = new FormData();

    formData.append("nombre_colaborador", data.nombre_colaborador);
    formData.append("apellidos_colaborador", data.apellidos_colaborador);
    formData.append(
      "fecha_nacimiento_colaborador",
      data.fecha_nacimiento_colaborador,
    );
    formData.append("dni_colaborador", data.dni_colaborador);
    formData.append("telefono_colaborador", data.telefono_colaborador);
    formData.append("correo_colaborador", data.correo_colaborador);
    formData.append(
      "nombre_contacto_emergencia",
      data.nombre_contacto_emergencia,
    );
    formData.append(
      "apellidos_contacto_emergencia",
      data.apellidos_contacto_emergencia,
    );
    formData.append(
      "telefono_contacto_emergencia",
      data.telefono_contacto_emergencia,
    );
    formData.append(
      "vinculo_contacto_emergencia",
      data.vinculo_contacto_emergencia,
    );
    formData.append(
      "nombre_contacto_emergencia2",
      data.nombre_contacto_emergencia2,
    );
    formData.append(
      "apellidos_contacto_emergencia2",
      data.apellidos_contacto_emergencia2,
    );
    formData.append(
      "telefono_contacto_emergencia2",
      data.telefono_contacto_emergencia2,
    );
    formData.append(
      "vinculo_contacto_emergencia2",
      data.vinculo_contacto_emergencia2,
    );

    formData.append("direccion_colaborador", data.direccion_colaborador);
    formData.append("departamento_colaborador", departamento.Departamento);
    formData.append("provincia_colaborador", provincia.Provincia);
    formData.append("distrito_colaborador", distrito.Distrito);

    formData.append("cargo_laboral_id", data.cargo_laboral_id);
    formData.append("empresa", data.empresa);
    formData.append("regimen", data.regimen);
    formData.append("asignacion_familiar", data.asignacion_familiar);
    formData.append("afp_integra", data.afp_integra);
    formData.append("afp_prima", data.afp_prima);
    formData.append("afp_profuturo", data.afp_profuturo);
    formData.append("afp_habitat", data.afp_habitat);
    formData.append("onp", data.onp);
    formData.append("bco", data.bco);
    formData.append("nro_cuenta", data.nro_cuenta);
    formData.append("valor_diario", data.valor_diario);
    formData.append("bono_extraordinario", data.bono_extraordinario);
    formData.append("valor_por_hora", data.valor_por_hora);
    formData.append(
      "beneficio_gratificaciones",
      Boolean(data.beneficio_gratificaciones),
    );
    formData.append("beneficio_cts", Boolean(data.beneficio_cts));

    if (foto) {
      formData.append("foto_colaborador", foto);
    }
    // Archivo CV (existente)
    if (data.cv_colaborador && data.cv_colaborador[0]) {
      formData.append("cv_colaborador", data.cv_colaborador[0]);
    }

    // --- Agregar archivos complementarios al FormData ---
    archivosComplementarios.forEach((archivo, index) => {
      if (archivo.file) {
        // Solo agregamos si hay un archivo seleccionado
        // Es crucial que el nombre del campo coincida con la configuración de Multer en el backend
        formData.append(`archivos_complementarios`, archivo.file); // Envía cada archivo con el mismo nombre de campo
        // También enviamos los nombres ingresados por el usuario en un array separado
        formData.append(
          `archivos_complementarios_names[${index}]`,
          archivo.name,
        );
      }
    });
    // --- FIN NUEVO ---

    axios
      .post(url, formData, config)
      .then(() => {
        toast.success("El colaborador se registró correctamente");
        handleFindColaboradores();
        onOpenChange(false);
        reset();
        setArchivosComplementarios([]); // Limpiar archivos complementarios al cerrar
      })
      .catch((err) => {
        toast.error(
          err.response.data?.error ||
            "Hubo un error al registrar al colaborador. Revisa la consola para más detalles.",
        );
      })
      .finally(() => {
        setLoading(false); // Corregido: debe ser false al finalizar
      });
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      backdrop="blur"
      size="5xl"
    >
      <ModalContent className="h-[80svh]">
        <ModalHeader className="flex flex-col gap-1 text-base">
          Registrar nuevo colaborador
        </ModalHeader>
        <ModalBody className="h-full overflow-y-auto">
          {loading && <Loading />}
          <div className="w-full flex flex-col  ">
            <form
              className="flex flex-col gap-3"
              onSubmit={handleSubmit(submit)}
            >
              <DatosPesonalesColaborador
                register={register}
                setDepartamento={setDepartamento}
                setProvincia={setProvincia}
                setDistrito={setDistrito}
                setfoto={setfoto}
              />
              <EducacionCargoLaboral register={register} />
              <DatosPlanillaColaborador register={register} />

              <h3>Agregar documentos complementarios</h3>
              {/* Botón para agregar nuevos campos de archivo */}
              <Button
                onPress={handleAddArchivo}
                className={`w-fit ${botonColor.adjuntar}`} // Ajusta el ancho del botón
              >
                <FaPlus /> Agregar Archivo
              </Button>

              {/* --- Renderizar los campos de archivos complementarios --- */}
              {archivosComplementarios.map((archivo) => (
                <div
                  key={archivo.id}
                  className="w-full flex gap-2 items-center"
                >
                  <Input
                    className="flex-grow" // Permite que el input de nombre crezca
                    classNames={inputClassNames}
                    labelPlacement="outside"
                    type="text"
                    variant="bordered"
                    label="Nombre del archivo"
                    placeholder="..."
                    radius="sm"
                    size="sm"
                    value={archivo.name}
                    onChange={(e) =>
                      handleFileNameChange(archivo.id, e.target.value)
                    }
                  />
                  <Input
                    className="flex-grow" // Permite que el input de archivo crezca
                    classNames={inputClassNames}
                    labelPlacement="outside"
                    type="file"
                    variant="bordered"
                    label="Seleccione el archivo complementario"
                    placeholder="..."
                    radius="sm"
                    size="sm"
                    accept=".doc,.docx,.pdf"
                    onChange={(e) =>
                      handleFileChange(archivo.id, e.target.files[0])
                    }
                  />
                  {/* Botón para eliminar este par de campos */}
                  <Button
                    isIconOnly
                    color="danger"
                    variant="light"
                    onPress={() => handleRemoveArchivo(archivo.id)}
                    className="self-end mb-2" // Alinea el botón con los inputs
                  >
                    <FaTrash />
                  </Button>
                </div>
              ))}
              {/* --- FIN Renderizar --- */}

              <div className="w-full flex items-center justify-end gap-3 p-4">
                <Button
                  className={botonColor.cancelar}
                  type="button"
                  onPress={() => {
                    onOpenChange();
                    reset();
                    setArchivosComplementarios([]); // Limpiar archivos complementarios al cancelar
                  }}
                >
                  Cancelar
                </Button>
                <Button className={botonColor.guardar} type="submit">
                  Guardar
                </Button>
              </div>
            </form>
          </div>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default ModalNuevoColaborador;
