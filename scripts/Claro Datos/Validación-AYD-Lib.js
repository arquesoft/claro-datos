!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Validación-Lib
!INC Claro Datos.Validación-Estándares-Lib
!INC Claro Datos.Validación-Diagramas-Lib
!INC Claro Datos.Validación-Objetos-Lib
!INC Claro Datos.Validación-Comunes-Lib
!INC Claro Datos.Validación-LinkedDocument-Lib

// ==============================================================================
// FUNCIÓN PRINCIPAL / ORQUESTADOR DE ARQUITECTURA Y DISEÑO (AYD)
// ==============================================================================
/**
 * Función principal para orquestar la validación completa de Arquitectura y Diseño
 * @param {object} servicePackage - El paquete raíz a validar
 */
function runFullValidationAYD(servicePackage) {
    initializeCurrentContext(servicePackage);
    var allValid = true;

    allValid = validateGeneralInformation() && allValid;
    allValid = validateVersionHistory() && allValid;
    allValid = validateIntroduction() && allValid;
    allValid = validateDataProcessingFunctionalDiagram() && allValid;
    allValid = validateBusinessRules() && allValid;
    allValid = validateLoadStrategy() && allValid;
    allValid = validateExtractions() && allValid;
    allValid = validateDataLineage() && allValid;
    allValid = validateArchitecture() && allValid;
    allValid = validateTechnologyMatrix() && allValid;
    allValid = validateExecutables() && allValid;
    allValid = validateDependencies() && allValid;
    allValid = validateDimensionalModel() && allValid;
    allValid = validateSources() && allValid;
    allValid = validateObjects() && allValid;
    allValid = validateDataQualityRules() && allValid;
    allValid = validateNewDataQualityRules() && allValid;
    allValid = validateInformationSourceRules() && allValid;
    allValid = validateNewInformationSourceRules() && allValid;
    allValid = validateProductionEnvironment() && allValid;

    if (!allValid) {
        Session.Output("La validación de Arquitectura y Diseño finalizó con errores. Revisa la consola para más detalles.");
    }
}

// ==============================================================================
// MÉTODOS DE VALIDACIÓN POR MODEL DOCUMENT
// ==============================================================================

/**
 * Valida la Información General
 * @returns {boolean} true si la fase, la épica y el código de servicio fueron diligenciados correctamente.
 */
function validateGeneralInformation() {
    var isValid = true;

    var phasePck = CurrentContext.phasePck;
    var phaseTemplate = CurrentContext.phaseTemplatePck;
    var epicPck = CurrentContext.epicPck;
    var epicTemplate = CurrentContext.epicTemplatePck;
    var servicePck = CurrentContext.servicePck;
    var serviceTemplate = CurrentContext.serviceTemplatePck;

    // 1. Validar presencia del paquete de servicio y su plantilla
    if (!servicePck || !serviceTemplate) {
        Session.Output("  " + CHAR_CROSS + " Información General: No se encontró la referencia del paquete de servicio o de su plantilla.");
        return false;
    }

    // 2. Validar Alias de la Fase (Proceso)
    if (!phasePck || !phaseTemplate) {
        Session.Output("  " + CHAR_CROSS + " Información General: No se encontró el paquete de la Fase o su plantilla.");
        isValid = false;
    } else {
        var phaseAlias = phasePck.Alias ? phasePck.Alias.trim() : "";
        var templateAlias = phaseTemplate.Alias ? phaseTemplate.Alias.trim() : "";

        if (phaseAlias === "" || phaseAlias === templateAlias) {
            Session.Output("  " + CHAR_CROSS + " Información General: El Alias de la Fase está vacío o no ha sido modificado respecto a la plantilla.");
            isValid = false;
        }
    }

    // 3. Validar Tagged Value 'Objetivo general' (Notes) en la Épica
    if (!epicPck || !epicTemplate) {
        Session.Output("  " + CHAR_CROSS + " Información General: No se encontró el paquete de la Épica o su plantilla.");
        isValid = false;
    } else {
        var isObjGeneralValid = isTagFilledAndDifferentFromTemplateValue(epicPck, epicTemplate, "Objetivo general", true);
        if (!isObjGeneralValid) {
            Session.Output("  " + CHAR_CROSS + " Información General: El campo 'Objetivo general' en la Épica no ha sido diligenciado o es igual al de la plantilla.");
            isValid = false;
        }
    }

    // 4. Validar Nombre del Código de Servicio
    var serviceName = servicePck.Name ? servicePck.Name.trim() : "";
    var templateServiceName = serviceTemplate.Name ? serviceTemplate.Name.trim() : "";

    if (serviceName === "" || serviceName === templateServiceName) {
        Session.Output("  " + CHAR_CROSS + " Información General: El nombre del paquete Código de Servicio no ha sido modificado respecto a la plantilla.");
        isValid = false;
    }

    // 5. Salida si todas las reglas fueron exitosas
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " Información General validada correctamente.");
    }

    return isValid;
}
/**
 * Valida el Historial de Versiones en Arquitectura y Diseño evaluando su Documento Vinculado frente a la plantilla.
 * @returns {boolean}
 */
