

/**
 * Obtiene el paquete Fase a partir de un paquete Código de Servicio.
 */
function getPhaseFromServiceCode(servicePackage) {
    if (!servicePackage || servicePackage.ParentID === 0) {
        return null;
    }

    var parentPackage = Repository.GetPackageByID(servicePackage.ParentID);

    // Verificamos que exista el paquete y su elemento subyacente
    if (parentPackage && parentPackage.Element) {
        var st = parentPackage.Element.Stereotype || "";
        var stEx = parentPackage.Element.StereotypeEx || "";
        
        if (st.indexOf("Fase") !== -1 || stEx.indexOf("Fase") !== -1) {
            return parentPackage;
        }
    }
    
    return null;
}

/**
 * Obtiene el paquete Épica a partir de un paquete Fase.
 */
function getEpicFromPhase(phasePackage) {
    if (!phasePackage || phasePackage.ParentID === 0) {
        return null;
    }

    var parentPackage = Repository.GetPackageByID(phasePackage.ParentID);

    // Verificamos que exista el paquete y su elemento subyacente
    if (parentPackage && parentPackage.Element) {
        var st = parentPackage.Element.Stereotype || "";
        var stEx = parentPackage.Element.StereotypeEx || "";
        
        if (st.indexOf("Épica") !== -1 || stEx.indexOf("Épica") !== -1) {
            return parentPackage;
        }
    }
    
    return null;
}
/**
 * Verifica que un Tagged Value específico esté diligenciado en el paquete actual
 * y que su valor (o sus notas) haya sido cambiado respecto a la plantilla original.
 * 
 * @param {object} currentPackage - El paquete actual que se está evaluando.
 * @param {object} templatePackage - El paquete original de la plantilla.
 * @param {string} tagName - El nombre del Tagged Value a buscar.
 * @param {boolean} storedInNotes - Si es true, evalúa 'Notes', de lo contrario evalúa 'Value'.
 * @returns {boolean} true si tiene un valor real y distinto al de la plantilla, false si está vacío o igual.
 */
function isTagFilledAndDifferentFromTemplateValue(currentPackage, templatePackage, tagName, storedInNotes) {
    function getTagContent(pkg, name, useNotes) {
        if (!pkg || !pkg.Element) return "";
        
        var tags = pkg.Element.TaggedValues;
        for (var i = 0; i < tags.Count; i++) {
            var tag = tags.GetAt(i);
            if (tag.Name === name) {
                var content = useNotes ? tag.Notes : tag.Value;
                return content ? content : "";
            }
        }
        return ""; // Retorna string vacío si no encuentra el tag
    }

    function safeTrim(str) {
        if (!str) return "";
        return str.toString().replace(/^\s+|\s+$/g, '');
    }

    var currentValue = safeTrim(getTagContent(currentPackage, tagName, storedInNotes));
    var templateValue = safeTrim(getTagContent(templatePackage, tagName, storedInNotes));
	//Session.Output("'"+currentValue +"'=='"+templateValue+"'");

    if (currentValue === "") {
        return false;
    }

    if (currentValue === templateValue) {
        return false;
    }
    return true;
}

/**
 * Busca un paquete hijo en EA a 1 o 2 niveles de profundidad.
 * 
 * @param {EA.Package} parentPackage - Paquete padre (Ej: Código de servicio).
 * @param {string} firstName - Nombre/prefijo a buscar en los hijos de 1er nivel.
 * @param {string} [secondName] - (Opcional) Nombre/prefijo a buscar en los hijos del 2do nivel.
 * @returns {EA.Package|null} Referencia al paquete encontrado o null si no se encuentra.
 */
function getSubPackage(parentPackage, firstName, secondName) {
    if (!parentPackage || !firstName) return null;

    var level1Package = null;

    // Buscar en los hijos directos del paquete padre
    for (var i = 0; i < parentPackage.Packages.Count; i++) {
        var currentPkg = parentPackage.Packages.GetAt(i);
        
        // Verifica si el nombre inicia con el primer parámetro
        if (currentPkg.Name.indexOf(firstName) === 0) {
            level1Package = currentPkg;
            break;
        }
    }

    // Si no encuentra el primer nivel o no se requiere segundo nivel
    if (!level1Package || !secondName) {
        return level1Package;
    }

    // Buscar en los hijos del paquete encontrado en el nivel 1
    for (var j = 0; j < level1Package.Packages.Count; j++) {
        var subPkg = level1Package.Packages.GetAt(j);
        
        // Verifica si el nombre coincide / inicia con el tercer parámetro
        if (subPkg.Name.indexOf(secondName) === 0) {
            return subPkg;
        }
    }

    return null;
}

/**
 * Compara el Documento Vinculado (Linked Document) de un paquete contra el de su plantilla.
 * 
 * @param {EA.Package} targetPkg - Paquete a evaluar.
 * @param {EA.Package} templatePkg - Paquete de la plantilla base.
 * @returns {boolean} true si el documento existe y su tamaño difiere del de la plantilla; false en caso contrario.
 */
function isLinkedDocumentModified(targetPkg, templatePkg) {
    if (!targetPkg || !targetPkg.Element) return false;

    var targetDoc = targetPkg.Element.GetLinkedDocument();
    if (!targetDoc || targetDoc.length === 0) return false;

    var templateDoc = (templatePkg && templatePkg.Element) ? templatePkg.Element.GetLinkedDocument() : "";

    return targetDoc.length !== templateDoc.length;
}