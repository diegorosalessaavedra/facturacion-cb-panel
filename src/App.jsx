// App.jsx optimizado con lazy loading
import "./App.css";
import { useEffect, Suspense, lazy } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import axios from "axios";
import config from "./utils/getToken";
import { getTodayDate } from "./assets/getTodayDate";
import ProtectedRoutes from "./utils/ProtectedRoutes";
import { getRutaInicio } from "./utils/rolesPermisos";
import RoleProtectedRoute from "./components/RoleProtectedRoute";
import Header from "./header/Header";
import Login from "./modules/login/Login";
import Dasbhoard from "./modules/dashboard/Dasbhoard";
import LoadingSpinner from "./components/LoadingSpinner"; // Componente de carga

// Lazy loading de componentes por módulo

// Ventas
const Cotizaciones = lazy(
  () => import("./modules/ventas/cotizaciones/Cotizaciones"),
);
const CrearCotizacion = lazy(
  () => import("./modules/ventas/creartCotizacion/CrearCotizacion"),
);
const EditarCotizacion = lazy(
  () => import("./modules/ventas/editarCotizacion/EditarCotizacion"),
);
const ComprobantesCotizacion = lazy(
  () =>
    import("./modules/ventas/comprobantesCotizacion/ComprobantesCotizacion"),
);

// Compras
const OrdenesCompra = lazy(
  () => import("./modules/compras/ordenesCompra/OrdenesCompra"),
);
const NuevaOrdenCompra = lazy(
  () => import("./modules/compras/nuevaOrdenCompra/NuevaOrdenCompra"),
);
const ComprobanteOrdenCompra = lazy(
  () =>
    import("./modules/compras/comprobanteOrdenCompra/ComprobanteOrdenCompra"),
);
const EditarOrdenCompra = lazy(
  () => import("./modules/compras/editarOrdenCompra/EditarOrdenCompra"),
);
const EECCProveedores = lazy(
  () => import("./modules/compras/eeccProveedores/EECCProveedores"),
);

// Productos
const ComercializacionServicios = lazy(
  () =>
    import("./modules/productos/comercializacionServicios/ComercializacionServicios"),
);

const CostosGastos = lazy(
  () => import("./modules/productos/costosGastos/CostosGastos"),
);

// Clientes/Proveedores
const TusClientes = lazy(
  () => import("./modules/clientesProveedores/tusClientes/TusClientes"),
);
const TusProveedores = lazy(
  () => import("./modules/clientesProveedores/tusProveedores/TusProveedores"),
);

const Agencias = lazy(
  () => import("./modules/clientesProveedores/agencias/Agencias"),
);

// Reportes
const ReportesCotizaciones = lazy(
  () => import("./modules/reportes/reportesCotizaciones/ReportesCotizaciones"),
);
const ReportesOrdenesCompra = lazy(
  () =>
    import("./modules/reportes/reportesOrdenesCompra/ReportesOrdenesCompra"),
);

// Comprobantes
const TusComprobantes = lazy(
  () => import("./modules/comprobantes/tusComprobantes/TusComprobantes"),
);
const ComprobanteElectronico = lazy(
  () =>
    import("./modules/comprobantes/comprobanteElectronico/ComprobanteElectronico"),
);
const GenerarNotaCreditoDebito = lazy(
  () =>
    import("./modules/comprobantes/GenerarNotaCreditoDebito/GenerarNotaCreditoDebito"),
);

// Inventario
const ReporteKardex = lazy(
  () => import("./modules/inventario/reporteKardex/ReporteKardex"),
);

// RRHH
const Colaboradores = lazy(
  () => import("./modules/rrhh/colaboradores/Colaboradores"),
);

const AdministrarEliminacionContrato = lazy(
  () => import("./modules/rrhh/colaboradores/AdministrarEliminacionContrato"),
);

const ColaboradoresDeBaja = lazy(
  () => import("./modules/rrhh/colaboradoresDeBaja/ColaboradoresDeBaja"),
);

const EliminarColaborador = lazy(
  () => import("./modules/rrhh/colaboradores/EliminarColaborador"),
);

