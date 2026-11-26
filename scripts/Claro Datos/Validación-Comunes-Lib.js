!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Validación-Lib
!INC Claro Datos.Validación-Estándares-Lib
!INC Claro Datos.Validación-Diagramas-Lib
!INC Claro Datos.Validación-Objetos-Lib
!INC Claro Datos.Validación-Comunes-Lib
!INC Claro Datos.Validación-LinkedDocument-Lib

var CurrentContext = {
    servicePck: null,
    phasePck: null,
    epicPck: null,
	epicTemplatePck: null,
	phaseTemplatePck: null,
	serviceTemplatePck: null
};

	
function initializeCurrentContext(servicePackage) {
	if (typeof CurrentContext === "undefined" || !CurrentContext) {
        CurrentContext = {};
    }
	CurrentContext.servicePck = servicePackage;
	CurrentContext.phasePck = getPhaseFromServiceCode(servicePackage);
	CurrentContext.epicPck = getEpicFromPhase(CurrentContext.phasePck);
	CurrentContext.epicTemplatePck = Repository.GetPackageByGuid(GUID_PAQUETE_PLANTILLA_EPICA);
	CurrentContext.phaseTemplatePck = Repository.GetPackageByGuid(GUID_PAQUETE_PLANTILLA_FASE);
	CurrentContext.serviceTemplatePck = Repository.GetPackageByGuid(GUID_PAQUETE_PLANTILLA_CS);
}

/**
 * Valida el Diagrama Funcional de Procesamiento de Datos
 * @returns {boolean} true si el/los diagramas cumplen con la cantidad mínima de elementos y conectores.
 */
function validateDataProcessingFunctionalDiagram() {
    var isValid = true;

    // 1. Obtener el paquete
    var diagramPkg = getSubPackage(CurrentContext.servicePck, DIAGRAMA_FUNCIONAL_PROCESAMIENTO_DE_DATOS);

    if (!diagramPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + DIAGRAMA_FUNCIONAL_PROCESAMIENTO_DE_DATOS + "'");
        return false;
    }

    // 2. Validar presencia de diagramas
    if (diagramPkg.Diagrams.Count === 0) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No existe ningún diagrama dentro del paquete '" + DIAGRAMA_FUNCIONAL_PROCESAMIENTO_DE_DATOS + "'");
        return false;
    }

    // 3. Iterar y validar elementos y conectores en cada diagrama del paquete
    for (var i = 0; i < diagramPkg.Diagrams.Count; i++) {
        var diagram = diagramPkg.Diagrams.GetAt(i);
        var elementCount = diagram.DiagramObjects.Count;
        var connectorCount = diagram.DiagramLinks.Count;

        if (elementCount < MIN_ELEMENTOS_DIAGRAMA_FUNCIONAL || connectorCount < MIN_CONECTORES_DIAGRAMA_FUNCIONAL) {
            Session.Output("  " + CHAR_CROSS + " El diagrama '" + diagram.Name + "' no cumple los mínimos. " +
                           "Elementos: " + elementCount + "/" + MIN_ELEMENTOS_DIAGRAMA_FUNCIONAL + ", " +
                           "Conectores: " + connectorCount + "/" + MIN_CONECTORES_DIAGRAMA_FUNCIONAL);
            isValid = false;
        }
    }

    // 4. Salida si todo está en orden
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " Diagrama Funcional de Procesamiento de Datos validado correctamente.");
    }

    return isValid;
}


/**
 * Valida el Diagrama de Contexto
 * @returns {boolean} true si el/los diagramas cumplen con la cantidad mínima de elementos y conectores.
 */
function validateContextDiagram() {
    var isValid = true;

    // 1. Obtener el paquete
    var diagramPkg = getSubPackage(CurrentContext.servicePck, DIAGRAMA_DE_CONTEXTO);

    if (!diagramPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + DIAGRAMA_DE_CONTEXTO + "'");
        return false;
    }

    // 2. Validar presencia de diagramas
    if (diagramPkg.Diagrams.Count === 0) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No existe ningún diagrama dentro del paquete '" + DIAGRAMA_DE_CONTEXTO + "'");
        return false;
    }

    // 3. Iterar y validar elementos y conectores en cada diagrama del paquete
    for (var i = 0; i < diagramPkg.Diagrams.Count; i++) {
        var diagram = diagramPkg.Diagrams.GetAt(i);
        var elementCount = diagram.DiagramObjects.Count;
        var connectorCount = diagram.DiagramLinks.Count;

        if (elementCount < MIN_ELEMENTOS_DIAGRAMA_CONTEXTO || connectorCount < MIN_CONECTORES_DIAGRAMA_CONTEXTO) {
            Session.Output("  " + CHAR_CROSS + " El diagrama '" + diagram.Name + "' no cumple los mínimos. " +
                           "Elementos: " + elementCount + "/" + MIN_ELEMENTOS_DIAGRAMA_CONTEXTO + ", " +
                           "Conectores: " + connectorCount + "/" + MIN_CONECTORES_DIAGRAMA_CONTEXTO);
            isValid = false;
        }
    }

    // 4. Salida si todo está en orden
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " Diagrama de Contexto validado correctamente.");
    }

    return isValid;
}

/**
 * Valida el Diagrama de Solución
 * @returns {boolean} true si el/los diagramas cumplen con la cantidad mínima de elementos y conectores.
 */
