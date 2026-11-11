/**
 * Script Name: ActualizarNotasCodigosServicioPaquetes
 * Author: Experto en EA
 * Purpose: Leer un archivo Excel para actualizar la descripción (Notes) de los PAQUETES 
 * con un estereotipo específico basándose en su nombre. Reporta los faltantes.
 *
 * Procesos Fundamentales del Script:
 * 1. Definición de parámetros base (Rutas, GUID del paquete raíz, nombre de la hoja).
 * 2. Búsqueda recursiva en la colección de Paquetes (EA.Package) usando el GUID base.
 * 3. Almacenamiento en memoria (Scripting.Dictionary) de los paquetes que 
 * coinciden con el estereotipo "Código de Servicio".
 * 4. Instanciación del objeto COM de Microsoft Excel de forma oculta.
 * 5. Iteración a través de las filas del Excel, comenzando desde la fila 2.
 * 6. Comparación de nombres. Si coincide, actualiza las notas del Paquete. Si no, lo enlista.
 * 7. Cierre de procesos, liberación de memoria y registro de un reporte consolidado en consola.
 *
 * Prerrequisitos:
 * - Tener Microsoft Excel instalado.
 * - El archivo de Excel debe estar cerrado.
 * - Configurar correctamente la variable 'rutaExcel' en la sección de CONFIGURACIÓN.
 * - Asegurarse de que el paquete base existe y contiene subpaquetes con el estereotipo indicado.
 * - Permisos de escritura sobre los paquetes destino.
 */

!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib

function main() {
    startScript("Actualizar Notas de Paquetes desde Excel");

    // =======================================================
    // CONFIGURACIÓN (Actualizar antes de ejecutar)
    // =======================================================
    var rutaExcel = "D:\\Proyectos\\Trabajo-Arquesoft\\Claro\\Datos\\Listado_Actualizado_de_Codigos_de_Servicio.xlsx";
    var nombreHojaExcel = "Actualizar notas"; 
    var paqueteBaseGUID = "{E4D9A1CE-9E27-4942-89AA-5E8359588325}";
    var estereotipoObjetivo = "Código de Servicio";
    // =======================================================

    // 1. Obtener el paquete principal
    var paqueteBase as EA.Package;
    paqueteBase = Repository.GetPackageByGuid(paqueteBaseGUID);

    if (paqueteBase == null) {
        Session.Output("Error crítico: No se encontró el paquete con GUID " + paqueteBaseGUID);
        endScript();
        return;
    }

    // 2. Diccionario para optimizar búsqueda de paquetes
    var diccionarioPaquetes = new ActiveXObject("Scripting.Dictionary");
    Session.Output("Escaneando subpaquetes...");
    cargarPaquetesRecursivo(paqueteBase, estereotipoObjetivo, diccionarioPaquetes);
    Session.Output("Se cargaron " + diccionarioPaquetes.Count + " paquetes con estereotipo '" + estereotipoObjetivo + "'.");

    if (diccionarioPaquetes.Count === 0) {
        Session.Output("Proceso abortado: No hay paquetes para actualizar.");
        endScript();
        return;
    }

    // 3. Inicializar Excel
    var excelApp;
    try {
        excelApp = new ActiveXObject("Excel.Application");
    } catch (e) {
        Session.Output("Error crítico: No se pudo iniciar Excel.");
        endScript();
        return;
    }

    excelApp.Visible = false;
    excelApp.DisplayAlerts = false;
    
    var workbook;
    try {
        workbook = excelApp.Workbooks.Open(rutaExcel);
    } catch (e) {
        Session.Output("Error crítico: No se pudo abrir el archivo Excel.");
        excelApp.Quit();
        endScript();
        return;
    }

    var sheet = null;
    try {
        sheet = workbook.Sheets(nombreHojaExcel);
    } catch (e) {
        Session.Output("Advertencia: No se encontró la hoja '" + nombreHojaExcel + "'. Se usará la primera hoja.");
        sheet = workbook.Sheets(1);
    }

    // 4. Procesar el Excel
    Session.Output("Iniciando actualización de notas en paquetes...");
    var filaActual = 2;
    var contadorActualizados = 0;
    var listaNoEncontrados = []; 

    while (true) {
        var valorCeldaNombre = sheet.Cells(filaActual, 1).Value;
        
        if (valorCeldaNombre == null || valorCeldaNombre == undefined || valorCeldaNombre === "") {
            break; 
        }

        var nombrePaqueteExcel = new String(valorCeldaNombre).toString();
        var notasExcelRaw = sheet.Cells(filaActual, 2).Value;
        var notasExcel = (notasExcelRaw != null && notasExcelRaw != undefined) ? new String(notasExcelRaw).toString() : "";

        // Búsqueda en el diccionario de paquetes
        if (diccionarioPaquetes.Exists(nombrePaqueteExcel)) {
            var paqueteEncontrado as EA.Package;
            paqueteEncontrado = diccionarioPaquetes.Item(nombrePaqueteExcel);

            // Los paquetes también usan la propiedad 'Notes'
            if (paqueteEncontrado.Notes != notasExcel) {
                paqueteEncontrado.Notes = notasExcel;
                paqueteEncontrado.Update();
                contadorActualizados++;
                Session.Output("  [OK] Actualizado paquete: " + nombrePaqueteExcel);
            } else {
                Session.Output("  [SKIP] Sin cambios en paquete: " + nombrePaqueteExcel);
            }
        } else {
            listaNoEncontrados.push(nombrePaqueteExcel);
            Session.Output("  [ALERTA] Paquete '" + nombrePaqueteExcel + "' no encontrado.");
        }

        filaActual++;
    }

    // 5. Cierre seguro de Excel
    workbook.Close(false); 
    excelApp.Quit();
    excelApp = null; 

    // 6. Resumen de la operación
    Session.Output("");
    Session.Output("======================================");
    Session.Output("RESUMEN DE EJECUCIÓN (PAQUETES)");
    Session.Output("Total paquetes actualizados: " + contadorActualizados);
    Session.Output("Total paquetes no encontrados: " + listaNoEncontrados.length);
    
    if (listaNoEncontrados.length > 0) {
        Session.Output("--------------------------------------");
        Session.Output("LISTA PARA REVISIÓN MANUAL (No encontrados en EA):");
        for (var k = 0; k < listaNoEncontrados.length; k++) {
            Session.Output(" - " + listaNoEncontrados[k]);
        }
    }
    Session.Output("======================================");

    endScript();
}

/**
 * Función recursiva modificada para recorrer y extraer exclusicamente PAQUETES
 */
function cargarPaquetesRecursivo(paqueteBase /*: EA.Package*/, estereotipo /*: String*/, diccionario /*: ActiveXObject*/) {
    var subPaquetes as EA.Collection;
    subPaquetes = paqueteBase.Packages;
    
    for (var j = 0; j < subPaquetes.Count; j++) {
        var subPaquete as EA.Package;
        subPaquete = subPaquetes.GetAt(j);
		
        //Session.Output("subPaquete.StereotypeEx: " + subPaquete.StereotypeEx);
        // Verificamos si el subpaquete actual coincide con el estereotipo
        if (subPaquete.StereotypeEx == estereotipo) {
            if (!diccionario.Exists(subPaquete.Name)) {
                diccionario.Add(subPaquete.Name, subPaquete);
            }
        }
        
        // Seguimos profundizando en la estructura de paquetes
        cargarPaquetesRecursivo(subPaquete, estereotipo, diccionario);
    }
}

// Inicializador
main();