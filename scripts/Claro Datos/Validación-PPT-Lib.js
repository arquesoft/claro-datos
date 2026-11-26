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

    // Validaciones complementarias (Lista unificada de validaciones)
    allValid = validateServiceHierarchy() && allValid;
    allValid = validateServiceState() && allValid;
    allValid = validateServiceCodeData() && allValid;
    allValid = validateModelDocuments(GRUPO_MD_PRESENTACION_COMITE, CANT_MD_PRESENTACION_COMITE, "Model documents Presentación Comité") && allValid;
    allValid = validatePackageAlias(DIAGRAMA_DE_CONTEXTO, null, "Diagrama de Contexto") && allValid;
    allValid = validatePackageAlias(DIAGRAMA_FUNCIONAL_PROCESAMIENTO_DE_DATOS, null, "Diagrama Funcional") && allValid;
    allValid = validatePackageAlias(DIAGRAMA_SOLUCION, null, "Diagrama Solución") && allValid;
    allValid = validatePackageAlias(LINAJE_DE_DATOS, null, "Linaje de Datos") && allValid;
    allValid = validatePackageAlias(MODELO_DIMENSIONAL, null, "Modelo Dimensional") && allValid;
    allValid = validateLinkedDocumentPackage(PRESENTACION_COMITE, PROTOTIPO_SOLUCION, "Prototipo Solución") && allValid;
    allValid = validateLinkedDocumentPackage(PRESENTACION_COMITE, CONTROLES_VALIDACIONES_Y_REPROCESOS, "Controles, Validaciones y Reprocesos") && allValid;
    allValid = validateCoverPage() && allValid;
    allValid = validateCommitteeDeliverables() && allValid;
    allValid = validateVolumetricsDetails() && allValid;
    allValid = validatePresentationEnd() && allValid;

    if (!allValid) {
        Session.Output("La validación finalizó con errores. Revisa la consola para más detalles.");
    }
    return allValid;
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

    // 3.1 Formato del correo del Líder Técnico (FN-051)
    var mail = vGetTag(epicPck.Element, NOMBRE_TAG_LIDER_TECNICO_EMAIL);
    if (!vIsEmpty(mail) && !REGEX_CORREO.test(mail)) {
        Session.Output("  " + CHAR_CROSS + " Datos de la Épica: el '" + NOMBRE_TAG_LIDER_TECNICO_EMAIL + "' ('" + mail + "') no tiene formato de correo válido.");
        isValid = false;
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

    // 3.1 Los elementos de impacto son Códigos de Servicio; si no hay, debe existir la nota/leyenda (MD-188, MD-189)
    var impactElements = vGetDiagramElements(targetPkg);
    var serviceCodes = 0, notes = 0;
    for (var k = 0; k < impactElements.length; k++) {
        var ie = impactElements[k];
        if (ie.Type === "Note" || ie.Type === "Text") { notes++; continue; }
        if (vHasStereotype(ie, "Código de Servicio") || (ie.Type === "Package" && vHasStereotype(ie, "Código de Servicio"))) {
            serviceCodes++;
        } else {
            Session.Output("  " + CHAR_CROSS + " Impactos: el elemento " + vLabel(ie) + " no es un 'Código de Servicio'.");
            isValid = false;
        }
    }
    if (serviceCodes === 0 && notes === 0) {
        Session.Output("  " + CHAR_CROSS + " Impactos: no hay Códigos de Servicio impactados ni la nota que indique que no se impactan otros servicios.");
        isValid = false;
    }

    // 4. Salida si todo está en orden
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " Impactos validados correctamente.");
    }

    return isValid;
}




// ==============================================================================
// VALIDACIONES COMPLEMENTARIAS (Lista unificada de validaciones)
// ==============================================================================

/**
 * Portada (MD-196, MD-197): nombre del CS, Alias de la Fase, 'Nombre Fábrica' y 'Fecha de Presentación' de la Épica.
 */
