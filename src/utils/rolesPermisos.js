export const ROLES = {
  GERENTE: "GERENTE",
  VENDEDOR: "VENDEDOR",
  CONTADOR: "CONTADOR",
  PRACTICANTE_CONTABLE: "PRACTICANTE CONTABLE",
  COMPRADOR_VENDEDOR: "COMPRADOR/VENDEDOR",
  RRHH: "RRHH",
  // Solo Clientes y Agencias
  EJECUTIVA_VENTAS: "EJECUTIVA DE VENTAS",
  // Solo Compras, Reporte SOLPED y Proveedores
  ASISTENTE_COMPRAS: "ASISTENTE DE COMPRAS",
};

// Lista única para los formularios de usuarios
export const LISTA_ROLES = Object.values(ROLES);

export const ROUTE_PERMISSIONS = {
  // Rutas de Ventas
  "/ventas/comprobantes-cotizacion": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.VENDEDOR,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/ventas/cotizaciones": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.VENDEDOR,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/ventas/crear-cotizacion": [
    ROLES.GERENTE,
    ROLES.VENDEDOR,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/ventas/editar-cotizacion/:id": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.VENDEDOR,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/ventas/editar/venta-huevo/:id": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.VENDEDOR,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/ventas/huevos": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.VENDEDOR,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/ventas/nueva-venta-huevos": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.VENDEDOR,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/ventas/verificar-cotizaciones": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.VENDEDOR,
    ROLES.COMPRADOR_VENDEDOR,
  ],

  // Rutas de Compras
  "/compras/ordenes-compra": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/compras/nueva-orden-compra": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/compras/comprobante-orden-compra/:id": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/compras/editar/orden-compra/:id": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/compras/ingreso-huevos": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/compras/nuevo-ingreso-huevos": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/compras/editar/ingreso-huevo/:id": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.COMPRADOR_VENDEDOR,
  ],

  "/compras/ee-cc-proveedores": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.COMPRADOR_VENDEDOR,
  ],

  // Rutas de Productos
  "/productos/comercializacion-servicios": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
  ],

  "/productos/costos-gastos": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
  ],

  "/productos/huevos": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
  ],

  // Rutas de Costos
  "/costos/costos-produccion": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.COMPRADOR_VENDEDOR,
  ],

  // Rutas de Clientes
  "/clientes/tus-clientes": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.VENDEDOR,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/clientes/tus-proveedores": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.VENDEDOR,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/clientes/agencias": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.VENDEDOR,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/clientes/nueva-orden-compra": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/clientes/origen": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.VENDEDOR,
    ROLES.COMPRADOR_VENDEDOR,
  ],

  // Rutas de Reportes
  "/reportes/reporte-cotizaciones": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.VENDEDOR,
    ROLES.COMPRADOR_VENDEDOR,
  ],
  "/reportes/reporte-solped": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.VENDEDOR,
    ROLES.COMPRADOR_VENDEDOR,
  ],

  // Rutas de Comprobantes
  "/comprobantes/comprobante-electronico": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
  ],
  "/comprobantes/tus-comprobantes": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
  ],
  "/comprobantes/nota-credito-debito/:id": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
  ],

  // Rutas de Inventario
  "/inventario/reporte-kardex": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
    ROLES.COMPRADOR_VENDEDOR,
  ],

  // Rutas de RRHH
  "/rrhh/colaboradores": [ROLES.GERENTE, ROLES.CONTADOR, ROLES.RRHH],
  "/rrhh/colaboradores-baja": [ROLES.GERENTE, ROLES.CONTADOR, ROLES.RRHH],
  "/rrhh/cargo-laboral": [ROLES.GERENTE, ROLES.CONTADOR, ROLES.RRHH],
  "/rrhh/descanso-medicos": [ROLES.GERENTE, ROLES.CONTADOR, ROLES.RRHH],
  "/rrhh/solicitudes-descansos-medicos": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.RRHH,
  ],
  "/rrhh/colaboradores/administrar-contrato/:id": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
  ],
  "/rrhh/colaboradores/eliminar/:id": [ROLES.GERENTE, ROLES.CONTADOR],
  "/rrhh/vacaciones": [ROLES.GERENTE, ROLES.CONTADOR, ROLES.RRHH],
  "/rrhh/colaboradores/solicitudes-vacaciones/:id": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
  ],
  "/rrhh/calendario-planilla": [ROLES.GERENTE, ROLES.CONTADOR, ROLES.RRHH],
  "/rrhh/planilla": [ROLES.GERENTE, ROLES.CONTADOR, ROLES.RRHH],
  "/rrhh/resumen-planilla/:id": [ROLES.GERENTE, ROLES.CONTADOR, ROLES.RRHH],
  "/rrhh/resumen-planilla/reaperturar/:id": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.RRHH,
  ],
  "/rrhh/resumen-gratificaciones/:id": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.RRHH,
  ],
  "/rrhh/prestamos": [ROLES.GERENTE, ROLES.CONTADOR, ROLES.RRHH],
  "/rrhh/5ta": [ROLES.GERENTE, ROLES.CONTADOR, ROLES.RRHH],
  "/rrhh/proyecciones-5ta/:id": [ROLES.GERENTE, ROLES.CONTADOR, ROLES.RRHH],

  // Rutas de RRHH

  // Rutas de GERENTE únicamente
  "/usuarios": [ROLES.GERENTE, ROLES.CONTADOR],
  "/ajustes/metodo-pago-gasto": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
  ],
  "/ajustes/cuentas-bancarias": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
  ],
  "/ajustes/bancos-cuentas-bancarias": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
  ],

  "/ajustes/encargados": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
  ],
  "/ajustes/centro-costos": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.PRACTICANTE_CONTABLE,
  ],

  // Rutas Caja Chica
  "/caja-chica/categoria-centro-costos": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.RRHH,
  ],
  "/caja-chica/trabajadores": [ROLES.GERENTE, ROLES.CONTADOR, ROLES.RRHH],
  "/caja-chica/aperturas": [ROLES.GERENTE, ROLES.CONTADOR, ROLES.RRHH],
  "/apertura/:id/:codigo": [ROLES.GERENTE, ROLES.CONTADOR],
  "/caja-chica/desembolsos": [ROLES.GERENTE, ROLES.CONTADOR, ROLES.RRHH],
  "/desembolso/:id/:codigo": [ROLES.GERENTE, ROLES.CONTADOR],
  "/caja-chica/rendicion": [ROLES.GERENTE, ROLES.CONTADOR, ROLES.RRHH],
  "/rendicion/:id/:codigo": [ROLES.GERENTE, ROLES.CONTADOR],
  "/rendicion/sustento/:id/:codigo": [ROLES.GERENTE, ROLES.CONTADOR],

  "/caja-chica/historico-rendicion-individual": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.RRHH,
  ],
  "/caja-chica/flujo-caja": [ROLES.GERENTE, ROLES.CONTADOR, ROLES.RRHH],
  // Rutas Caja Chica

  // Bancos
  "/bancos/validacion-banca-diaria": [
    ROLES.GERENTE,
    ROLES.CONTADOR,
    ROLES.RRHH,
  ],
  // Bancos
};

