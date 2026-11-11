/**
 * Script Name: Creacion paquetes cascaron para reestructuracion del repositorio
 * Author: Experto en EA
 * Purpose: Automatizar la creación de la estructura base del repositorio de arquitectura, 
 * asegurando la no duplicación de elementos existentes y creando jerarquías anidadas.
 * * Descripción de procesos fundamentales:
 * 1. Inicializa el script usando la librería externa Arquesoft.
 * 2. Verifica y crea los Root Packages principales (incluyendo "Reportes" y "Sandbox").
 * 3. Itera sobre los Root Packages para crear o verificar las Vistas base de Arquitectura.
 * 4. Navega por las rutas para crear View Packages y subpaquetes (Gobierno, AS IS, Requerimientos, etc.).
 * 5. Desciende en la jerarquía de Metamodelos para crear estructuras profundas (Metamodelo, ArqueHUB, EAMAILER, Despliegue).
 * 6. Registra en la ventana "System Output" cada validación (Encontrado vs Creado) para auditoría.
 * 7. Finaliza la ejecución actualizando el Project Browser.
 * * Prerrequisitos:
 * - Realizar un Backup del repositorio actual antes de ejecutar.
 * - Tener la librería "!INC Arquesoft.Arquesoft-Lib" accesible en el modelo.
 * - Disponer de permisos de escritura y diseño en el repositorio.
 */

!INC Arquesoft.Arquesoft-Lib