function validateSolutionDiagram() {
    var isValid = true;

    // 1. Obtener el paquete
    var diagramPkg = getSubPackage(CurrentContext.servicePck, DIAGRAMA_SOLUCION);

    if (!diagramPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + DIAGRAMA_SOLUCION + "'");
        return false;
    }

    // 2. Validar presencia de diagramas
    if (diagramPkg.Diagrams.Count === 0) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No existe ningún diagrama dentro del paquete '" + DIAGRAMA_SOLUCION + "'");
        return false;
    }

    // 3. Iterar y validar elementos y conectores en cada diagrama del paquete
    for (var i = 0; i < diagramPkg.Diagrams.Count; i++) {
        var diagram = diagramPkg.Diagrams.GetAt(i);
        var elementCount = diagram.DiagramObjects.Count;
        var connectorCount = diagram.DiagramLinks.Count;

        if (elementCount < MIN_ELEMENTOS_DIAGRAMA_SOLUCION || connectorCount < MIN_CONECTORES_DIAGRAMA_SOLUCION) {
            Session.Output("  " + CHAR_CROSS + " El diagrama '" + diagram.Name + "' no cumple los mínimos. " +
                           "Elementos: " + elementCount + "/" + MIN_ELEMENTOS_DIAGRAMA_SOLUCION + ", " +
                           "Conectores: " + connectorCount + "/" + MIN_CONECTORES_DIAGRAMA_SOLUCION);
            isValid = false;
        }
    }

    // 4. Salida si todo está en orden
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " Diagrama de Solución validado correctamente.");
    }

    return isValid;
}

/**
 * Valida el Linaje de Datos
 * @returns {boolean} true si el/los diagramas cumplen con la cantidad mínima de elementos y conectores.
 */
function validateDataLineage() {
    var isValid = true;

    // 1. Obtener el paquete
    var diagramPkg = getSubPackage(CurrentContext.servicePck, LINAJE_DE_DATOS);

    if (!diagramPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + LINAJE_DE_DATOS + "'");
        return false;
    }

    // 2. Validar presencia de diagramas
    if (diagramPkg.Diagrams.Count === 0) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No existe ningún diagrama dentro del paquete '" + LINAJE_DE_DATOS + "'");
        return false;
    }

    // 3. Iterar y validar elementos y conectores en cada diagrama del paquete
    for (var i = 0; i < diagramPkg.Diagrams.Count; i++) {
        var diagram = diagramPkg.Diagrams.GetAt(i);
        var elementCount = diagram.DiagramObjects.Count;
        var connectorCount = diagram.DiagramLinks.Count;

        if (elementCount < MIN_ELEMENTOS_LINAJE_DE_DATOS || connectorCount < MIN_CONECTORES_LINAJE_DE_DATOS) {
            Session.Output("  " + CHAR_CROSS + " El diagrama '" + diagram.Name + "' no cumple los mínimos. " +
                           "Elementos: " + elementCount + "/" + MIN_ELEMENTOS_LINAJE_DE_DATOS + ", " +
                           "Conectores: " + connectorCount + "/" + MIN_CONECTORES_LINAJE_DE_DATOS);
            isValid = false;
        }
    }

    // 4. Salida si todo está en orden
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " Linaje de Datos validado correctamente.");
    }

    return isValid;
}

/**
 * Valida el Modelo Dimensional
 * @returns {boolean} true si el/los diagramas cumplen con la cantidad mínima de elementos y conectores.
 */
function validateDimensionalModel() {
    var isValid = true;

    // 1. Obtener el paquete
    var diagramPkg = getSubPackage(CurrentContext.servicePck, MODELO_DIMENSIONAL);

    if (!diagramPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + MODELO_DIMENSIONAL + "'");
        return false;
    }

    // 2. Validar presencia de diagramas
    if (diagramPkg.Diagrams.Count === 0) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No existe ningún diagrama dentro del paquete '" + MODELO_DIMENSIONAL + "'");
        return false;
    }

    // 3. Iterar y validar elementos y conectores en cada diagrama del paquete
    for (var i = 0; i < diagramPkg.Diagrams.Count; i++) {
        var diagram = diagramPkg.Diagrams.GetAt(i);
        var elementCount = diagram.DiagramObjects.Count;
        var connectorCount = diagram.DiagramLinks.Count;

        if (elementCount < MIN_ELEMENTOS_MODELO_DIMENSIONAL || connectorCount < MIN_CONECTORES_MODELO_DIMENSIONAL) {
            Session.Output("  " + CHAR_CROSS + " El diagrama '" + diagram.Name + "' no cumple los mínimos. " +
                           "Elementos: " + elementCount + "/" + MIN_ELEMENTOS_MODELO_DIMENSIONAL + ", " +
                           "Conectores: " + connectorCount + "/" + MIN_CONECTORES_MODELO_DIMENSIONAL);
            isValid = false;
        }
    }

    // 4. Salida si todo está en orden
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " Modelo Dimensional validado correctamente.");
    }

    return isValid;
}

/**
 * Valida la sección de Entregables
 * @returns {boolean} true si el/los diagramas contienen más de 1 elemento.
 */
function validateDeliverables() {
    var isValid = true;

    // 1. Obtener el paquete
    var targetPkg = getSubPackage(CurrentContext.servicePck, ENTREGABLES);

    if (!targetPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + ENTREGABLES + "'");
        return false;
    }

    // 2. Validar presencia de diagramas
    if (targetPkg.Diagrams.Count === 0) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No existe ningún diagrama dentro del paquete '" + ENTREGABLES + "'");
        return false;
    }

    // 3. Iterar y validar cantidad de elementos por diagrama
    for (var i = 0; i < targetPkg.Diagrams.Count; i++) {
        var diagram = targetPkg.Diagrams.GetAt(i);
        var elementCount = diagram.DiagramObjects.Count;

        if (elementCount < MIN_ELEMENTOS_ENTREGABLES) {
            Session.Output("  " + CHAR_CROSS + " El diagrama '" + diagram.Name + "' requiere más de 1 elemento. Encontrados: " + elementCount);
            isValid = false;
        }
    }

    // 4. Salida si todo está en orden
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " Entregables validados correctamente.");
    }

    return isValid;
}

