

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
 * Se compara el CONTENIDO normalizado (texto sin formato RTF ni espacios) y no solo la longitud,
 * de modo que un cambio que conserve la longitud sí se detecta y un documento en blanco no cuenta como modificado.
 *
 * @param {EA.Package} targetPkg - Paquete a evaluar.
 * @param {EA.Package} templatePkg - Paquete de la plantilla base.
 * @returns {boolean} true si el documento tiene texto y difiere del de la plantilla; false en caso contrario.
 */
function isLinkedDocumentModified(targetPkg, templatePkg) {
    if (!targetPkg || !targetPkg.Element) return false;
    var templateElement = (templatePkg && templatePkg.Element) ? templatePkg.Element : null;
    return isElementLinkedDocumentModified(targetPkg.Element, templateElement);
}

/**
 * Igual que isLinkedDocumentModified pero sobre elementos.
 */
function isElementLinkedDocumentModified(targetElement, templateElement) {
    if (!targetElement) return false;
    var targetText = normalizeLinkedDocumentText(targetElement.GetLinkedDocument());
    if (targetText === "") return false;
    var templateText = templateElement ? normalizeLinkedDocumentText(templateElement.GetLinkedDocument()) : "";
    return targetText !== templateText;
}

/**
 * Extrae el texto plano de un documento vinculado (RTF) y lo normaliza para compararlo.
 */
function normalizeLinkedDocumentText(rtf) {
    if (!rtf) return "";
    var text = "";
    try {
        text = Repository.GetFormatFromField("TXT", rtf);
    } catch (e) {
        text = "";
    }
    if (!text) {
        // Fallback: retira grupos de control RTF de forma aproximada
        text = rtf.toString().replace(/\\[a-z]+-?\d* ?/gi, " ").replace(/[{}]/g, " ");
    }
    return text.toString().replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "").toLowerCase();
}

// ==============================================================================
// UTILIDADES GENERALES DE VALIDACIÓN (compatibles con JScript ES3)
// ==============================================================================

function vTrim(str) {
    if (str === null || str === undefined) return "";
    return str.toString().replace(/^\s+|\s+$/g, "");
}

function vIsEmpty(str) {
    var t = vTrim(str);
    return t === "" || t.toLowerCase() === "<memo>";
}

function vEquals(a, b) {
    return vTrim(a).toLowerCase() === vTrim(b).toLowerCase();
}

function vArrayContains(arr, value) {
    for (var i = 0; i < arr.length; i++) {
        if (arr[i] === value) return true;
    }
    return false;
}

/**
 * Normaliza estereotipos equivalentes: 'Vista' del MDG generaliza EAUML::view, por eso en la
 * base de datos puede quedar 'Vista' o 'view'. Se compara sin distinguir mayúsculas.
 */
function vNormalizeStereotype(st) {
    var s = vTrim(st).toLowerCase();
    if (s === "view") return "vista";
    return s;
}

function vHasStereotype(element, stereotype) {
    if (!element) return false;
    var expected = vNormalizeStereotype(stereotype);
    if (vNormalizeStereotype(element.Stereotype) === expected) return true;
    var stEx = element.StereotypeEx ? element.StereotypeEx.split(",") : [];
    for (var i = 0; i < stEx.length; i++) {
        var part = stEx[i];
        if (part.indexOf("::") > -1) part = part.substring(part.lastIndexOf("::") + 2);
        if (vNormalizeStereotype(part) === expected) return true;
    }
    return false;
}

function vHasAnyStereotype(element, stereotypes) {
    for (var i = 0; i < stereotypes.length; i++) {
        if (vHasStereotype(element, stereotypes[i])) return true;
    }
    return false;
}

/**
 * Obtiene un tagged value de un elemento o conector. Si el tag es de tipo memo devuelve las Notas.
 * Retorna null si el tag no existe y "" si existe vacío.
 */
function vGetTag(item, tagName) {
    if (!item || !item.TaggedValues) return null;
    for (var i = 0; i < item.TaggedValues.Count; i++) {
        var tag = item.TaggedValues.GetAt(i);
        if (tag.Name === tagName) {
            var value = tag.Value;
            if (vIsEmpty(value) && tag.Notes) value = tag.Notes;
            return vIsEmpty(value) ? "" : vTrim(value);
        }
    }
    return null;
}

function vIsTagFilled(item, tagName) {
    var v = vGetTag(item, tagName);
    return v !== null && v !== "";
}

function vIsBooleanText(value) {
    var v = vTrim(value).toLowerCase();
    return v === "true" || v === "false";
}