const CargoLaboral = lazy(
  () => import("./modules/rrhh/cargoLaboral/CargoLaboral"),
);
const DescansoMedico = lazy(
  () => import("./modules/rrhh/descansoMedico/DescansoMedico"),
);
const SolicitudesDescansoMedico = lazy(
  () =>
    import("./modules/rrhh/solicitudesDescansoMedico/SolicitudesDescansoMedico"),
);
const Vacaciones = lazy(() => import("./modules/rrhh/vacaciones/Vacaciones"));
const AdministrarSolicitudVacaciones = lazy(
  () => import("./modules/rrhh/vacaciones/AdministrarSolicitudVacaciones"),
);
const CalendarioPlanilla = lazy(
  () => import("./modules/rrhh/calendarioPlanilla/CalendarioPlanilla"),
);
const Planilla = lazy(() => import("./modules/rrhh/planilla/Planilla"));
const ResumenPlanilla = lazy(
  () => import("./modules/rrhh/resumenPlanilla/ResumenPlanilla"),
);
const ReaperturarSemanaPlanilla = lazy(
  () => import("./modules/rrhh/resumenPlanilla/ReaperturarSemanaPlanilla"),
);
const ResumenGratifificaciones = lazy(
  () =>
    import("./modules/rrhh/resumenGratificaciones/ResumenGratifificaciones"),
);
const Prestamos = lazy(() => import("./modules/rrhh/prestamos/Prestamos"));
const Uit = lazy(() => import("./modules/rrhh/uit/Uit"));
const Proyecciones5ta = lazy(
  () => import("./modules/rrhh/proyecciones5ta/Proyecciones5ta"),
);

// RRHH

// Ajustes
const MetodosPagosGastos = lazy(
  () => import("./modules/ajustes/metodoPagoGasto/MetodosPagosGastos"),
);

const BancosCuentasBancarias = lazy(
  () =>
    import("./modules/ajustes/bancosCuentasBancarias/BancosCuentasBancarias"),
);
const Encargados = lazy(
  () => import("./modules/ajustes/encargados/Encargados"),
);

const CentroCostos = lazy(
  () => import("./modules/ajustes/centroCostos/CentroCostos"),
);

// Usuarios
const Usuarios = lazy(() => import("./modules/usuarios/Usuarios"));

// caja chica
const CategoriaConcepto = lazy(
  () => import("./modules/cajaChica/categoriaConcepto/CategoriaConcepto"),
);
const Trabajadores = lazy(
  () => import("./modules/cajaChica/trabajadores/Trabajadores"),
);
const PlantillaApertura = lazy(
  () => import("./modules/cajaChica/plantillaApertura/PlantillaApertura"),
);
const AnularApertura = lazy(
  () => import("./modules/cajaChica/plantillaApertura/AnularApertura"),
);
const PlantillaDesembolso = lazy(
  () => import("./modules/cajaChica/plantillaDesembolso/PlantillaDesembolso"),
);
const AnularDesembolso = lazy(
  () => import("./modules/cajaChica/plantillaDesembolso/AnularDesembolso"),
);
const PlantillaRendicion = lazy(
  () => import("./modules/cajaChica/plantillaRendicion/PlantillaRendicion"),
);
const AnularRendicion = lazy(
  () => import("./modules/cajaChica/historicoRendicion/AnularRendicion"),
);
const SolicitudCambioSustento = lazy(
  () =>
    import("./modules/cajaChica/historicoRendicion/SolicitudCambioSustento"),
);
const HistoricoRendicion = lazy(
  () => import("./modules/cajaChica/historicoRendicion/HistoricoRendicion"),
);

const FlujoCaja = lazy(() => import("./modules/cajaChica/flujoCaja/FlujoCaja"));
// caja chica
// bancos
const ValidacionBancaDiaria = lazy(
  () => import("./modules/bancos/validacionBancaDiaria/ValidacionBancaDiaria"),
);
// bancos

// Página pública que abre el QR de los comprobantes
const DescargarComprobante = lazy(
  () => import("./modules/comprobantes/descargarComprobante/DescargarComprobante"),
);

// Hook personalizado para manejar la data del usuario
const useUserData = () => {
  const userDataJSON = localStorage.getItem("userData");
  const userData = userDataJSON ? JSON.parse(userDataJSON) : null;
  return userData;
};

