import { Checkbox, Input, Select, SelectItem } from "@nextui-org/react";
import {
  inputClassNames,
  selectClassNames,
} from "../../../../../../assets/classNames";
import { onInputNumber, onInputPrice } from "../../../../../../assets/onInputs";

const EditarDatosPlanillaColaborador = ({ register, selectColaborador }) => {
  return (
    <div className="w-full flex flex-col gap-2 border-b-2 border-neutral-300 pb-4">
      <div className="w-full flex flex-col gap-4 pb-2">
        <h3 className="font-semibold text-sm text-neutral-900">
          Datos Planilla:
        </h3>

        {/* Fila 1: Régimen y Asignación Familiar */}
        <div className="w-full flex gap-2">
          <Select
            className="w-full"
            isRequired
            classNames={{
              ...selectClassNames,
            }}
            labelPlacement="outside"
            label="Régimen"
            placeholder="..."
            variant="bordered"
            {...register("regimen")}
            defaultSelectedKeys={
              selectColaborador?.regimen ? [selectColaborador.regimen] : []
            }
            radius="sm"
            size="sm"
          >
            <SelectItem key="PLANILLA" value="PLANILLA">
              PLANILLA
            </SelectItem>
            <SelectItem key="LOCADORES" value="LOCADORES">
              LOCADORES
            </SelectItem>
          </Select>
          <Input
            className="w-full"
            classNames={inputClassNames}
            labelPlacement="outside"
            type="text"
            variant="bordered"
            label="Asignación familiar"
            placeholder="..."
            {...register("asignacion_familiar")}
            defaultValue={selectColaborador?.asignacion_familiar}
            startContent={<span className="text-sm font-bold">S/</span>}
            radius="sm"
            size="sm"
            onInput={onInputPrice}
          />
          <Input
            className="w-full"
            classNames={inputClassNames}
            labelPlacement="outside"
            type="text"
            variant="bordered"
            label="AFP Integra"
            placeholder="..."
            {...register("afp_integra")}
            defaultValue={selectColaborador?.afp_integra}
            startContent={<span className="text-sm font-bold">%</span>}
            radius="sm"
            size="sm"
            onInput={onInputPrice}
          />
        </div>

        {/* Fila 2: AFP Integra, Prima y Profuturo */}
        <div className="w-full flex gap-2">
          <Input
            className="w-full"
            classNames={inputClassNames}
            labelPlacement="outside"
            type="text"
            variant="bordered"
            label="AFP Prima"
            placeholder="..."
            {...register("afp_prima")}
            defaultValue={selectColaborador?.afp_prima}
            startContent={<span className="text-sm font-bold">%</span>}
            radius="sm"
            size="sm"
            onInput={onInputPrice}
          />
          <Input
            className="w-full"
            classNames={inputClassNames}
            labelPlacement="outside"
            type="text"
            variant="bordered"
            label="AFP Profuturo"
            placeholder="..."
            {...register("afp_profuturo")}
            defaultValue={selectColaborador?.afp_profuturo}
            startContent={<span className="text-sm font-bold">%</span>}
            radius="sm"
            size="sm"
            onInput={onInputPrice}
          />
          <Input
            className="w-full"
            classNames={inputClassNames}
            labelPlacement="outside"
            type="text"
            variant="bordered"
            label="AFP Habitat"
            placeholder="..."
            {...register("afp_habitat")}
            defaultValue={selectColaborador?.afp_habitat}
            startContent={<span className="text-sm font-bold">%</span>}
            radius="sm"
            size="sm"
            onInput={onInputPrice}
          />
        </div>

        {/* Fila 3: AFP Habitat y ONP */}
        <div className="w-full flex gap-2">
          <Input
            className="w-full"
            classNames={inputClassNames}
            labelPlacement="outside"
            type="text"
            variant="bordered"
            label="ONP"
            placeholder="..."
            {...register("onp")}
            defaultValue={selectColaborador?.onp}
            startContent={<span className="text-sm font-bold">%</span>}
            radius="sm"
            size="sm"
            onInput={onInputNumber}
          />
          <Input
            className="w-full"
            classNames={inputClassNames}
            labelPlacement="outside"
            type="text"
            variant="bordered"
            label="Banco"
            placeholder="Ej. BCP, BBVA, Interbank..."
            {...register("bco")}
            defaultValue={selectColaborador?.bco}
            radius="sm"
            size="sm"
          />
          <Input
            className="w-full"
            classNames={inputClassNames}
            labelPlacement="outside"
            type="text"
            variant="bordered"
            label="Nro. Cuenta"
            placeholder="..."
            {...register("nro_cuenta")}
            defaultValue={selectColaborador?.nro_cuenta}
            radius="sm"
            size="sm"
          />
        </div>
        <div className="w-full flex gap-2">
          <Input
            className="w-full"
            classNames={inputClassNames}
            labelPlacement="outside"
            type="text"
            variant="bordered"
            label="Valor Diario"
            placeholder="..."
            {...register("valor_diario")}
            defaultValue={selectColaborador?.valor_diario}
            startContent={<span className="text-sm font-bold">S/</span>}
            radius="sm"
            size="sm"
            onInput={onInputPrice}
          />
          <Input
            className="w-full"
            classNames={inputClassNames}
            labelPlacement="outside"
            type="text"
            variant="bordered"
            label="Bono Extraordinario (Aeropuerto y Viajes) - L y J"
            placeholder="..."
            {...register("bono_extraordinario")}
            defaultValue={selectColaborador?.bono_extraordinario}
            startContent={<span className="text-sm font-bold">S/</span>}
            radius="sm"
            size="sm"
            onInput={onInputPrice}
          />
          <Input
            className="w-full"
            classNames={inputClassNames}
            labelPlacement="outside"
            type="text"
            variant="bordered"
            label="Valor por Hora"
            placeholder="..."
            {...register("valor_por_hora")}
            defaultValue={selectColaborador?.valor_por_hora}
            startContent={<span className="text-sm font-bold">S/</span>}
            radius="sm"
            size="sm"
            onInput={onInputPrice}
          />
        </div>
        <div className="flex flex-wrap gap-6 pt-2">
          <Checkbox
            size="md"
            color="primary"
            defaultSelected={Boolean(
              selectColaborador?.beneficio_gratificaciones,
            )}
            {...register("beneficio_gratificaciones")}
            className="font-semibold text-sm"
          >
            <span className="text-sm">Beneficio de Gratificaciones</span>
          </Checkbox>

          <Checkbox
            size="md"
            color="primary"
            defaultSelected={Boolean(selectColaborador?.beneficio_cts)}
            {...register("beneficio_cts")}
            className="font-semibold "
          >
            <span className="text-sm">Beneficio de CTS</span>
          </Checkbox>
        </div>
      </div>
    </div>
  );
};

export default EditarDatosPlanillaColaborador;