function vIsNumeric(value) {
    var v = vTrim(value);
    return v !== "" && /^-?\d+(\.\d+)?$/.test(v);
}

function vLabel(element) {
    if (!element) return "(nulo)";
    return "'" + element.Name + "' (" + (element.Stereotype || element.Type) + ")";
}

function vFail(message) {
    Session.Output("  " + CHAR_CROSS + " " + message);
    return false;
}

function vWarn(message) {
    Session.Output("  " + CHAR_WARNING + " " + message);
}

function vOk(message) {
    Session.Output("  " + CHAR_CHECK + " " + message);
    return true;
}

/**
 * Devuelve los elementos (sin repetir) pintados en todos los diagramas de un paquete.
 * @param {EA.Package} pkg
 * @param {Array} [stereotypes] - si se indica, solo devuelve los que tengan alguno de esos estereotipos.
 */
function vGetDiagramElements(pkg, stereotypes) {
    var result = [];
    var seen = {};
    if (!pkg) return result;
    for (var i = 0; i < pkg.Diagrams.Count; i++) {
        var diagram = pkg.Diagrams.GetAt(i);
        for (var j = 0; j < diagram.DiagramObjects.Count; j++) {
            var id = diagram.DiagramObjects.GetAt(j).ElementID;
            if (seen[id]) continue;
            seen[id] = true;
            var el = Repository.GetElementByID(id);
            if (!el) continue;
            if (stereotypes && !vHasAnyStereotype(el, stereotypes)) continue;
            result.push(el);
        }
    }
    return result;
}

/**
 * Devuelve los conectores (sin repetir) pintados en todos los diagramas de un paquete.
 */
function vGetDiagramConnectors(pkg) {
    var result = [];
    var seen = {};
    if (!pkg) return result;
    for (var i = 0; i < pkg.Diagrams.Count; i++) {
        var diagram = pkg.Diagrams.GetAt(i);
        for (var j = 0; j < diagram.DiagramLinks.Count; j++) {
            var link = diagram.DiagramLinks.GetAt(j);
            if (link.IsHidden) continue;
            var id = link.ConnectorID;
            if (seen[id]) continue;
            seen[id] = true;
            var conn = Repository.GetConnectorByID(id);
            if (conn) result.push(conn);
        }
    }
    return result;
}

/**
 * Valida que una lista de elementos tenga diligenciados los tags indicados.
 */
function vValidateRequiredTags(elements, tagNames, sectionLabel) {
    var isValid = true;
    for (var i = 0; i < elements.length; i++) {
        var missing = [];
        for (var t = 0; t < tagNames.length; t++) {
            if (!vIsTagFilled(elements[i], tagNames[t])) missing.push(tagNames[t]);
        }
        if (missing.length > 0) {
            isValid = vFail(sectionLabel + ": el elemento " + vLabel(elements[i]) + " no tiene diligenciado: " + missing.join(", ") + ".");
        }
    }
    return isValid;
}

/**
 * Valida que una lista de elementos tenga Notas (descripción). minLength es opcional.
 */
function vValidateNotes(elements, sectionLabel, minLength) {
    var isValid = true;
    for (var i = 0; i < elements.length; i++) {
        var notes = vTrim(elements[i].Notes);
        if (notes === "") {
            isValid = vFail(sectionLabel + ": el elemento " + vLabel(elements[i]) + " no tiene Notas (descripción).");
        } else if (minLength && notes.length < minLength) {
            isValid = vFail(sectionLabel + ": la descripción de " + vLabel(elements[i]) + " tiene " + notes.length + " caracteres; el mínimo es " + minLength + ".");
        }
    }
    return isValid;
}

/**
 * Valida que el tag 'Es nuevo o modificado' esté diligenciado con true/false.
 */
function vValidateNewOrModifiedTag(elements, sectionLabel) {
    var isValid = true;
    for (var i = 0; i < elements.length; i++) {
        var v = vGetTag(elements[i], "Es nuevo o modificado");
        if (v === null || !vIsBooleanText(v)) {
            isValid = vFail(sectionLabel + ": el elemento " + vLabel(elements[i]) + " debe tener el tag 'Es nuevo o modificado' en true o false (valor actual: '" + (v === null ? "sin tag" : v) + "').");
        }
    }
    return isValid;
}

/**
 * Indica si un elemento está marcado como nuevo/modificado (true) o existente (false).
 * Devuelve null si el tag no es true/false.
 */
function vIsNewOrModified(element) {
    var v = vTrim(vGetTag(element, "Es nuevo o modificado")).toLowerCase();
    if (v === "true") return true;
    if (v === "false") return false;
    return null;
}