// Hook personalizado para manejar la data del dólar
const useDolarData = () => {
  let dolarData = null;
  try {
    const dolarJSON = localStorage.getItem("dolar");
    dolarData = dolarJSON ? JSON.parse(dolarJSON) : null;
  } catch (error) {
    console.error("Error parsing dolar data:", error);
  }
  return dolarData;
};

// Componente wrapper para rutas protegidas con suspense
const ProtectedRouteWrapper = ({ children, userRole }) => (
  <RoleProtectedRoute userRole={userRole}>
    <Suspense fallback={<LoadingSpinner />}>{children}</Suspense>
  </RoleProtectedRoute>
);

function App() {
  const userData = useUserData();
  const userRole = userData?.role;
  const esPaginaPublica = useLocation().pathname.startsWith(
    "/descargar-comprobante/",
  );
  const dolarData = useDolarData();

  useEffect(() => {
    document.title = "Sistema de Facturacion y Cotizaciones";
    const favicon = document.querySelector('link[rel="icon"]');
    if (favicon) {
      favicon.href = "./gp.png";
    }
  }, []);

  useEffect(() => {
    if (userData && dolarData?.date !== getTodayDate()) {
      const url = `${
        import.meta.env.VITE_URL_API
      }/apiPeru/dolar?date=${getTodayDate()}`;
      axios
        .get(url, config)
        .then((res) => {
          localStorage.setItem("dolar", JSON.stringify(res.data.data));
        })
        .catch((error) => {
          console.error("Error fetching dolar data:", error);
        });
    }
  }, [userData, dolarData]);

  return (
    <>
      {userData && !esPaginaPublica && <Header userData={userData} />}

      <Toaster position="top-center" richColors />
      <Routes>
        <Route path="/log-in" element={<Login userData={userData} />} />
        <Route
          path="/descargar-comprobante/:id/:firma"
          element={
            <Suspense fallback={<LoadingSpinner />}>
              <DescargarComprobante />
            </Suspense>
          }
        />

        <Route element={<ProtectedRoutes />}>
          <Route
            path="/"
            element={
              getRutaInicio(userRole) === "/" ? (
                <Dasbhoard />
              ) : (
                <Navigate to={getRutaInicio(userRole)} replace />
              )
            }
          />

          {/* Rutas de Ventas */}
          <Route
            path="/ventas/comprobantes-cotizacion"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <ComprobantesCotizacion userData={userData} />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/ventas/cotizaciones"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <Cotizaciones userData={userData} />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/ventas/crear-cotizacion"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <CrearCotizacion userData={userData} />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/ventas/editar-cotizacion/:id"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <EditarCotizacion userData={userData} />
              </ProtectedRouteWrapper>
            }
          />

          {/* Rutas de Productos */}
          <Route
            path="/productos/comercializacion-servicios"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <ComercializacionServicios />
              </ProtectedRouteWrapper>
            }
          />

          <Route
            path="/productos/costos-gastos"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <CostosGastos />
              </ProtectedRouteWrapper>
            }
          />

          {/* Rutas de Compras */}
          <Route
            path="/compras/ordenes-compra"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <OrdenesCompra userData={userData} />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/compras/nueva-orden-compra"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <NuevaOrdenCompra userData={userData} />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/compras/comprobante-orden-compra/:id"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <ComprobanteOrdenCompra userData={userData} />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/compras/editar/orden-compra/:id"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <EditarOrdenCompra userData={userData} />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/compras/ee-cc-proveedores"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <EECCProveedores userData={userData} />
              </ProtectedRouteWrapper>
            }
          />

          {/* Rutas de Clientes */}
          <Route
            path="/clientes/tus-clientes"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <TusClientes />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/clientes/tus-proveedores"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <TusProveedores userRole={userRole} />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/clientes/agencias"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <Agencias />
              </ProtectedRouteWrapper>
            }
          />

          {/* Rutas de Reportes */}
          <Route
            path="/reportes/reporte-cotizaciones"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <ReportesCotizaciones />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/reportes/reporte-solped"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <ReportesOrdenesCompra />
              </ProtectedRouteWrapper>
            }
          />

          {/* Rutas de Comprobantes */}
          <Route
            path="/comprobantes/comprobante-electronico"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <ComprobanteElectronico userData={userData} />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/comprobantes/tus-comprobantes"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <TusComprobantes userData={userData} />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/comprobantes/nota-credito-debito/:id"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <GenerarNotaCreditoDebito userData={userData} />
              </ProtectedRouteWrapper>
            }
          />

          {/* Rutas de Inventario */}
          <Route
            path="/inventario/reporte-kardex"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <ReporteKardex />
              </ProtectedRouteWrapper>
            }
          />

          {/* Rutas de RRHH */}
          <Route
            path="/rrhh/colaboradores"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <Colaboradores />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/rrhh/colaboradores/administrar-contrato/:id"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <AdministrarEliminacionContrato />
              </ProtectedRouteWrapper>
            }
          />

          <Route
            path="/rrhh/colaboradores-baja"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <ColaboradoresDeBaja />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/rrhh/colaboradores/eliminar/:id"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <EliminarColaborador />
              </ProtectedRouteWrapper>
            }
          />

          <Route
            path="/rrhh/cargo-laboral"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <CargoLaboral />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/rrhh/descanso-medicos"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <DescansoMedico />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/rrhh/solicitudes-descansos-medicos"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <SolicitudesDescansoMedico />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/rrhh/vacaciones"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <Vacaciones />
              </ProtectedRouteWrapper>
            }
          />

          <Route
            path="/rrhh/colaboradores/solicitudes-vacaciones/:id"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <AdministrarSolicitudVacaciones />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/rrhh/calendario-planilla"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <CalendarioPlanilla />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/rrhh/planilla"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <Planilla />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/rrhh/resumen-planilla/:id"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <ResumenPlanilla />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/rrhh/resumen-planilla/reaperturar/:id"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <ReaperturarSemanaPlanilla />
              </ProtectedRouteWrapper>
            }
          />

          <Route
            path="/rrhh/resumen-gratificaciones/:id"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <ResumenGratifificaciones />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/rrhh/prestamos"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <Prestamos userRole={userRole} />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/rrhh/5ta"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <Uit userRole={userRole} />
              </ProtectedRouteWrapper>
            }
          />

          <Route
            path="/rrhh/proyecciones-5ta/:id"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <Proyecciones5ta userRole={userRole} />
              </ProtectedRouteWrapper>
            }
          />
          {/* RRHH */}

          {/* Rutas de Ajustes */}
          <Route
            path="/ajustes/metodo-pago-gasto"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <MetodosPagosGastos />
              </ProtectedRouteWrapper>
            }
          />

          <Route
            path="/ajustes/encargados"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <Encargados />
              </ProtectedRouteWrapper>
            }
          />

          <Route
            path="/ajustes/bancos-cuentas-bancarias"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <BancosCuentasBancarias />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/ajustes/centro-costos"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <CentroCostos />
              </ProtectedRouteWrapper>
            }
          />
          {/* Rutas de Usuarios */}
          <Route
            path="/usuarios"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <Usuarios />
              </ProtectedRouteWrapper>
            }
          />

          {/* Rutas de Usuarios */}
          <Route
            path="/caja-chica/categoria-centro-costos"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <CategoriaConcepto />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/caja-chica/trabajadores"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <Trabajadores />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/caja-chica/aperturas"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <PlantillaApertura />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/apertura/:id/:codigo"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <AnularApertura />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/caja-chica/desembolsos"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <PlantillaDesembolso />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/desembolso/:id/:codigo"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <AnularDesembolso />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/caja-chica/rendicion"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <PlantillaRendicion />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/rendicion/:id/:codigo"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <AnularRendicion />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/rendicion/sustento/:id/:codigo"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <SolicitudCambioSustento />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/caja-chica/historico-rendicion-individual"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <HistoricoRendicion />
              </ProtectedRouteWrapper>
            }
          />
          <Route
            path="/caja-chica/flujo-caja"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <FlujoCaja />
              </ProtectedRouteWrapper>
            }
          />
          {/* Bancos */}
          <Route
            path="/bancos/validacion-banca-diaria"
            element={
              <ProtectedRouteWrapper userRole={userRole}>
                <ValidacionBancaDiaria />
              </ProtectedRouteWrapper>
            }
          />
          {/* Bancos */}

          {/* Rutas de Usuarios */}

          {/* Ruta por defecto */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
