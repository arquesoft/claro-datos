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

            if (element && element.Stereotype !== "Regla de negocio") {
                Session.Output("  " + CHAR_CROSS + " El elemento '" + element.Name + "' en el diagrama '" + diagram.Name + "' tiene el estereotipo '" + element.Stereotype + "'. Se esperaba 'Regla de negocio'.");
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
                var isAllowed = false;
                for (var k = 0; k < allowedStereotypes.length; k++) {
                    if (element.Stereotype === allowedStereotypes[k]) {
                        isAllowed = true;
                        break;
                    }
                }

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

            if (element && element.Stereotype !== "Job") {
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
 * @returns {boolean} true si los diagramas contienen al menos 1 elemento y todos tienen estereotipos válidos ("Vista", "Tabla", "Archivo").
 */
function validateDependencies() {
    var isValid = true;
    var allowedStereotypes = ["Vista", "Tabla", "Archivo"];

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
                var isAllowed = false;
                for (var k = 0; k < allowedStereotypes.length; k++) {
                    if (element.Stereotype === allowedStereotypes[k]) {
                        isAllowed = true;
                        break;
                    }
                }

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
        var diagram = diagramPkg = targetPkg.Diagrams.GetAt(i);
        var elementCount = diagram.DiagramObjects.Count;

        if (elementCount < MIN_ELEMENTOS_FUENTES) {
            Session.Output("  " + CHAR_CROSS + " El diagrama '" + diagram.Name + "' no cumple el mínimo de elementos requerido (" + MIN_ELEMENTOS_FUENTES + "). Encontrados: " + elementCount);
            isValid = false;
        }

        for (var j = 0; j < elementCount; j++) {
            var diagObj = diagram.DiagramObjects.GetAt(j);
            var element = Repository.GetElementByID(diagObj.ElementID);

            if (element) {
                var isAllowed = false;
                for (var k = 0; k < allowedStereotypes.length; k++) {
                    if (element.Stereotype === allowedStereotypes[k]) {
                        isAllowed = true;
                        break;
                    }
                }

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