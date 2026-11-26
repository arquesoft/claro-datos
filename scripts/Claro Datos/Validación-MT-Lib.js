!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Validación-Lib
!INC Claro Datos.Validación-Estándares-Lib
!INC Claro Datos.Validación-Diagramas-Lib
!INC Claro Datos.Validación-Objetos-Lib
!INC Claro Datos.Validación-Comunes-Lib
!INC Claro Datos.Validación-LinkedDocument-Lib
!INC Claro Datos.Validación-AYD-Lib

/**
 * Validación-MT-Lib
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Validaciones del Manual Técnico y de Usuario (model documents del grupo MT).
 */

// ==============================================================================
// FUNCIÓN PRINCIPAL / ORQUESTADOR DEL MANUAL TÉCNICO (MT)
// ==============================================================================
/**
 * @param {EA.Package} servicePackage - Paquete Código de Servicio a validar.
 * @returns {boolean} true si todas las validaciones son exitosas.
 */
function runFullValidationMT(servicePackage) {
    initializeCurrentContext(servicePackage);
    var allValid = true;

    // Información general y estructura
    allValid = validateGeneralInformation() && allValid;
    allValid = validateServiceHierarchy() && allValid;
    allValid = validateServiceState() && allValid;
    allValid = validateModelDocuments(GRUPO_MD_MANUAL_TECNICO, CANT_MD_MANUAL_TECNICO, "Model documents Manual Técnico") && allValid;
    allValid = validateEpicUserData() && allValid;

    // Documentos vinculados del Manual Técnico
    var linkedDocs = [
        [HISTORIAL_DE_VERSIONES, "Historial de Versiones (MT)"],
        [DESCRIPCION_TECNICA, "Descripción Técnica del proceso"],
        [MANEJO_DE_REPROCESOS, "Manejo de Reprocesos"],
        [MANEJO_DE_HISTORIA, "Manejo de historia"],
        [UBICACION_DEL_DESARROLLO, "Ubicación del desarrollo"],
        [VARIABLES, "Variables"],
        [CONEXIONES, "Conexiones"],
        [GLOSARIO, "Glosario"],
        [HORA_ESPERADA, "Hora esperada"],
        [INFORMACION_ADICIONAL, "Información adicional"],
        [ERRORES_CONOCIDOS, "Errores conocidos"]
    ];
    for (var i = 0; i < linkedDocs.length; i++) {
        allValid = validateLinkedDocumentPackage(MANUAL_TECNICO_Y_DE_USUARIO, linkedDocs[i][0], linkedDocs[i][1]) && allValid;
    }
    allValid = validateLinkedDocumentPackage(ESTRATEGIA_DE_CARGA, null, "Estrategia de carga (MT)") && allValid;

    // Secciones con diagramas / objetos
    allValid = validateDataProcessingFunctionalDiagram() && allValid;
    allValid = validateDiagramNotes(DIAGRAMA_FUNCIONAL_PROCESAMIENTO_DE_DATOS, null, "Descripción del proceso de negocio") && allValid;
    allValid = validateExecutables() && allValid;
    allValid = validateExecutablesDetails() && allValid;
    allValid = validateExtractions() && allValid;
    allValid = validateExtractionsDetails() && allValid;
    allValid = validateDependencies() && allValid;
    allValid = validateDependenciesDetails() && allValid;
    allValid = validateBusinessRules() && allValid;
    allValid = validateBusinessRulesDetails() && allValid;
    allValid = validateDeliverables() && allValid;
    allValid = validateTechnicalManualDeliverables() && allValid;

    if (!allValid) {
        Session.Output("La validación del Manual Técnico finalizó con errores. Revisa la consola para más detalles.");
    }
    return allValid;
}

/**
 * Entregables del Manual Técnico (MD-115..117).
 *  - Cada entregable tiene 'Es nuevo o modificado' true/false (el reporte MT lista los que están en 'false').
 *  - Archivos: 'Tipo archivo', 'Servidor destino' y 'Ruta servidor'.
 *  - Tablas/Vistas: cuelgan de Esquema/BD con un Motor base de datos que tenga el tag 'IP'.
 */
function validateTechnicalManualDeliverables() {
    var pkg = getSubPackage(CurrentContext.servicePck, ENTREGABLES);
    if (!pkg) return vFail("Entregables (MT): no se encontró el paquete '" + ENTREGABLES + "'.");
    var isValid = true;
    var items = vGetDiagramElements(pkg, ["Tabla", "Vista", "Archivo"]);
    isValid = vValidateNewOrModifiedTag(items, "Entregables (MT)") && isValid;

    var listed = 0;
    for (var i = 0; i < items.length; i++) {
        var el = items[i];
        if (vIsNewOrModified(el) === false) listed++;
        if (vHasStereotype(el, "Archivo")) {
            isValid = vValidateRequiredTags([el], TAGS_ARCHIVO_ENTREGABLE, "Entregables (MT)") && isValid;
        } else {
            var ctx = vGetDbContext(el);
            if (!ctx.motor) {
                isValid = vFail("Entregables (MT): " + vLabel(el) + " no cuelga de un 'Motor base de datos' (el servidor sale vacío).");
            } else if (!vIsTagFilled(ctx.motor, "IP")) {
                isValid = vFail("Entregables (MT): el Motor base de datos '" + ctx.motor.Name + "' de " + vLabel(el) + " no tiene el tag 'IP'.");
            }
        }
    }
    if (items.length > 0 && listed === 0) {
        vWarn("Entregables (MT): ningún entregable tiene 'Es nuevo o modificado' = false; el reporte del Manual Técnico solo lista esos, por lo que la tabla saldrá vacía.");
    }
    if (isValid) vOk("Entregables del Manual Técnico validados (" + items.length + ").");
    return isValid;
}
