!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Validación-Lib
!INC Claro Datos.Validación-Estándares-Lib
!INC Claro Datos.Validación-Diagramas-Lib
!INC Claro Datos.Validación-Objetos-Lib
!INC Claro Datos.Validación-Comunes-Lib
!INC Claro Datos.Validación-LinkedDocument-Lib


// ==============================================================================
// FUNCIÓN PRINCIPAL / ORQUESTADOR 
// ==============================================================================
/**
 * Función principal para orquestar la validación completa del servicio
 * @param {object} servicePackage - El paquete raíz a validar
 */
function runFullValidationPPT(servicePackage) {
	initializeCurrentContext(servicePackage);
    var allValid = true;
	
    allValid = validateEpicSection() && allValid;
    allValid = validateDataProcessingFunctionalDiagram() && allValid;
    allValid = validateContextDiagram() && allValid;
    allValid = validateSolutionDiagram() && allValid;
    allValid = validateDataLineage() && allValid;
    allValid = validateDimensionalModel() && allValid;
    allValid = validateSolutionPrototype() && allValid;
    allValid = validateDeliverables() && allValid;
    allValid = validateVolumetrics() && allValid;
    allValid = validateControlsValidationsAndReprocesses() && allValid;
    allValid = validateImpacts() && allValid;

    if (!allValid) {
        Session.Output("La validación finalizó con errores. Revisa la consola para más detalles.");
    }
}

// ==============================================================================
// MÉTODOS DE VALIDACIÓN POR MODEL DOCUMENT 
// ==============================================================================


/**
 * Valida la estructura de la Sección Épica
 * @returns {boolean} true si todos los campos requeridos son válidos, false en caso contrario.
 */
function validateEpicSection() {
    var isValid = true;
    
    // Obtener las referencias del contexto global
    var epicPck = CurrentContext.epicPck;
    var epicTemplate = CurrentContext.epicTemplatePck;

    // 1. Validaciones de seguridad (Fail-fast)
    if (!epicPck) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete de la Épica asociado a este servicio");
        return false;
    }
    
    if (!epicTemplate) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se pudo cargar el paquete de la plantilla de Épica");
        return false;
    }

    // 2. Diccionario de configuración de los Tagged Values a evaluar
    var tagsToValidate = [
        { name: "Correo del Líder Técnico", isNotes: false },
        { name: "Nombre del Líder Técnico", isNotes: false },
        { name: "Área solicitante", isNotes: false },
        { name: "Custodio de producto de datos", isNotes: true },
        { name: "Custodio técnico", isNotes: true },
        { name: "Alcance", isNotes: true },
        { name: "Propósito de la solución", isNotes: true },
        { name: "Objetivo general", isNotes: true },
        { name: "Mejora funcional propuesta", isNotes: true },
        { name: "Problema identificado", isNotes: true },
        { name: "Nombre Fábrica", isNotes: false }
    ];

    // 3. Iterar sobre las reglas de validación
    for (var i = 0; i < tagsToValidate.length; i++) {
        var rule = tagsToValidate[i];
        
        var tagIsValid = isTagFilledAndDifferentFromTemplateValue(
            epicPck, 
            epicTemplate, 
            rule.name, 
            rule.isNotes
        );

        // Mensaje específico de error si la validación falla
        if (!tagIsValid) {
            Session.Output("  " + CHAR_CROSS + " Datos de la Épica incompletos: falta diligenciar: " + rule.name);
            isValid = false;
        }
    }

    // 4. Mensaje de éxito si todo pasó correctamente
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " Datos de la Épica validados correctamente.");
    }

    return isValid;
}

/**
 * Valida el Prototipo de Solución evaluando su Documento Vinculado frente a la plantilla.
 * @returns {boolean}
 */
function validateSolutionPrototype() {
    var targetPkg = getSubPackage(CurrentContext.servicePck, PRESENTACION_COMITE, PROTOTIPO_SOLUCION);

    if (!targetPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + PROTOTIPO_SOLUCION + "' en '" + PRESENTACION_COMITE + "'");
        return false;
    }

    var templatePkg = getSubPackage(CurrentContext.serviceTemplatePck, PRESENTACION_COMITE, PROTOTIPO_SOLUCION);

    if (!isLinkedDocumentModified(targetPkg, templatePkg)) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: El paquete '" + PROTOTIPO_SOLUCION + "' no tiene un Documento Vinculado o no ha sido modificado respecto a la plantilla.");
        return false;
    }

    Session.Output("  " + CHAR_CHECK + " Prototipo de Solución validado correctamente.");
    return true;
}