// Accesos de los perfiles definidos en el Excel de roles y usuarios.
const RUTAS_POR_PERFIL = {
  [ROLES.EJECUTIVA_VENTAS]: ["/clientes/tus-clientes", "/clientes/agencias"],
  [ROLES.ASISTENTE_COMPRAS]: [
    "/compras/ordenes-compra",
    "/compras/nueva-orden-compra",
    "/compras/editar/orden-compra/:id",
    "/compras/ee-cc-proveedores",
    "/reportes/reporte-solped",
    "/clientes/tus-proveedores",
  ],
};

Object.entries(ROUTE_PERMISSIONS).forEach(([ruta, roles]) => {
  Object.entries(RUTAS_POR_PERFIL).forEach(([rol, rutas]) => {
    if (rutas.includes(ruta)) roles.push(rol);
  });
});

// Perfiles que no ven el Dashboard: entran directo a su primer módulo.
const INICIO_POR_ROL = {
  [ROLES.EJECUTIVA_VENTAS]: "/clientes/tus-clientes",
  [ROLES.ASISTENTE_COMPRAS]: "/compras/ordenes-compra",
  [ROLES.RRHH]: "/rrhh/colaboradores",
};

export const getRutaInicio = (role) => INICIO_POR_ROL[role] || "/";

const TODOS_LOS_SISTEMAS = ["despacho", "granjas", "multinacional", "diego", "chicken"];

// Enlaces a otros sistemas que ve cada rol en el menú de perfil.
const ACCESOS_DIRECTOS = {
  [ROLES.GERENTE]: TODOS_LOS_SISTEMAS,
  [ROLES.CONTADOR]: TODOS_LOS_SISTEMAS,
  [ROLES.PRACTICANTE_CONTABLE]: ["granjas", "multinacional"],
  [ROLES.VENDEDOR]: ["despacho", "granjas"],
  [ROLES.COMPRADOR_VENDEDOR]: ["despacho", "granjas"],
  [ROLES.RRHH]: ["granjas"],
  [ROLES.EJECUTIVA_VENTAS]: ["despacho", "granjas"],
  [ROLES.ASISTENTE_COMPRAS]: ["despacho", "granjas"],
};

// Enlaces extra para una persona, además de los de su rol (correo en minúsculas).
const ACCESOS_POR_CORREO = {
  "ventas2@avicolachickenbaby.com": ["diego"],
};

export const tieneAccesoDirecto = (usuario, sistema) => {
  const correo = usuario?.correo?.trim().toLowerCase();

  return [
    ...(ACCESOS_DIRECTOS[usuario?.role] || []),
    ...(ACCESOS_POR_CORREO[correo] || []),
  ].includes(sistema);
};

export const hasPermissionForRoute = (userRole, routePath) => {
  // Rutas públicas (siempre accesibles)
  const publicRoutes = ["/", "/log-in"];
  if (publicRoutes.includes(routePath)) return true;

  // Verificar rutas con parámetros
  const routeKey = Object.keys(ROUTE_PERMISSIONS).find((route) => {
    // Convertir ruta con parámetros a regex
    const routeRegex = new RegExp(
      "^" + route.replace(/:[^/]+/g, "[^/]+") + "$",
    );
    return routeRegex.test(routePath);
  });

  if (routeKey) {
    return ROUTE_PERMISSIONS[routeKey].includes(userRole);
  }

  // Si no se encuentra la ruta, denegar acceso por defecto
  return false;
};