/**
 * Resuelve Motor / Base de Datos / Esquema de una Tabla o Vista navegando hasta 3 niveles de padres
 * y, si no tiene padres válidos, mediante los tags 'Base de datos' y 'Esquema'.
 */
function vGetDbContext(element) {
    var ctx = { motor: null, db: null, schema: null, dbName: "", schemaName: "", fromTags: false };
    var node = element;
    for (var lvl = 0; lvl < 3; lvl++) {
        if (!node || node.ParentID <= 0) break;
        node = Repository.GetElementByID(node.ParentID);
        if (!node || node.Type === "Package") break;
        if (vHasStereotype(node, "Esquema") && !ctx.schema) ctx.schema = node;
        if (vHasStereotype(node, "Base de Datos") && !ctx.db) ctx.db = node;
        if (vHasStereotype(node, "Motor base de datos") && !ctx.motor) ctx.motor = node;
    }
    ctx.dbName = ctx.db ? ctx.db.Name : (vGetTag(element, NOMBRE_TAG_BASE_DATOS) || "");
    ctx.schemaName = ctx.schema ? ctx.schema.Name : (ctx.db ? ctx.db.Name : (vGetTag(element, NOMBRE_TAG_ESQUEMA) || ""));
    ctx.fromTags = !ctx.db && !ctx.schema;
    return ctx;
}

/**
 * Valida que las Tablas/Vistas estén dentro de un Esquema o Base de Datos (o tengan los tags equivalentes).
 * Los Archivos no aplican.
 */
function vValidateInDbSchema(elements, sectionLabel) {
    var isValid = true;
    for (var i = 0; i < elements.length; i++) {
        var el = elements[i];
        if (!vHasAnyStereotype(el, ["Tabla", "Vista"])) continue;
        var ctx = vGetDbContext(el);
        if (vIsEmpty(ctx.dbName) || vIsEmpty(ctx.schemaName)) {
            isValid = vFail(sectionLabel + ": " + vLabel(el) + " no está dentro de un Esquema/Base de Datos ni tiene los tags 'Base de datos' y 'Esquema' (saldría como SIN_DB.SIN_ESQUEMA o '-').");
        }
    }
    return isValid;
}

/**
 * Indica si pkg está (a cualquier nivel) dentro de rootPkg.
 */
function vIsPackageUnder(pkg, rootPkg) {
    if (!pkg || !rootPkg) return false;
    var current = pkg;
    var guard = 0;
    while (current && guard < 50) {
        if (current.PackageID === rootPkg.PackageID) return true;
        if (current.ParentID === 0) return false;
        current = Repository.GetPackageByID(current.ParentID);
        guard++;
    }
    return false;
}

/**
 * Recorre recursivamente un paquete y devuelve todos sus elementos (incluye hijos de elementos).
 */
function vGetAllElements(pkg) {
    var result = [];
    function addElement(el) {
        result.push(el);
        for (var k = 0; k < el.Elements.Count; k++) addElement(el.Elements.GetAt(k));
    }
    function walk(p) {
        for (var i = 0; i < p.Elements.Count; i++) addElement(p.Elements.GetAt(i));
        for (var j = 0; j < p.Packages.Count; j++) walk(p.Packages.GetAt(j));
    }
    if (pkg) walk(pkg);
    return result;
}

/**
 * Devuelve los IDs (separados por coma) de todos los paquetes del árbol, para usar en SQL.
 */
function vGetPackageIdList(pkg) {
    var ids = [];
    function walk(p) {
        ids.push(p.PackageID);
        for (var j = 0; j < p.Packages.Count; j++) walk(p.Packages.GetAt(j));
    }
    if (pkg) walk(pkg);
    return ids.join(",");
}

/**
 * Ejecuta un SQL y devuelve una lista de objetos {columna: valor} (nombres de columna en minúscula).
 */
function vSqlRows(sql) {
    var rows = [];
    var xml = Repository.SQLQuery(sql);
    var doc = new ActiveXObject("MSXML2.DOMDocument.6.0");
    doc.async = false;
    if (!doc.loadXML(xml)) return rows;
    var rowNodes = doc.selectNodes("//Row");
    for (var i = 0; i < rowNodes.length; i++) {
        var row = {};
        var cols = rowNodes.item(i).childNodes;
        for (var c = 0; c < cols.length; c++) {
            row[cols.item(c).nodeName.toLowerCase()] = cols.item(c).text;
        }
        rows.push(row);
    }
    return rows;
}

/**
 * Escapa comillas simples para SQL.
 */
function vSqlEscape(text) {
    return vTrim(text).replace(/'/g, "''");
}