/**
 * Valida la sección de Reglas de Negocio
 * @returns {boolean} true si los diagramas contienen al menos 1 elemento y todos tienen el estereotipo 'Regla de negocio'.
 */
function validateBusinessRules() {
    var isValid = true;

    // 1. Obtener el paquete
    var diagramPkg = getSubPackage(CurrentContext.servicePck, REGLAS_DE_NEGOCIO);

    if (!diagramPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + REGLAS_DE_NEGOCIO + "'");
        return false;
    }

    // 2. Validar presencia de diagramas
    if (diagramPkg.Diagrams.Count === 0) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No existe ningún diagrama dentro del paquete '" + REGLAS_DE_NEGOCIO + "'");
        return false;
    }

    // 3. Iterar diagramas y validar elementos y estereotipos
    for (var i = 0; i < diagramPkg.Diagrams.Count; i++) {
        var diagram = diagramPkg.Diagrams.GetAt(i);
        var elementCount = diagram.DiagramObjects.Count;

        if (elementCount < MIN_ELEMENTOS_REGLAS_DE_NEGOCIO) {
            Session.Output("  " + CHAR_CROSS + " El diagrama '" + diagram.Name + "' no cumple el mínimo de elementos requerido (" + MIN_ELEMENTOS_REGLAS_DE_NEGOCIO + "). Encontrados: " + elementCount);
            isValid = false;
        }

        for (var j = 0; j < elementCount; j++) {
            var diagObj = diagram.DiagramObjects.GetAt(j);
            var element = Repository.GetElementByID(diagObj.ElementID);

            // El MDG define 'Regla de Negocio' (N mayúscula): se compara sin distinguir mayúsculas
            if (element && !vHasStereotype(element, "Regla de Negocio")) {
                Session.Output("  " + CHAR_CROSS + " El elemento '" + element.Name + "' en el diagrama '" + diagram.Name + "' tiene el estereotipo '" + element.Stereotype + "'. Se esperaba 'Regla de Negocio'.");
                isValid = false;
            }
        }
    }

    // 4. Salida si todo está en orden
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " Reglas de Negocio validadas correctamente.");
    }

    return isValid;
}

/**
 * Valida la Estrategia de Carga evaluando su Documento Vinculado frente a la plantilla.
 * @returns {boolean}
 */
function validateLoadStrategy() {
    var targetPkg = getSubPackage(CurrentContext.servicePck, ESTRATEGIA_DE_CARGA);

    if (!targetPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + ESTRATEGIA_DE_CARGA + "'");
        return false;
    }

    var templatePkg = getSubPackage(CurrentContext.serviceTemplatePck, ESTRATEGIA_DE_CARGA);

    if (!isLinkedDocumentModified(targetPkg, templatePkg)) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: El paquete '" + ESTRATEGIA_DE_CARGA + "' no tiene un Documento Vinculado o no ha sido modificado respecto a la plantilla.");
        return false;
    }

    Session.Output("  " + CHAR_CHECK + " Estrategia de Carga validada correctamente.");
    return true;
}

/**
 * Valida la sección de Extracciones
 * @returns {boolean} true si los diagramas contienen al menos 3 objetos, 2 conectores
 * y todos sus elementos tienen estereotipos válidos ("Tabla", "Vista", "Job extracción", "Archivo").
 */
function validateExtractions() {
    var isValid = true;
    var allowedStereotypes = ["Tabla", "Vista", "Job extracción", "Archivo"];

    // 1. Obtener el paquete
    var diagramPkg = getSubPackage(CurrentContext.servicePck, EXTRACCIONES);

    if (!diagramPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + EXTRACCIONES + "'");
        return false;
    }

    // 2. Validar presencia de diagramas
    if (diagramPkg.Diagrams.Count === 0) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No existe ningún diagrama dentro del paquete '" + EXTRACCIONES + "'");
        return false;
    }

    // 3. Iterar diagramas y validar recuentos y estereotipos
    for (var i = 0; i < diagramPkg.Diagrams.Count; i++) {
        var diagram = diagramPkg.Diagrams.GetAt(i);
        var elementCount = diagram.DiagramObjects.Count;
        var connectorCount = diagram.DiagramLinks.Count;

        if (elementCount < MIN_ELEMENTOS_EXTRACCIONES || connectorCount < MIN_CONECTORES_EXTRACCIONES) {
            Session.Output("  " + CHAR_CROSS + " El diagrama '" + diagram.Name + "' no cumple los mínimos. " +
                           "Elementos: " + elementCount + "/" + MIN_ELEMENTOS_EXTRACCIONES + ", " +
                           "Conectores: " + connectorCount + "/" + MIN_CONECTORES_EXTRACCIONES);
            isValid = false;
        }

        for (var j = 0; j < elementCount; j++) {
            var diagObj = diagram.DiagramObjects.GetAt(j);
            var element = Repository.GetElementByID(diagObj.ElementID);

            if (element) {
                var isAllowed = vHasAnyStereotype(element, allowedStereotypes);

                if (!isAllowed) {
                    Session.Output("  " + CHAR_CROSS + " El elemento '" + element.Name + "' en el diagrama '" + diagram.Name +
                                   "' tiene un estereotipo no permitido ('" + element.Stereotype + "'). Se esperaba uno de: " + allowedStereotypes.join(", "));
                    isValid = false;
                }
            }
        }
    }

    // 4. Salida si todo está en orden
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " Extracciones validadas correctamente.");
    }

    return isValid;
}