function validateVersionHistory() {
    var targetPkg = getSubPackage(CurrentContext.servicePck, ARQUITECTURA_Y_DISENO, HISTORIAL_DE_VERSIONES);

    if (!targetPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + HISTORIAL_DE_VERSIONES + "' en '" + ARQUITECTURA_Y_DISENO + "'");
        return false;
    }

    var templatePkg = getSubPackage(CurrentContext.serviceTemplatePck, ARQUITECTURA_Y_DISENO, HISTORIAL_DE_VERSIONES);

    if (!isLinkedDocumentModified(targetPkg, templatePkg)) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: El paquete '" + HISTORIAL_DE_VERSIONES + "' en '" + ARQUITECTURA_Y_DISENO + "' no tiene un Documento Vinculado o no ha sido modificado respecto a la plantilla.");
        return false;
    }

    Session.Output("  " + CHAR_CHECK + " Historial de Versiones validado correctamente.");
    return true;
}

/**
 * Valida la Introducción evaluando que el Documento Vinculado del paquete Código de Servicio sea distinto al de la plantilla.
 * @returns {boolean}
 */
function validateIntroduction() {
    var targetPkg = CurrentContext.servicePck;
    var templatePkg = CurrentContext.serviceTemplatePck;

    if (!targetPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró la referencia del paquete Código de Servicio.");
        return false;
    }

    if (!isLinkedDocumentModified(targetPkg, templatePkg)) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: El paquete Código de Servicio no tiene un Documento Vinculado o no ha sido modificado respecto a la plantilla.");
        return false;
    }

    Session.Output("  " + CHAR_CHECK + " Introducción validada correctamente.");
    return true;
}

/**
 * Valida la sección de Arquitectura dentro de Arquitectura y Diseño
 * @returns {boolean} true si los diagramas contienen al menos 6 elementos y 5 conectores.
 */
function validateArchitecture() {
    var isValid = true;

    // 1. Obtener el paquete de 2do nivel
    var targetPkg = getSubPackage(CurrentContext.servicePck, ARQUITECTURA_Y_DISENO, ARQUITECTURA);

    if (!targetPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + ARQUITECTURA + "' en '" + ARQUITECTURA_Y_DISENO + "'");
        return false;
    }

    // 2. Validar presencia de diagramas
    if (targetPkg.Diagrams.Count === 0) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No existe ningún diagrama dentro del paquete '" + ARQUITECTURA + "'");
        return false;
    }

    // 3. Iterar y validar la cantidad de elementos y conectores por diagrama
    for (var i = 0; i < targetPkg.Diagrams.Count; i++) {
        var diagram = targetPkg.Diagrams.GetAt(i);
        var elementCount = diagram.DiagramObjects.Count;
        var connectorCount = diagram.DiagramLinks.Count;

        if (elementCount < MIN_ELEMENTOS_ARQUITECTURA || connectorCount < MIN_CONECTORES_ARQUITECTURA) {
            Session.Output("  " + CHAR_CROSS + " El diagrama '" + diagram.Name + "' no cumple los mínimos. " +
                           "Elementos: " + elementCount + "/" + MIN_ELEMENTOS_ARQUITECTURA + ", " +
                           "Conectores: " + connectorCount + "/" + MIN_CONECTORES_ARQUITECTURA);
            isValid = false;
        }
    }

    // 4. Salida si todo está en orden
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " Arquitectura validada correctamente.");
    }

    return isValid;
}

/**
 * Valida la Matriz de Tecnologías evaluando su Documento Vinculado frente a la plantilla.
 * @returns {boolean}
 */
function validateTechnologyMatrix() {
    var targetPkg = getSubPackage(CurrentContext.servicePck, ARQUITECTURA_Y_DISENO, TECNOLOGIAS);

    if (!targetPkg) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: No se encontró el paquete '" + TECNOLOGIAS + "' en '" + ARQUITECTURA_Y_DISENO + "'");
        return false;
    }

    var templatePkg = getSubPackage(CurrentContext.serviceTemplatePck, ARQUITECTURA_Y_DISENO, TECNOLOGIAS);

    if (!isLinkedDocumentModified(targetPkg, templatePkg)) {
        Session.Output("  " + CHAR_CROSS + " Validación fallida: El paquete '" + TECNOLOGIAS + "' en '" + ARQUITECTURA_Y_DISENO + "' no tiene un Documento Vinculado o no ha sido modificado respecto a la plantilla.");
        return false;
    }

    Session.Output("  " + CHAR_CHECK + " Matriz de Tecnologías validada correctamente.");
    return true;
}


/**
 * Valida los Objetos
 * @returns {boolean}
 */
function validateObjects() {
    var isValid = true;
    // TODO: Implementar lógica de validación
    return isValid;
}

/**
 * Valida las Reglas de Calidad de Datos
 * @returns {boolean}
 */
function validateDataQualityRules() {
    var isValid = true;
    // TODO: Implementar lógica de validación
    return isValid;
}

/**
 * Valida las Reglas de Calidad de Datos Nuevas
 * @returns {boolean}
 */
function validateNewDataQualityRules() {
    var isValid = true;
    // TODO: Implementar lógica de validación
    return isValid;
}

/**
 * Valida las Reglas para Fuentes de Información
 * @returns {boolean}
 */
function validateInformationSourceRules() {
    var isValid = true;
    // TODO: Implementar lógica de validación
    return isValid;
}

/**
 * Valida las Reglas para Fuentes de Información Nuevas
 * @returns {boolean}
 */
function validateNewInformationSourceRules() {
    var isValid = true;
    // TODO: Implementar lógica de validación
    return isValid;
}

/**
 * Valida el Ambiente de Producción
 * @returns {boolean}
 */
function validateProductionEnvironment() {
    var isValid = true;
    // TODO: Implementar lógica de validación
    return isValid;
}