function validateCoverPage() {
    var isValid = true;
    var epic = CurrentContext.epicPck;
    var phase = CurrentContext.phasePck;
    if (!epic) return vFail("Portada: no se encontró la Épica del servicio.");
    if (!phase || vIsEmpty(phase.Alias)) isValid = vFail("Portada: el Alias de la Fase (nombre del proceso) está vacío.");
    if (!isTagFilledAndDifferentFromTemplateValue(epic, CurrentContext.epicTemplatePck, "Nombre Fábrica", false)) {
        isValid = vFail("Portada: el tag 'Nombre Fábrica' de la Épica está vacío o es igual al de la plantilla (define el logo).");
    }
    if (!vIsTagFilled(epic.Element, "Fecha de Presentación")) {
        isValid = vFail("Portada: el tag 'Fecha de Presentación' de la Épica está vacío.");
    }
    if (isValid) vOk("Portada validada correctamente.");
    return isValid;
}

/**
 * Entregables de la presentación (MD-182..184).
 *  - El elemento del CS tiene 'Herramienta Código de Servicio'.
 *  - Cada entregable del diagrama tiene Nombre, Notas y 'Periodicidad'.
 */
function validateCommitteeDeliverables() {
    var isValid = true;
    var csEl = CurrentContext.servicePck.Element;
    if (!vIsTagFilled(csEl, "Herramienta Código de Servicio")) {
        isValid = vFail("Entregables: el Código de Servicio no tiene diligenciado el tag 'Herramienta Código de Servicio'.");
    }
    var pkg = getSubPackage(CurrentContext.servicePck, ENTREGABLES);
    if (!pkg) return vFail("Entregables: no se encontró el paquete '" + ENTREGABLES + "'.");
    var items = vGetDiagramElements(pkg, ["Tabla", "Vista", "Archivo"]);
    if (items.length === 0) isValid = vFail("Entregables: el diagrama no tiene Tablas, Vistas ni Archivos entregables.");
    isValid = vValidateNotes(items, "Entregables") && isValid;
    isValid = vValidateRequiredTags(items, ["Periodicidad"], "Entregables") && isValid;
    if (isValid) vOk("Entregables de la presentación validados (" + items.length + ").");
    return isValid;
}

/**
 * Volumetría (MD-210..219): tags de volumetría diligenciados y valores numéricos.
 */
function validateVolumetricsDetails() {
    var pkg = getSubPackage(CurrentContext.servicePck, PRESENTACION_COMITE, VOLUMETRIA);
    if (!pkg) return vFail("Volumetría: no se encontró el paquete '" + VOLUMETRIA + "'.");
    var isValid = true;
    var items = [];
    var all = vGetDiagramElements(pkg);
    for (var i = 0; i < all.length; i++) {
        if (all[i].Type !== "Note" && all[i].Type !== "Text") items.push(all[i]);
    }
    isValid = vValidateRequiredTags(items, TAGS_VOLUMETRIA, "Volumetría") && isValid;
    isValid = vValidateNewOrModifiedTag(items, "Volumetría") && isValid;
    for (var j = 0; j < items.length; j++) {
        for (var t = 0; t < TAGS_VOLUMETRIA_NUMERICOS.length; t++) {
            var v = vGetTag(items[j], TAGS_VOLUMETRIA_NUMERICOS[t]);
            if (!vIsEmpty(v) && !vIsNumeric(v)) {
                isValid = vFail("Volumetría: el valor '" + v + "' de '" + TAGS_VOLUMETRIA_NUMERICOS[t] + "' en " + vLabel(items[j]) + " no es numérico (use punto decimal y sin unidades).");
            }
        }
    }
    if (isValid) vOk("Volumetría: detalle de " + items.length + " objeto(s) validado.");
    return isValid;
}

/**
 * Fin (MD-185, MD-186): existe el paquete 'Presentación Comité'.
 */
function validatePresentationEnd() {
    if (!getSubPackage(CurrentContext.servicePck, PRESENTACION_COMITE)) {
        return vFail("Fin: no se encontró el paquete '" + PRESENTACION_COMITE + "'.");
    }
    return true;
}