/**
 * Valida la sección de Ejecutables
 * @returns {boolean} true si los diagramas contienen al menos 1 elemento y todos tienen el estereotipo 'Job'.
 */
function validateExecutables() {
    var isValid = true;

    // 1. Obtener el paquete
    var targetPkg = getSubPackage(CurrentContext.servicePck, EJECUTABLES);

    if (!targetPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + EJECUTABLES + "'");
        return false;
    }

    // 2. Validar presencia de diagramas
    if (targetPkg.Diagrams.Count === 0) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No existe ningún diagrama dentro del paquete '" + EJECUTABLES + "'");
        return false;
    }

    // 3. Iterar diagramas y validar cantidad de elementos y estereotipo 'Job'
    for (var i = 0; i < targetPkg.Diagrams.Count; i++) {
        var diagram = targetPkg.Diagrams.GetAt(i);
        var elementCount = diagram.DiagramObjects.Count;

        if (elementCount < MIN_ELEMENTOS_EJECUTABLES) {
            Session.Output("  " + CHAR_CROSS + " El diagrama '" + diagram.Name + "' no cumple el mínimo de elementos requerido (" + MIN_ELEMENTOS_EJECUTABLES + "). Encontrados: " + elementCount);
            isValid = false;
        }

        for (var j = 0; j < elementCount; j++) {
            var diagObj = diagram.DiagramObjects.GetAt(j);
            var element = Repository.GetElementByID(diagObj.ElementID);

            if (element && !vHasStereotype(element, "Job")) {
                Session.Output("  " + CHAR_CROSS + " El elemento '" + element.Name + "' en el diagrama '" + diagram.Name + "' tiene el estereotipo '" + element.Stereotype + "'. Se esperaba 'Job'.");
                isValid = false;
            }
        }
    }

    // 4. Salida si todo está en orden
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " Ejecutables validados correctamente.");
    }

    return isValid;
}

/**
 * Valida la sección de Dependencias
 * @returns {boolean} true si los diagramas contienen al menos 1 elemento y todos tienen estereotipos válidos ("Tabla", "Archivo").
 * Nota: el SQL de los reportes 'Dependencias' (AyD) y 'Procesos fuente' (MT) filtra Stereotype IN ('Tabla','Archivo'),
 * por lo que una Vista no saldría en el documento (MD-008 / MD-153).
 */
function validateDependencies() {
    var isValid = true;
    var allowedStereotypes = ["Tabla", "Archivo"];

    // 1. Obtener el paquete
    var targetPkg = getSubPackage(CurrentContext.servicePck, DEPENDENCIAS);

    if (!targetPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + DEPENDENCIAS + "'");
        return false;
    }

    // 2. Validar presencia de diagramas
    if (targetPkg.Diagrams.Count === 0) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No existe ningún diagrama dentro del paquete '" + DEPENDENCIAS + "'");
        return false;
    }

    // 3. Iterar diagramas y validar elementos y estereotipos
    for (var i = 0; i < targetPkg.Diagrams.Count; i++) {
        var diagram = targetPkg.Diagrams.GetAt(i);
        var elementCount = diagram.DiagramObjects.Count;

        if (elementCount < MIN_ELEMENTOS_DEPENDENCIAS) {
            Session.Output("  " + CHAR_CROSS + " El diagrama '" + diagram.Name + "' no cumple el mínimo de elementos requerido (" + MIN_ELEMENTOS_DEPENDENCIAS + "). Encontrados: " + elementCount);
            isValid = false;
        }

        for (var j = 0; j < elementCount; j++) {
            var diagObj = diagram.DiagramObjects.GetAt(j);
            var element = Repository.GetElementByID(diagObj.ElementID);

            if (element) {
                var isAllowed = vHasAnyStereotype(element, allowedStereotypes);

                if (!isAllowed) {
                    Session.Output("  " + CHAR_CROSS + " El elemento '" + element.Name + "' en el diagrama '" + diagram.Name +
                                   "' tiene un estereotipo no permitido ('" + element.Stereotype + "'). Se esperaba uno de: " + allowedStereotypes.join(", "));
                    isValid = false;
                }
            }
        }
    }

    // 4. Salida si todo está en orden
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " Dependencias validadas correctamente.");
    }

    return isValid;
}

/**
 * Valida la sección de Fuentes
 * @returns {boolean} true si los diagramas contienen al menos 1 elemento y todos tienen estereotipos válidos ("Vista", "Tabla", "Archivo").
 */
