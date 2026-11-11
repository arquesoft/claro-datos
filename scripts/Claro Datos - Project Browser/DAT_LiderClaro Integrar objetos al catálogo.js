!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderClaro Integrar objetos al catálogo
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Recorre jerárquicamente un Código de Servicio para identificar y 
 * agrupar objetos técnicos. Luego los integra al catálogo general utilizando 
 * la librería y finalmente notifica al Líder de Control para el cierre.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea INTEGRAR los objetos de este Código de Servicio al catálogo general?", promptYESNO);
    if (userConfirmation !== resultYes) {
        return;
    }

    // 2. Validación de Rol del ejecutante (Líder Claro)
    if (!isUserInGroupByName(GRUPO_LIDER_CLARO)) {
        Session.Prompt("Acceso denegado. Solo los usuarios con rol '" + GRUPO_LIDER_CLARO + "' pueden ejecutar esta acción.", promptOK);
        return;
    }

    // 3. Validación de Contexto (Paquete seleccionado en el Project Browser)
    if (Repository.GetTreeSelectedItemType() !== otPackage) {
        Session.Prompt("Seleccione un paquete de Código de Servicio en el Project Browser.", promptOK);
        return;
    }

    var csPkg = Repository.GetTreeSelectedPackage();
    if (csPkg.Element == null || csPkg.Element.Stereotype !== "Código de Servicio") {
        Session.Prompt("El paquete seleccionado no es un 'Código de Servicio'.", promptOK);
        return;
    }

    // 4. Validación de Estado del Código de Servicio
    var statusCS = getElementTagValue(csPkg.Element, NOMBRE_TAG_ESTADO_CS);
    if (statusCS !== ESTADO_IMPLEMENTACION_EXITOSA) {
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_IMPLEMENTACION_EXITOSA + "' para poder ejecutar la integración.", promptOK);
        return;
    }

    // 5. Ejecución (Start Script)
    startScript("DAT_LiderClaro Integrar Catalogo");
    Session.Output("Procesando integración para el CS: " + csPkg.Name + "...");

    try {
        // --- 5.1 FASE DE RECOLECCIÓN (1 solo recorrido jerárquico) ---
        var listDatabases = [];
        var listSchemas = [];
        var listTablesViews = []; // Agrupamos tablas y vistas para simplificar
        var listRoutes = [];      // Nueva lista para Rutas
        var listFiles = [];
        var listJobs = [];
        var listANS = [];
        var listSisnot = [];

        // Función auxiliar para saber si un elemento es hijo directo o indirecto de ciertos estereotipos
        function isChildOfStereotypes(parentElemID, stereo1, stereo2) {
            var currentParentID = parentElemID;
            while (currentParentID > 0) {
                var pEl = Repository.GetElementByID(currentParentID);
                if (pEl == null) break;
                if (pEl.Stereotype === stereo1 || pEl.Stereotype === stereo2) {
                    return true;
                }
                currentParentID = pEl.ParentID;
            }
            return false;
        }

        // Función recursiva para clasificar elementos
        function processElements(elements) {
            for (var e = 0; e < elements.Count; e++) {
                var el = elements.GetAt(e);
                var stereo = el.Stereotype;

                // Aplicado el spelling correcto: "Base de Datos"
                if (stereo === "Base de Datos") {
                    listDatabases.push(el);
                } else if (stereo === "Esquema") {
                    if (!isChildOfStereotypes(el.ParentID, "Base de Datos", "")) {
                        listSchemas.push(el);
                    }
                } else if (stereo === "Tabla" || stereo === "Vista") {
                    if (!isChildOfStereotypes(el.ParentID, "Esquema", "Base de Datos")) {
                        listTablesViews.push(el);
                    }
                } else if (stereo === "Ruta") {
                    // Recolección de rutas
                    listRoutes.push(el);
                } else if (stereo === "Archivo") {
                    listFiles.push(el);
                } else if (stereo === "Job" || stereo === "Job extracción") {
                    listJobs.push(el);
                } else if (stereo === "ANS") {
                    listANS.push(el);
                } else if (stereo === "Variable SISNOT") {
                    listSisnot.push(el);
                }

                // Recursividad si el elemento tiene sub-elementos
                if (el.Elements.Count > 0) {
                    processElements(el.Elements);
                }
            }
        }

        // Función recursiva para recorrer paquetes
        function processPackages(pkg) {
            processElements(pkg.Elements);
            for (var p = 0; p < pkg.Packages.Count; p++) {
                processPackages(pkg.Packages.GetAt(p));
            }
        }

        Session.Output("  Escaneando jerarquía del Código de Servicio...");
        processPackages(csPkg);

        // --- 5.2 FASE DE INTEGRACIÓN (Haciendo uso de Datos-Lib) ---
		
		var listErrors = [];
		
		Session.Output("  Moviendo " + listDatabases.length + " Bases de Datos...");
		for (var i = 0; i < listDatabases.length; i++) {
			if (!integrateDatabase(listDatabases[i])) {
				listErrors.push("Base de Datos '" + listDatabases[i].Name + "'");
			}
		}

		Session.Output("  Moviendo " + listSchemas.length + " Esquemas...");
		for (var i = 0; i < listSchemas.length; i++) {
			if (!integrateSchema(listSchemas[i])) {
				listErrors.push("Esquema '" + listSchemas[i].Name + "'");
			}
		}

		Session.Output("  Moviendo " + listTablesViews.length + " Tablas/Vistas...");
		for (var i = 0; i < listTablesViews.length; i++) {
			if (!integrateTableOrView(listTablesViews[i])) {
				listErrors.push("Tabla/Vista '" + listTablesViews[i].Name + "'");
			}
		}

		// Aseguramos que las Rutas se integren ANTES que los Archivos
		Session.Output("  Moviendo " + listRoutes.length + " Rutas...");
		for (var i = 0; i < listRoutes.length; i++) {
			if (!integrateRoutes(listRoutes[i])) {
				listErrors.push("Ruta '" + listRoutes[i].Name + "'");
			}
		}

		Session.Output("  Moviendo " + listFiles.length + " Archivos...");
		for (var i = 0; i < listFiles.length; i++) {
			if (!integrateFiles(listFiles[i])) {
				listErrors.push("Archivo '" + listFiles[i].Name + "'");
			}
		}

		Session.Output("  Moviendo " + listJobs.length + " Jobs / Jobs de Extracción...");
		for (var i = 0; i < listJobs.length; i++) {
			if (!integrateJobs(listJobs[i])) {
				listErrors.push("Job '" + listJobs[i].Name + "'");
			}
		}

		Session.Output("  Moviendo " + listANS.length + " ANS...");
		for (var i = 0; i < listANS.length; i++) {
			if (!integrateANS(listANS[i])) {
				listErrors.push("ANS '" + listANS[i].Name + "'");
			}
		}

		Session.Output("  Moviendo " + listSisnot.length + " Variables SISNOT...");
		for (var i = 0; i < listSisnot.length; i++) {
			if (!integrateSisnotVariable(listSisnot[i])) {
				listErrors.push("Variable SISNOT '" + listSisnot[i].Name + "'");
			}
		}
		
		// --- VALIDACIÓN: solo continuar si TODO se integró correctamente ---
		if (listErrors.length > 0) {
			Session.Output("  " + CHAR_CROSS + " La integración no se completó. " + listErrors.length + " objeto(s) fallaron:");
			for (var i = 0; i < listErrors.length; i++) {
				Session.Output("    - " + listErrors[i]);
			}
			endScript();
			Session.Prompt(
				"La integración no se completó: " + listErrors.length + " objeto(s) fallaron.\n" +
				"El estado NO fue actualizado y no se notificó al Líder de Control.\n" +
				"Revise la consola para el detalle de los errores.",
				promptOK
			);
			return;
		}

// --- 5.3 FASE DE ACTUALIZACIÓN DE ESTADO ---

        // --- 5.3 FASE DE ACTUALIZACIÓN DE ESTADO ---
        Session.Output("  Actualizando estado a '" + ESTADO_LIDER_CONTROL_NOTIFICADO_CIERRE + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_LIDER_CONTROL_NOTIFICADO_CIERRE, 
            NOMBRE_TAG_T_LIDER_CONTROL_NOTIFICADO_CIERRE, 
            NOMBRE_TAG_U_LIDER_CONTROL_NOTIFICADO_CIERRE,
            NOMBRE_TAG_C_LIDER_CONTROL_NOTIFICADO_CIERRE
        );

        // 5.4 Guardar Trigger de Notificación ("Notificar líder de control cierre")
        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_LIDER_CONTROL_CIERRE + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_LIDER_CONTROL_CIERRE, VALOR_TRIGGER_NOTIFICAR_LIDER_CONTROL_CIERRE, "");

        Session.Output("  " + CHAR_CHECK + " Proceso de integración completado con éxito.");
        endScript();

        Session.Prompt("Los objetos han sido integrados exitosamente. El estado avanzó a '" + ESTADO_LIDER_CONTROL_NOTIFICADO_CIERRE + "' y se notificó al Líder de control.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar la integración. Revise la consola para más detalles.", promptOK);
    }
}

main();