function main() {
    // Inicialización requerida
    startScript("Reestructuracion Repositorio Claro");

    Session.Output("==================================================");
    Session.Output("INICIANDO REESTRUCTURACIÓN DEL REPOSITORIO");
    Session.Output("==================================================");

    // ---------------------------------------------------------
    // 1. Crear / Verificar Root Packages
    // ---------------------------------------------------------
    Session.Output("\n--- Validando Root Packages ---");
    var rootAdmin = getOrCreatePackage(null, "Administración Repositorio", true);
    var rootRef = getOrCreatePackage(null, "Arquitecturas de Referencia", true);
    var rootAsIs = getOrCreatePackage(null, "Arquitecturas Situación Actual (AS IS)", true);
    var rootReq = getOrCreatePackage(null, "Gestión de Requerimientos Arquitectura Corporativa", true);
    var rootToBe = getOrCreatePackage(null, "Arquitectura Situación Objetivo (TO BE)", true);
    var rootReportes = getOrCreatePackage(null, "Reportes", true); // Requerido para el punto 8 y 15
    var rootSandbox = getOrCreatePackage(null, "Sandbox", true);   // Requerido para el punto 22

    // ---------------------------------------------------------
    // 2. Crear / Verificar View packages en todos excepto "Administración Repositorio"
    // ---------------------------------------------------------
    Session.Output("\n--- Validando View Packages Estándar ---");
    var viewNames = ["Arquitectura de Procesos", "Arquitectura de Datos", "Arquitectura de TI"];
    // Incluimos Reportes y Sandbox para que tengan su estructura base de vistas
    var rootsForViews = [rootRef, rootAsIs, rootReq, rootToBe, rootReportes, rootSandbox];

    var i, j;
    for (i = 0; i < rootsForViews.length; i++) {
        if (rootsForViews[i] != null) {
            Session.Output("-> En Root: " + rootsForViews[i].Name);
            for (j = 0; j < viewNames.length; j++) {
                getOrCreatePackage(rootsForViews[i], viewNames[j], false);
            }
        }
    }

    // ---------------------------------------------------------
    // 3 y 4. Vistas Corporativas y de Gobierno
    // ---------------------------------------------------------
    Session.Output("\n--- Validando Vistas Específicas de Gestión y Gobierno ---");
    getOrCreatePackage(rootReq, "Arquitectura Corporativa", false);
    getOrCreatePackage(rootAdmin, "Gobierno Arquitectura Corporativa", false);

    // ---------------------------------------------------------
    // 5 y 6. Estructura de Metamodelos
    // ---------------------------------------------------------
    Session.Output("\n--- Validando Estructura de Metamodelos ---");
    var viewMetamodelos = getOrCreatePackage(rootAdmin, "Metamodelos, Flujos de Trabajo y MDG", false);
    
    var metaNames = ["Arquitectura Corporativa", "Arquitectura de Procesos", "Arquitectura de Datos", "Arquitectura de TI"];
    for (i = 0; i < metaNames.length; i++) {
        getOrCreatePackage(viewMetamodelos, metaNames[i], false);
    }

    // ---------------------------------------------------------
    // PUNTO DE EXPANSIÓN: NAVEGACIÓN Y CREACIÓN DE SUBPAQUETES ESPECÍFICOS
    // ---------------------------------------------------------
    Session.Output("\n--- Validando Paquetes Anidados Especiales ---");

    // -- Nodos Base Frecuentes (Las recuperamos usando la misma función segura) --
    var viewRefTI = getOrCreatePackage(rootRef, "Arquitectura de TI", false);
    var viewRepTI = getOrCreatePackage(rootReportes, "Arquitectura de TI", false);
    var viewAsIsTI = getOrCreatePackage(rootAsIs, "Arquitectura de TI", false);
    var viewAsIsProc = getOrCreatePackage(rootAsIs, "Arquitectura de Procesos", false);
    var viewReqTI = getOrCreatePackage(rootReq, "Arquitectura de TI", false);
    var viewReqProc = getOrCreatePackage(rootReq, "Arquitectura de Procesos", false);
    var metaTI = getOrCreatePackage(viewMetamodelos, "Arquitectura de TI", false);
    var viewSandboxTI = getOrCreatePackage(rootSandbox, "Arquitectura de TI", false);

    // Punto 7: Arquitecturas de Referencia > Arquitectura de TI (Punto 13 omitido intencionalmente)
    getOrCreatePackage(viewRefTI, "MODA", false); 

    // Puntos 8 y 15: Reportes > Arquitectura de TI
    getOrCreatePackage(viewRepTI, "Home", false); // Punto 8
    getOrCreatePackage(viewRepTI, "Reportes", false); // Punto 15

    // Puntos 9, 12, 16, 17: Arquitecturas Situación Actual(AS IS) > Arquitectura de TI
    getOrCreatePackage(viewAsIsTI, "Mapa de Capacidades de TI", false); // Punto 9
    getOrCreatePackage(viewAsIsTI, "Arquitectura Sistemas Legados", false); // Punto 12
    getOrCreatePackage(viewAsIsTI, "Catálogos", false); // Punto 16
    getOrCreatePackage(viewAsIsTI, "Vistas", false); // Punto 17

    // Punto 14: Arquitecturas Situación Actual (AS IS) > Arquitectura de Procesos
    getOrCreatePackage(viewAsIsProc, "Catálogo de Negocio", false); // Punto 14

    // Puntos 10, 11 y 18: Gestión de Requerimientos... > Arquitectura de TI
    getOrCreatePackage(viewReqTI, "Dominios de Arquitectura", false); // Punto 10
    getOrCreatePackage(viewReqTI, "Tabla de Convenciones", false); // Punto 11
    getOrCreatePackage(viewReqTI, "Proyectos y Requerimientos", false); // Punto 18

    // Punto 19: Gestión de Requerimientos... > Arquitectura de Procesos
    getOrCreatePackage(viewReqProc, "Requerimientos de procesos", false); // Punto 19

    // Puntos 20 y 21: Administración Repositorio > Metamodelos... > Arquitectura de TI
    getOrCreatePackage(metaTI, "Metamodelo", false); // Punto 20
    getOrCreatePackage(metaTI, "Imágenes", false); // Punto 21

    // Punto 22: Sandbox > Arquitectura de TI
    getOrCreatePackage(viewSandboxTI, "SandBox", false); // Punto 22

    // ---------------------------------------------------------
    // PROFUNDIZACIÓN EN METAMODELOS (Nuevas reglas)
    // ---------------------------------------------------------
    Session.Output("\n--- Profundizando en Jerarquías de Metamodelos ---");
    var metaDatos = getOrCreatePackage(viewMetamodelos, "Arquitectura de Datos", false);
    var metaProcesos = getOrCreatePackage(viewMetamodelos, "Arquitectura de Procesos", false);

    // Rama: Metamodelos > Arquitectura de Datos
    var metaDatos_Metamodelo = getOrCreatePackage(metaDatos, "Metamodelo", false);
    getOrCreatePackage(metaDatos_Metamodelo, "ArqueHUB", false);
    getOrCreatePackage(metaDatos_Metamodelo, "Esquema de Despliegue", false);

    // Rama: Metamodelos > Arquitectura de Procesos
    var metaProc_Metamodelo = getOrCreatePackage(metaProcesos, "Metamodelo", false);
    var metaProc_ArqueHUB = getOrCreatePackage(metaProc_Metamodelo, "ArqueHUB", false);
    getOrCreatePackage(metaProc_ArqueHUB, "Email Rules Automation (EAMAILER)", false);
    getOrCreatePackage(metaProc_Metamodelo, "Esquema de Despliegue", false);


    Session.Output("\n==================================================");
    Session.Output("EJECUCIÓN COMPLETADA EXITOSAMENTE");
    Session.Output("==================================================");
    
    // Refrescar la vista del Project Browser
    Repository.RefreshModelView(0);

    // Finalización requerida
    endScript();
}