function validateSources() {
    var isValid = true;
    var allowedStereotypes = ["Vista", "Tabla", "Archivo"];

    // 1. Obtener el paquete
    var targetPkg = getSubPackage(CurrentContext.servicePck, FUENTES);

    if (!targetPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + FUENTES + "'");
        return false;
    }

    // 2. Validar presencia de diagramas
    if (targetPkg.Diagrams.Count === 0) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No existe ningún diagrama dentro del paquete '" + FUENTES + "'");
        return false;
    }

    // 3. Iterar diagramas y validar elementos y estereotipos
    for (var i = 0; i < targetPkg.Diagrams.Count; i++) {
        var diagram = targetPkg.Diagrams.GetAt(i);
        var elementCount = diagram.DiagramObjects.Count;

        if (elementCount < MIN_ELEMENTOS_FUENTES) {
            Session.Output("  " + CHAR_CROSS + " El diagrama '" + diagram.Name + "' no cumple el mínimo de elementos requerido (" + MIN_ELEMENTOS_FUENTES + "). Encontrados: " + elementCount);
            isValid = false;
        }

        for (var j = 0; j < elementCount; j++) {
            var diagObj = diagram.DiagramObjects.GetAt(j);
            var element = Repository.GetElementByID(diagObj.ElementID);

            if (element) {
                var isAllowed = vHasAnyStereotype(element, allowedStereotypes);

                if (!isAllowed) {
                    Session.Output("  " + CHAR_CROSS + " El elemento '" + element.Name + "' en el diagrama '" + diagram.Name +
                                   "' tiene un estereotipo no permitido ('" + element.Stereotype + "'). Se esperaba uno de: " + allowedStereotypes.join(", "));
                    isValid = false;
                }
            }
        }
    }

    // 4. Salida si todo está en orden
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " Fuentes validadas correctamente.");
    }

    return isValid;
}

// ==============================================================================
// VALIDACIONES COMPLEMENTARIAS (Lista unificada de validaciones - Claro Datos)
// ==============================================================================

/**
 * Valida el contexto jerárquico del servicio (EX-001, EX-002, MD-043 / MD-145, ES-003).
 *  - Las plantillas de CS, Fase y Épica existen (por GUID).
 *  - El Código de Servicio tiene estereotipo 'Código de Servicio', cuelga de una Fase y esta de una Épica.
 *  - Los paquetes Fase y Épica tienen su elemento asociado (el SQL de 'Código y Nombre proceso' cruza t_package.ea_guid = t_object.ea_guid).
 */
function validateServiceHierarchy() {
    var isValid = true;
    var ctx = CurrentContext;

    if (!ctx.serviceTemplatePck) isValid = vFail("Jerarquía: no existe la plantilla de Código de Servicio (" + GUID_PAQUETE_PLANTILLA_CS + ").");
    if (!ctx.phaseTemplatePck) isValid = vFail("Jerarquía: no existe la plantilla de Fase (" + GUID_PAQUETE_PLANTILLA_FASE + ").");
    if (!ctx.epicTemplatePck) isValid = vFail("Jerarquía: no existe la plantilla de Épica (" + GUID_PAQUETE_PLANTILLA_EPICA + ").");

    if (!ctx.servicePck || !ctx.servicePck.Element || !vHasStereotype(ctx.servicePck.Element, "Código de Servicio")) {
        isValid = vFail("Jerarquía: el paquete validado no tiene el estereotipo 'Código de Servicio'.");
    }
    if (!ctx.phasePck) {
        isValid = vFail("Jerarquía: el Código de Servicio no está dentro de un paquete con estereotipo 'Fase'.");
    } else if (!ctx.epicPck) {
        isValid = vFail("Jerarquía: la Fase '" + ctx.phasePck.Name + "' no está dentro de un paquete con estereotipo 'Épica'.");
    }

    var checks = [ctx.phasePck, ctx.epicPck];
    for (var i = 0; i < checks.length; i++) {
        var p = checks[i];
        if (!p) continue;
        var rows = vSqlRows("SELECT COUNT(*) AS cnt FROM t_object WHERE ea_guid = '" + p.PackageGUID + "'");
        if (rows.length === 0 || parseInt(rows[0].cnt, 10) === 0) {
            isValid = vFail("Jerarquía: el paquete '" + p.Name + "' no tiene elemento asociado (mismo GUID); el reporte 'Información general' saldría vacío.");
        }
    }

    if (ctx.epicPck) {
        var root = Repository.GetPackageByGuid(GUID_PAQUETE_RAIZ_EPICAS_EN_CURSO);
        if (root && !vIsPackageUnder(ctx.epicPck, root)) {
            vWarn("Jerarquía: la Épica '" + ctx.epicPck.Name + "' no está bajo la carpeta 'Épicas en curso'.");
        }
    }

    if (isValid) vOk("Jerarquía Épica > Fase > Código de Servicio validada correctamente.");
    return isValid;
}

/**
 * Valida la estructura del servicio instanciado contra la plantilla (ES-002, FN-042).
 *  - Cada paquete de 1er y 2do nivel de la plantilla existe en el CS (por prefijo de nombre).
 *  - La cantidad de diagramas de cada paquete no es menor que la de la plantilla.
 */
function validateServiceStructure() {
    var isValid = true;
    var tpl = CurrentContext.serviceTemplatePck;
    var cs = CurrentContext.servicePck;
    if (!tpl || !cs) return vFail("Estructura: no se pudo cargar el Código de Servicio o su plantilla.");

    function compare(tplPkg, csPkg, path) {
        for (var i = 0; i < tplPkg.Packages.Count; i++) {
            var tChild = tplPkg.Packages.GetAt(i);
            // Los master document se renombran con otro estándar: se buscan por contenido del nombre
            var isMaster = tChild.Element && vTrim(tChild.Element.Stereotype).toLowerCase() === "master document";
            var found = null;
            for (var j = 0; j < csPkg.Packages.Count; j++) {
                var cChild = csPkg.Packages.GetAt(j);
                if ((isMaster && cChild.Name.indexOf(tChild.Name) > -1) || cChild.Name.indexOf(tChild.Name) === 0) {
                    found = cChild;
                    break;
                }
            }
            if (!found) {
                isValid = vFail("Estructura: falta el paquete '" + path + tChild.Name + "' (o fue renombrado; los validadores lo buscan por nombre).");
                continue;
            }
            if (found.Diagrams.Count < tChild.Diagrams.Count) {
                isValid = vFail("Estructura: el paquete '" + found.Name + "' tiene " + found.Diagrams.Count + " diagrama(s); la plantilla tiene " + tChild.Diagrams.Count + ".");
            }
            if (!isMaster) compare(tChild, found, path + tChild.Name + " / ");
        }
    }
    compare(tpl, cs, "");

    if (isValid) vOk("Estructura de paquetes del Código de Servicio validada contra la plantilla.");
    return isValid;
}

