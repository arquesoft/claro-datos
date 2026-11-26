/**
 * Validación-LinkedDocument-Lib
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Validaciones de paquetes cuyo contenido en el documento se imprime desde un
 * Documento Vinculado (Pkg > PkgElement > linked document).
 * Requiere: Arquesoft-constantes, Validación-Lib.
 */

/**
 * Obtiene el elemento "portador" del documento vinculado de un paquete:
 * el primer elemento del paquete con documento vinculado; si no hay, el primer elemento; si no, null.
 */
function getLinkedDocumentCarrier(pkg) {
    if (!pkg) return null;
    var first = null;
    for (var i = 0; i < pkg.Elements.Count; i++) {
        var el = pkg.Elements.GetAt(i);
        if (!first) first = el;
        if (!vIsEmpty(normalizeLinkedDocumentText(el.GetLinkedDocument()))) return el;
    }
    return first;
}

/**
 * Valida un paquete "de documento vinculado":
 *  1. El paquete existe.
 *  2. Contiene un elemento sobre el que se imprime el reporte (si la plantilla lo tiene).
 *  3. El documento vinculado (del elemento portador o del propio paquete) tiene contenido y es distinto al de la plantilla.
 *
 * @param {string} level1 - Prefijo del paquete de 1er nivel bajo el Código de Servicio.
 * @param {string} [level2] - Prefijo del paquete de 2do nivel (opcional).
 * @param {string} label - Nombre de la sección para los mensajes.
 * @returns {boolean}
 */
function validateLinkedDocumentPackage(level1, level2, label) {
    var targetPkg = getSubPackage(CurrentContext.servicePck, level1, level2);
    var where = level2 ? "'" + level2 + "' en '" + level1 + "'" : "'" + level1 + "'";

    if (!targetPkg) {
        return vFail(label + ": no se encontró el paquete " + where + ".");
    }

    var templatePkg = getSubPackage(CurrentContext.serviceTemplatePck, level1, level2);
    var isValid = true;

    // 2. Elemento portador
    var carrier = getLinkedDocumentCarrier(targetPkg);
    var templateCarrier = getLinkedDocumentCarrier(templatePkg);
    var templateHasElements = templatePkg && templatePkg.Elements.Count > 0;

    if (templateHasElements && !carrier) {
        isValid = vFail(label + ": el paquete " + where + " no contiene el elemento sobre el que se imprime el reporte (el documento saldría vacío).");
    }

    // 3. Contenido del documento vinculado
    var modified = false;
    if (carrier) {
        modified = isElementLinkedDocumentModified(carrier, templateCarrier);
    }
    if (!modified) {
        modified = isLinkedDocumentModified(targetPkg, templatePkg);
    }
    if (!modified) {
        isValid = vFail(label + ": el Documento Vinculado de " + where + " está vacío o no ha sido modificado respecto a la plantilla.");
    }

    if (isValid) vOk(label + ": documento vinculado validado correctamente.");
    return isValid;
}