/**
 * Valida la Volumetría
 * @returns {boolean} true si el/los diagramas cumplen con la cantidad mínima de elementos.
 */
function validateVolumetrics() {
    var isValid = true;

    // 1. Obtener el paquete
    var targetPkg = getSubPackage(CurrentContext.servicePck, PRESENTACION_COMITE, VOLUMETRIA);

    if (!targetPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + VOLUMETRIA + "'");
        return false;
    }

    // 2. Validar presencia de diagramas
    if (targetPkg.Diagrams.Count === 0) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No existe ningún diagrama dentro del paquete '" + VOLUMETRIA + "'");
        return false;
    }

    // 3. Iterar y validar la cantidad de elementos por diagrama
    for (var i = 0; i < targetPkg.Diagrams.Count; i++) {
        var diagram = targetPkg.Diagrams.GetAt(i);
        var elementCount = diagram.DiagramObjects.Count;

        if (elementCount < MIN_ELEMENTOS_VOLUMETRIA) {
            Session.Output("  " + CHAR_CROSS + " El diagrama '" + diagram.Name + "' no cumple el mínimo requerido. " +
                           "Elementos: " + elementCount + "/" + MIN_ELEMENTOS_VOLUMETRIA);
            isValid = false;
        }
    }

    // 4. Salida si todo está en orden
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " Volumetría validada correctamente.");
    }

    return isValid;
}

/**
 * Valida Controles, Validaciones y Reprocesos evaluando su Documento Vinculado frente a la plantilla.
 * @returns {boolean}
 */
function validateControlsValidationsAndReprocesses() {
    var targetPkg = getSubPackage(CurrentContext.servicePck, PRESENTACION_COMITE, CONTROLES_VALIDACIONES_Y_REPROCESOS);

    if (!targetPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + CONTROLES_VALIDACIONES_Y_REPROCESOS + "' en '" + PRESENTACION_COMITE + "'");
        return false;
    }

    var templatePkg = getSubPackage(CurrentContext.serviceTemplatePck, PRESENTACION_COMITE, CONTROLES_VALIDACIONES_Y_REPROCESOS);

    if (!isLinkedDocumentModified(targetPkg, templatePkg)) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: El paquete '" + CONTROLES_VALIDACIONES_Y_REPROCESOS + "' no tiene un Documento Vinculado o no ha sido modificado respecto a la plantilla.");
        return false;
    }

    Session.Output("  " + CHAR_CHECK + " Controles, Validaciones y Reprocesos validados correctamente.");
    return true;
}

/**
 * Valida la sección de Impactos
 * @returns {boolean} true si el/los diagramas contienen al menos 1 elemento.
 */
function validateImpacts() {
    var isValid = true;

    // 1. Obtener el paquete de 2do nivel
    var targetPkg = getSubPackage(CurrentContext.servicePck, PRESENTACION_COMITE, IMPACTOS);

    if (!targetPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + IMPACTOS + "' en '" + PRESENTACION_COMITE + "'");
        return false;
    }

    // 2. Validar presencia de diagramas
    if (targetPkg.Diagrams.Count === 0) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No existe ningún diagrama dentro del paquete '" + IMPACTOS + "'");
        return false;
    }

    // 3. Iterar y validar la cantidad de elementos por diagrama
    for (var i = 0; i < targetPkg.Diagrams.Count; i++) {
        var diagram = targetPkg.Diagrams.GetAt(i);
        var elementCount = diagram.DiagramObjects.Count;

        if (elementCount < MIN_ELEMENTOS_IMPACTOS) {
            Session.Output("  " + CHAR_CROSS + " El diagrama '" + diagram.Name + "' no cumple el mínimo requerido. " +
                           "Elementos: " + elementCount + "/" + MIN_ELEMENTOS_IMPACTOS);
            isValid = false;
        }
    }

    // 4. Salida si todo está en orden
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " Impactos validados correctamente.");
    }

    return isValid;
}