/**
 * Valida el estado del Código de Servicio (FN-043, FN-053).
 *  - El tag 'Estado Código de Servicio' tiene un valor del catálogo de estados.
 *  - Existen los tags de auditoría del estado 'Creado' (DAT_T/U/C Creado).
 */
function validateServiceState() {
    var isValid = true;
    var el = CurrentContext.servicePck ? CurrentContext.servicePck.Element : null;
    if (!el) return vFail("Estado: el Código de Servicio no tiene elemento asociado.");

    var state = vGetTag(el, NOMBRE_TAG_ESTADO_CS);
    if (vIsEmpty(state)) {
        isValid = vFail("Estado: el tag '" + NOMBRE_TAG_ESTADO_CS + "' está vacío.");
    } else if (!vArrayContains(ESTADOS_VALIDOS_CS, state)) {
        isValid = vFail("Estado: el valor '" + state + "' del tag '" + NOMBRE_TAG_ESTADO_CS + "' no pertenece al catálogo de estados.");
    }

    var auditTags = [NOMBRE_TAG_T_CREADO, NOMBRE_TAG_U_CREADO, NOMBRE_TAG_C_CREADO];
    for (var i = 0; i < auditTags.length; i++) {
        if (!vIsTagFilled(el, auditTags[i])) {
            isValid = vFail("Estado: falta el tag de auditoría '" + auditTags[i] + "' (se escribe al crear el Código de Servicio).");
        }
    }

    if (isValid) vOk("Estado del Código de Servicio validado ('" + state + "').");
    return isValid;
}

/**
 * Valida datos básicos del Código de Servicio (EX-005 formato, RN-002 / RN-003, RN-005).
 *  - Nombre con formato XXXX_DOMINIO_TEMA (número de 4 dígitos, dominio y tema).
 *  - Alias (nombre del proceso) y Notas (descripción) diligenciados y distintos a los de la plantilla.
 */
function validateServiceCodeData() {
    var isValid = true;
    var cs = CurrentContext.servicePck;
    var tpl = CurrentContext.serviceTemplatePck;
    if (!cs) return vFail("Código de Servicio: no se encontró el paquete.");

    if (!REGEX_NOMBRE_CODIGO_SERVICIO.test(vTrim(cs.Name))) {
        isValid = vFail("Código de Servicio: el nombre '" + cs.Name + "' no cumple el formato XXXX_DOMINIO_TEMA (número de 4 dígitos, dominio y tema).");
    }
    if (vIsEmpty(cs.Alias) || (tpl && vEquals(cs.Alias, tpl.Alias))) {
        isValid = vFail("Código de Servicio: el Alias (objetivo / nombre del proceso) está vacío o es igual al de la plantilla.");
    }
    if (vIsEmpty(cs.Notes) || (tpl && vEquals(cs.Notes, tpl.Notes))) {
        isValid = vFail("Código de Servicio: las Notas (descripción) están vacías o son iguales a las de la plantilla.");
    }
    if (isValid) vOk("Datos del Código de Servicio validados correctamente.");
    return isValid;
}

/**
 * Valida el detalle de los Jobs del paquete Ejecutables (MD-015..019, MD-093, MD-109..113, RN-004).
 */
function validateExecutablesDetails() {
    var pkg = getSubPackage(CurrentContext.servicePck, EJECUTABLES);
    if (!pkg) return vFail("Ejecutables: no se encontró el paquete '" + EJECUTABLES + "'.");
    var jobs = vGetDiagramElements(pkg, ["Job"]);
    var isValid = true;

    isValid = vValidateNotes(jobs, "Ejecutables") && isValid;
    isValid = vValidateRequiredTags(jobs, TAGS_JOB, "Ejecutables") && isValid;
    for (var i = 0; i < jobs.length; i++) {
        if (!REGEX_NOMBRE_JOB.test(vTrim(jobs[i].Name))) {
            isValid = vFail("Ejecutables: el Job '" + jobs[i].Name + "' no cumple la nomenclatura JH_<nombre> (hijo) o JP_<nombre> (padre).");
        }
    }
    if (isValid) vOk("Ejecutables: detalle de Jobs (" + jobs.length + ") validado.");
    return isValid;
}

/**
 * Valida el detalle de las Extracciones (MD-027..033, MD-125..131).
 *  - Cada Job extracción tiene al menos un conector entrante desde una Tabla y exactamente uno saliente hacia una Tabla.
 *  - Origen y destino tienen estereotipo 'Tabla' y están en Esquema/Base de Datos.
 *  - Tags 'Tipo de extracción', 'Periodicidad', 'Hora ejecución'.
 */