/**
 * Función auxiliar para buscar un paquete por nombre o crearlo si no existe.
 * Implementa el objeto Enumerator nativo de JScript para evitar errores COM con 'GetAt(i)'.
 * @param {EA.Package} parentPkg El paquete padre (null si es Root).
 * @param {String} name El nombre del paquete a buscar o crear.
 * @param {Boolean} isRoot Verdadero si el paquete a crear es un Root Package (Modelo).
 * @return {EA.Package} El paquete encontrado o recién creado.
 */
function getOrCreatePackage(parentPkg, name, isRoot) {
    var pkgs;
    var p;

    // Prevención de error por nulos en el paquete padre
    if (!isRoot && parentPkg == null) {
        Session.Output("  [ERROR] El paquete padre es nulo para '" + name + "'. Omitiendo.");
        return null;
    }

    // Determinar la colección objetivo
    if (isRoot) {
        pkgs = Repository.Models;
    } else {
        pkgs = parentPkg.Packages;
    }

    // 1. Fase de Verificación: Uso de 'Enumerator' para iterar de forma segura la colección COM
    var enumPkgs = new Enumerator(pkgs);
    for (; !enumPkgs.atEnd(); enumPkgs.moveNext()) {
        p = enumPkgs.item();
        if (p.Name == name) {
            Session.Output("  [Encontrado] Omitiendo creación. Ya existe: '" + name + "'");
            return p; // Sale de la función inmediatamente retornando el existente
        }
    }

    // 2. Fase de Creación con manejo seguro
    try {
        Session.Output("  [Creado] Generando nuevo elemento: '" + name + "'");
        
        // REGLA DE ORO EA: Los Root Models exigen un string vacío, los demás exigen "Package"
        var tipoElemento = isRoot ? "" : "Package";
        
        p = pkgs.AddNew(name, tipoElemento);
        p.Update();
        pkgs.Refresh();
        
        return p;
    } catch (e) {
        var errMsg = (e.message) ? e.message : "Error interno COM.";
        Session.Output("  [ERROR CRÍTICO] Falló la creación de: '" + name + "'. Detalle: " + errMsg);
        return null;
    }
}

// Ejecutar la función principal
main();