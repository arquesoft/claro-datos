/**
 * Validación-Diagramas-Lib
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Validaciones sobre diagramas y model documents del Código de Servicio.
 * Requiere: Arquesoft-constantes, Validación-Lib.
 */

/**
 * Valida que cada diagrama del paquete tenga Notas (la plantilla RTF imprime Diagram.Notes bajo la imagen).
 */
function validateDiagramNotes(level1, level2, label) {
    var pkg = getSubPackage(CurrentContext.servicePck, level1, level2);
    if (!pkg) return vFail(label + ": no se encontró el paquete '" + (level2 || level1) + "'.");
    if (pkg.Diagrams.Count === 0) return vFail(label + ": el paquete '" + pkg.Name + "' no tiene diagramas (el reporte inserta la imagen de cada diagrama).");

    var isValid = true;
    for (var i = 0; i < pkg.Diagrams.Count; i++) {
        var diagram = pkg.Diagrams.GetAt(i);
        if (vIsEmpty(diagram.Notes)) {
            isValid = vFail(label + ": el diagrama '" + diagram.Name + "' no tiene Notas (descripción); en el documento quedaría un hueco.");
        }
    }
    if (isValid) vOk(label + ": notas de los diagramas validadas.");
    return isValid;
}

/**
 * Valida que el paquete tenga Alias (la plantilla 'Presentación Comité – Diagrama' lo imprime como título).
 */
function validatePackageAlias(level1, level2, label) {
    var pkg = getSubPackage(CurrentContext.servicePck, level1, level2);
    if (!pkg) return vFail(label + ": no se encontró el paquete '" + (level2 || level1) + "'.");
    if (vIsEmpty(pkg.Alias)) {
        return vFail(label + ": el paquete '" + pkg.Name + "' no tiene Alias; es el título de la diapositiva.");
    }
    return vOk(label + ": Alias del paquete diligenciado.");
}

/**
 * Valida que cada diagrama del paquete tenga un nombre significativo (distinto al de la plantilla sin sufijo).
 */
function validateDiagramNames(level1, level2, label) {
    var pkg = getSubPackage(CurrentContext.servicePck, level1, level2);
    if (!pkg) return vFail(label + ": no se encontró el paquete '" + (level2 || level1) + "'.");
    var isValid = true;
    for (var i = 0; i < pkg.Diagrams.Count; i++) {
        var diagram = pkg.Diagrams.GetAt(i);
        if (vIsEmpty(diagram.Name)) {
            isValid = vFail(label + ": hay un diagrama sin nombre en '" + pkg.Name + "'.");
        }
    }
    if (isValid) vOk(label + ": nombres de diagramas validados.");
    return isValid;
}

/**
 * Busca el paquete de grupo de model documents (Arquitectura y Diseño / Manual Técnico / Presentación Comité)
 * dentro de 'Generación de Documentos (F8)'. Los paquetes master document pueden estar renombrados, por eso se busca por contenido.
 */
function getModelDocumentGroup(servicePck, groupName) {
    var genPkg = getSubPackage(servicePck, GENERACION_DE_DOCUMENTOS);
    if (!genPkg) return null;
    for (var i = 0; i < genPkg.Packages.Count; i++) {
        var p = genPkg.Packages.GetAt(i);
        if (p.Name.indexOf(groupName) > -1) return p;
    }
    return null;
}

function getModelDocuments(groupPkg) {
    var result = [];
    if (!groupPkg) return result;
    for (var i = 0; i < groupPkg.Elements.Count; i++) {
        var el = groupPkg.Elements.GetAt(i);
        if (vTrim(el.Stereotype).toLowerCase() === "model document") result.push(el);
    }
    return result;
}

function findExpectedPackageForModelDocument(mdName) {
    for (var key in MAPA_MD_PAQUETES) {
        if (vEquals(key, mdName)) return MAPA_MD_PAQUETES[key];
    }
    return null;
}

/**
 * Valida los model documents de un grupo:
 *  - El grupo existe y tiene la misma cantidad de model documents que la plantilla (ES-001).
 *  - Cada atributo de tipo Package apunta a un paquete del propio Código de Servicio (o su Fase/Épica),
 *    nunca a la plantilla ni a otro código de servicio (MD-xxx "apunta a él").
 *  - Si el model document tiene un paquete esperado, el paquete referenciado corresponde a él.
 */
function validateModelDocuments(groupName, expectedCount, label) {
    var servicePck = CurrentContext.servicePck;
    var groupPkg = getModelDocumentGroup(servicePck, groupName);
    if (!groupPkg) {
        return vFail(label + ": no se encontró el grupo de model documents '" + groupName + "' en '" + GENERACION_DE_DOCUMENTOS + "'.");
    }

    var isValid = true;
    var mds = getModelDocuments(groupPkg);
    var templateGroup = getModelDocumentGroup(CurrentContext.serviceTemplatePck, groupName);
    var templateCount = templateGroup ? getModelDocuments(templateGroup).length : expectedCount;
    if (mds.length !== templateCount) {
        isValid = vFail(label + ": el grupo '" + groupPkg.Name + "' tiene " + mds.length + " model documents; la plantilla tiene " + templateCount + ".");
    }

    for (var i = 0; i < mds.length; i++) {
        var md = mds[i];
        var packageRefs = 0;
        for (var a = 0; a < md.Attributes.Count; a++) {
            var attr = md.Attributes.GetAt(a);
            if (attr.ClassifierID <= 0) continue;
            var refElem = Repository.GetElementByID(attr.ClassifierID);
            if (!refElem || refElem.Type !== "Package") continue;
            packageRefs++;

            var refPkg = Repository.GetPackageByGuid(refElem.ElementGUID);
            if (!refPkg) {
                isValid = vFail(label + ": el model document '" + md.Name + "' apunta a un paquete inexistente.");
                continue;
            }
            var isOwn = vIsPackageUnder(refPkg, servicePck) ||
                        (CurrentContext.phasePck && refPkg.PackageID === CurrentContext.phasePck.PackageID) ||
                        (CurrentContext.epicPck && refPkg.PackageID === CurrentContext.epicPck.PackageID);
            if (!isOwn) {
                var where = vIsPackageUnder(refPkg, CurrentContext.serviceTemplatePck) ? "la PLANTILLA" : "un paquete fuera del Código de Servicio";
                isValid = vFail(label + ": el model document '" + md.Name + "' apunta a '" + refPkg.Name + "' de " + where + ".");
                continue;
            }

            var expected = findExpectedPackageForModelDocument(md.Name);
            if (expected !== null) {
                if (expected === "") {
                    if (refPkg.PackageID !== servicePck.PackageID &&
                        !vHasAnyStereotype(refPkg.Element, ["Fase", "Épica", "Código de Servicio"])) {
                        isValid = vFail(label + ": el model document '" + md.Name + "' debería apuntar al Código de Servicio y apunta a '" + refPkg.Name + "'.");
                    }
                } else if (refPkg.Name.indexOf(expected) !== 0 && refPkg.PackageID !== servicePck.PackageID &&
                           !vHasAnyStereotype(refPkg.Element, ["Fase", "Épica", "Código de Servicio"])) {
                    isValid = vFail(label + ": el model document '" + md.Name + "' debería apuntar al paquete '" + expected + "' y apunta a '" + refPkg.Name + "'.");
                }
            }
        }
        if (packageRefs === 0) {
            isValid = vFail(label + ": el model document '" + md.Name + "' no tiene ningún paquete asociado.");
        }
    }

    if (isValid) vOk(label + ": model documents (" + mds.length + ") apuntan a los paquetes del Código de Servicio.");
    return isValid;
}