function validateExtractionsDetails() {
    var pkg = getSubPackage(CurrentContext.servicePck, EXTRACCIONES);
    if (!pkg) return vFail("Extracciones: no se encontró el paquete '" + EXTRACCIONES + "'.");
    var isValid = true;
    var jobs = vGetDiagramElements(pkg, ["Job extracción"]);
    var connectors = vGetDiagramConnectors(pkg);

    if (jobs.length === 0) isValid = vFail("Extracciones: el diagrama no tiene ningún 'Job extracción'.");

    for (var i = 0; i < jobs.length; i++) {
        var job = jobs[i];
        var incoming = 0, outgoing = 0, endpoints = [];
        for (var c = 0; c < connectors.length; c++) {
            var conn = connectors[c];
            if (conn.SupplierID === job.ElementID) {
                var src = Repository.GetElementByID(conn.ClientID);
                if (vHasStereotype(src, "Tabla")) { incoming++; endpoints.push(src); }
                else isValid = vFail("Extracciones: el origen " + vLabel(src) + " del job '" + job.Name + "' debe ser una 'Tabla' (el reporte solo reconoce Tablas).");
            } else if (conn.ClientID === job.ElementID) {
                var dst = Repository.GetElementByID(conn.SupplierID);
                if (vHasStereotype(dst, "Tabla")) { outgoing++; endpoints.push(dst); }
                else isValid = vFail("Extracciones: el destino " + vLabel(dst) + " del job '" + job.Name + "' debe ser una 'Tabla' (el reporte solo reconoce Tablas).");
            }
        }
        if (incoming === 0) isValid = vFail("Extracciones: el job '" + job.Name + "' no tiene conector entrante desde una Tabla origen (desaparecería del reporte).");
        if (outgoing !== 1) isValid = vFail("Extracciones: el job '" + job.Name + "' debe tener exactamente un conector saliente hacia una Tabla destino (tiene " + outgoing + ").");
        isValid = vValidateInDbSchema(endpoints, "Extracciones") && isValid;
    }
    isValid = vValidateRequiredTags(jobs, TAGS_JOB_EXTRACCION, "Extracciones") && isValid;

    if (isValid) vOk("Extracciones: detalle de " + jobs.length + " job(s) de extracción validado.");
    return isValid;
}

/**
 * Valida el detalle de las Dependencias / Procesos fuente (MD-009..011, MD-154..156).
 */
function validateDependenciesDetails() {
    var pkg = getSubPackage(CurrentContext.servicePck, DEPENDENCIAS);
    if (!pkg) return vFail("Dependencias: no se encontró el paquete '" + DEPENDENCIAS + "'.");
    var items = vGetDiagramElements(pkg, ["Tabla", "Archivo"]);
    var isValid = true;
    isValid = vValidateNewOrModifiedTag(items, "Dependencias") && isValid;
    isValid = vValidateRequiredTags(items, ["Periodicidad"], "Dependencias") && isValid;
    isValid = vValidateInDbSchema(items, "Dependencias") && isValid;
    if (isValid) vOk("Dependencias: detalle de " + items.length + " objeto(s) validado.");
    return isValid;
}

/**
 * Valida el detalle de las Fuentes (MD-036..038).
 */
function validateSourcesDetails() {
    var pkg = getSubPackage(CurrentContext.servicePck, FUENTES);
    if (!pkg) return vFail("Fuentes: no se encontró el paquete '" + FUENTES + "'.");
    var items = vGetDiagramElements(pkg, ["Tabla", "Vista", "Archivo"]);
    var isValid = true;
    isValid = vValidateNewOrModifiedTag(items, "Fuentes") && isValid;
    isValid = vValidateInDbSchema(items, "Fuentes") && isValid;
    isValid = vValidateNotes(items, "Fuentes") && isValid;
    if (isValid) vOk("Fuentes: detalle de " + items.length + " fuente(s) validado.");
    return isValid;
}

/**
 * Valida el detalle de las Reglas de Negocio (MD-073..077, MD-158..162).
 */
function validateBusinessRulesDetails() {
    var pkg = getSubPackage(CurrentContext.servicePck, REGLAS_DE_NEGOCIO);
    if (!pkg) return vFail("Reglas de Negocio: no se encontró el paquete '" + REGLAS_DE_NEGOCIO + "'.");
    var rules = vGetDiagramElements(pkg, ["Regla de Negocio"]);
    var isValid = true;
    for (var i = 0; i < rules.length; i++) {
        if (vIsEmpty(rules[i].Name)) isValid = vFail("Reglas de Negocio: hay una regla sin nombre.");
    }
    isValid = vValidateNotes(rules, "Reglas de Negocio") && isValid;
    isValid = vValidateRequiredTags(rules, TAGS_REGLA_DE_NEGOCIO, "Reglas de Negocio") && isValid;
    if (isValid) vOk("Reglas de Negocio: detalle de " + rules.length + " regla(s) validado.");
    return isValid;
}

/**
 * Valida el detalle del Linaje de datos (FN-033..036, RN-009).
 *  - Solo conectores visibles entre Tablas; cada Tabla tiene conector de entrada o de salida.
 *  - Nombres de Tabla únicos en el diagrama (el linaje agrupa por nombre).
 *  - La dirección de cada conector coincide con la del Mapa Fuente-Destino (Client = origen, Supplier = destino).
 *  - Si el conector tiene los tags 'Tipo de relación', 'Campos llave' o 'Filtros', deben estar diligenciados.
 *  - Existe la matriz origen-destino en el documento vinculado (MD-049).
 */
function validateDataLineageDetails() {
    var pkg = getSubPackage(CurrentContext.servicePck, LINAJE_DE_DATOS);
    if (!pkg) return vFail("Linaje: no se encontró el paquete '" + LINAJE_DE_DATOS + "'.");
    var isValid = true;

    var tables = vGetDiagramElements(pkg, ["Tabla"]);
    var connectors = vGetDiagramConnectors(pkg);
    var linked = {};
    var tableIds = {};
    for (var t = 0; t < tables.length; t++) tableIds[tables[t].ElementID] = true;

    var tableConnectors = [];
    for (var c = 0; c < connectors.length; c++) {
        var conn = connectors[c];
        if (tableIds[conn.ClientID] && tableIds[conn.SupplierID]) {
            tableConnectors.push(conn);
            linked[conn.ClientID] = true;
            linked[conn.SupplierID] = true;
        }
    }
    if (tableConnectors.length === 0) isValid = vFail("Linaje: el diagrama no tiene ningún conector visible entre dos Tablas.");

    var names = {};
    for (var i = 0; i < tables.length; i++) {
        var key = vTrim(tables[i].Name).toLowerCase();
        if (names[key]) isValid = vFail("Linaje: hay más de una Tabla llamada '" + tables[i].Name + "' en el diagrama; el linaje agrupa por nombre y se mezclarían.");
        names[key] = true;
        if (!linked[tables[i].ElementID]) isValid = vFail("Linaje: la Tabla '" + tables[i].Name + "' no tiene conector de entrada ni de salida.");
    }

    // Dirección contra el Mapa Fuente-Destino
    var mfdPkg = getSubPackage(CurrentContext.servicePck, MAPA_FUENTE_DESTINO);
    if (mfdPkg) {
        var mfdPairs = {};
        var mfdConns = vGetDiagramConnectors(mfdPkg);
        for (var m = 0; m < mfdConns.length; m++) {
            mfdPairs[mfdConns[m].ClientID + ">" + mfdConns[m].SupplierID] = true;
        }
        for (var k = 0; k < tableConnectors.length; k++) {
            var tc = tableConnectors[k];
            if (!mfdPairs[tc.ClientID + ">" + tc.SupplierID] && mfdPairs[tc.SupplierID + ">" + tc.ClientID]) {
                isValid = vFail("Linaje: el conector entre '" + Repository.GetElementByID(tc.ClientID).Name + "' y '" +
                                Repository.GetElementByID(tc.SupplierID).Name + "' está dibujado al revés respecto al Mapa Fuente-Destino (origen → destino).");
            }
        }
    }

    for (var x = 0; x < tableConnectors.length; x++) {
        for (var g = 0; g < TAGS_LINAJE_CONECTOR.length; g++) {
            var v = vGetTag(tableConnectors[x], TAGS_LINAJE_CONECTOR[g]);
            if (v === "") {
                isValid = vFail("Linaje: el conector entre '" + Repository.GetElementByID(tableConnectors[x].ClientID).Name + "' y '" +
                                Repository.GetElementByID(tableConnectors[x].SupplierID).Name + "' tiene vacío el tag '" + TAGS_LINAJE_CONECTOR[g] + "'.");
            }
        }
    }

    // Matriz origen-destino (documento vinculado generado con 'DAT - Crear tabla linaje (sin word)')
    var templatePkg = getSubPackage(CurrentContext.serviceTemplatePck, LINAJE_DE_DATOS);
    var carrier = getLinkedDocumentCarrier(pkg);
    if (!isLinkedDocumentModified(pkg, templatePkg) &&
        !(carrier && isElementLinkedDocumentModified(carrier, getLinkedDocumentCarrier(templatePkg)))) {
        isValid = vFail("Linaje: el paquete '" + pkg.Name + "' no tiene el Documento Vinculado con la matriz origen-destino (genérela con 'DAT - Crear tabla linaje (sin word)').");
    }

    if (isValid) vOk("Linaje: detalle validado (" + tables.length + " tablas, " + tableConnectors.length + " conectores).");
    return isValid;
}

/**
 * Valida los Datos del usuario / Líder Técnico en la Épica (MD-097..099, FN-050, FN-051).
 */
function validateEpicUserData() {
    var epic = CurrentContext.epicPck;
    var tpl = CurrentContext.epicTemplatePck;
    if (!epic) return vFail("Datos del usuario: no se encontró la Épica del servicio.");
    var isValid = true;
    var tags = [NOMBRE_TAG_LIDER_TECNICO_NOMBRE, NOMBRE_TAG_LIDER_TECNICO_EMAIL, "Área solicitante"];
    for (var i = 0; i < tags.length; i++) {
        if (!isTagFilledAndDifferentFromTemplateValue(epic, tpl, tags[i], false)) {
            isValid = vFail("Datos del usuario: el tag '" + tags[i] + "' de la Épica está vacío o es igual al de la plantilla.");
        }
    }
    var mail = vGetTag(epic.Element, NOMBRE_TAG_LIDER_TECNICO_EMAIL);
    if (!vIsEmpty(mail) && !REGEX_CORREO.test(mail)) {
        isValid = vFail("Datos del usuario: el '" + NOMBRE_TAG_LIDER_TECNICO_EMAIL + "' ('" + mail + "') no tiene formato de correo válido.");
    }
    if (isValid) vOk("Datos del usuario (Líder Técnico) validados.");
    return isValid;
}

/**
 * Valida el Arquitecto asignado (RN-001): el CS tiene el tag 'Arquitecto Asignado' diligenciado.
 * Solo aplica a partir de la documentación de arquitectura.
 */
function validateAssignedArchitect() {
    var el = CurrentContext.servicePck ? CurrentContext.servicePck.Element : null;
    if (!el) return vFail("Arquitecto asignado: el Código de Servicio no tiene elemento.");
    if (!vIsTagFilled(el, NOMBRE_TAG_ARQUITECTO_ASIGNADO)) {
        return vFail("Arquitecto asignado: el tag '" + NOMBRE_TAG_ARQUITECTO_ASIGNADO + "' está vacío (se asigna automáticamente al aprobar la presentación).");
    }
    return vOk("Arquitecto asignado: '" + vGetTag(el, NOMBRE_TAG_ARQUITECTO_ASIGNADO) + "'.");
}
