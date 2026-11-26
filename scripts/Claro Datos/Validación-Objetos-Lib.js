/**
 * Validación-Objetos-Lib
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Validaciones sobre los objetos de datos del Código de Servicio
 * (Tablas, Vistas, Archivos, Jobs, ANS, Variables SISNOT) y su preparación para integrarse al catálogo.
 * Requiere: Arquesoft-constantes, Validación-Lib.
 */

/**
 * Valida un paquete de objetos con nuevos/viejos (MD-057..059).
 *  - Los objetos del diagrama son Tabla, Vista ('view') o Archivo.
 *  - Cada objeto tiene 'Es nuevo o modificado' true/false, Notas y Esquema/Base de Datos.
 */
function validateDataObjectsPackage(level1, level2, label) {
    var pkg = getSubPackage(CurrentContext.servicePck, level1, level2);
    if (!pkg) return vFail(label + ": no se encontró el paquete '" + (level2 || level1) + "'.");
    if (pkg.Diagrams.Count === 0) return vFail(label + ": el paquete '" + pkg.Name + "' no tiene diagramas.");

    var isValid = true;
    var all = vGetDiagramElements(pkg);
    var objects = [];
    for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el.Type === "Note" || el.Type === "Text" || el.Type === "Boundary") continue;
        if (!vHasAnyStereotype(el, ["Tabla", "Vista", "Archivo"])) {
            isValid = vFail(label + ": " + vLabel(el) + " no es Tabla, Vista o Archivo.");
            continue;
        }
        objects.push(el);
    }
    if (objects.length === 0) isValid = vFail(label + ": el diagrama no tiene Tablas, Vistas ni Archivos.");

    isValid = vValidateNewOrModifiedTag(objects, label) && isValid;
    isValid = vValidateNotes(objects, label) && isValid;
    isValid = vValidateInDbSchema(objects, label) && isValid;

    if (isValid) vOk(label + ": " + objects.length + " objeto(s) validados.");
    return isValid;
}

/**
 * Valida un paquete de Reglas de Datos (MD-061..065, MD-067..071, MD-079..083, MD-085..089).
 * @param {boolean|null} onlyNew - true: reglas nuevas ('Es nuevo o modificado' = true); false: existentes; null: todas.
 */
function validateDataRulesPackage(level1, level2, label, onlyNew) {
    var pkg = getSubPackage(CurrentContext.servicePck, level1, level2);
    if (!pkg) return vFail(label + ": no se encontró el paquete '" + (level2 || level1) + "'.");

    var isValid = true;
    var rules = [];
    var all = vGetAllElements(pkg);
    for (var i = 0; i < all.length; i++) {
        if (!vHasStereotype(all[i], "Regla de Datos")) continue;
        var flag = vIsNewOrModified(all[i]);
        if (flag === null) {
            isValid = vFail(label + ": la regla " + vLabel(all[i]) + " no tiene 'Es nuevo o modificado' en true/false; no saldría en el documento de nuevas ni de existentes.");
            continue;
        }
        if (onlyNew === null || flag === onlyNew) rules.push(all[i]);
    }

    isValid = vValidateNotes(rules, label) && isValid;
    isValid = vValidateRequiredTags(rules, TAGS_REGLA_DE_DATOS, label) && isValid;
    for (var r = 0; r < rules.length; r++) {
        var rule = rules[r];
        if (rule.Constraints.Count === 0) {
            isValid = vFail(label + ": la regla '" + rule.Name + "' no tiene restricciones (constraints).");
        }
        for (var c = 0; c < rule.Constraints.Count; c++) {
            var con = rule.Constraints.GetAt(c);
            if (vIsEmpty(con.Name) || vIsEmpty(con.Notes)) {
                isValid = vFail(label + ": la restricción '" + con.Name + "' de la regla '" + rule.Name + "' debe tener nombre y notas.");
            }
        }
    }

    if (isValid) vOk(label + ": " + rules.length + " regla(s) validadas.");
    return isValid;
}

/**
 * Elementos huérfanos (RN-010): todo elemento del árbol de trabajo del CS está pintado en algún diagrama.
 * Se excluyen los model documents, paquetes, notas y los elementos portadores de documentos vinculados.
 */
function validateOrphanElements() {
    var cs = CurrentContext.servicePck;
    if (!cs) return false;
    var pkgIds = vGetPackageIdList(cs);
    var sql = "SELECT o.Name AS name, o.Stereotype AS st, p.Name AS pkg FROM t_object o " +
              "INNER JOIN t_package p ON p.Package_ID = o.Package_ID " +
              "WHERE o.Package_ID IN (" + pkgIds + ") " +
              "AND o.Object_Type NOT IN ('Package','Note','Text','Boundary','Artifact') " +
              "AND (o.Stereotype IS NULL OR o.Stereotype NOT IN ('model document','master document')) " +
              "AND o.Object_ID NOT IN (SELECT Object_ID FROM t_diagramobjects) " +
              "AND o.ea_guid NOT IN (SELECT ElementID FROM t_document WHERE DocType = 'ExtDoc')";
    var rows = vSqlRows(sql);
    var isValid = true;
    for (var i = 0; i < rows.length; i++) {
        if (vIsEmpty(rows[i].st) && vIsEmpty(rows[i].name)) continue;
        isValid = vFail("Huérfanos: el elemento '" + rows[i].name + "' (" + rows[i].st + ") del paquete '" + rows[i].pkg + "' no está pintado en ningún diagrama.");
    }
    if (isValid) vOk("No hay elementos huérfanos en el Código de Servicio.");
    return isValid;
}

/**
 * Tablas duplicadas (RN-014, RN-015).
 *  - Dentro del CS no hay dos Tablas/Vistas con el mismo nombre en el mismo Esquema/BD.
 *  - Una Tabla marcada como nueva ('Es nuevo o modificado' = true) no existe ya en el catálogo de Bases de Datos.
 */
function validateDuplicateTables() {
    var cs = CurrentContext.servicePck;
    if (!cs) return false;
    var isValid = true;
    var all = vGetAllElements(cs);
    var seen = {};
    var catalogIds = "";
    var catalog = Repository.GetPackageByGuid(GUID_PAQUETE_BASES_DATOS);
    if (catalog) catalogIds = vGetPackageIdList(catalog);

    for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (!vHasAnyStereotype(el, ["Tabla", "Vista"])) continue;
        var ctx = vGetDbContext(el);
        var key = (ctx.dbName + "." + ctx.schemaName + "." + el.Name).toLowerCase();
        if (seen[key]) {
            isValid = vFail("Tablas duplicadas: '" + ctx.dbName + "." + ctx.schemaName + "." + el.Name + "' aparece más de una vez en el Código de Servicio.");
        }
        seen[key] = true;

        if (catalogIds !== "" && vIsNewOrModified(el) === true) {
            var rows = vSqlRows("SELECT COUNT(*) AS cnt FROM t_object WHERE Package_ID IN (" + catalogIds + ") AND Name = '" + vSqlEscape(el.Name) + "' AND Stereotype IN ('Tabla','Vista','view')");
            if (rows.length > 0 && parseInt(rows[0].cnt, 10) > 0) {
                vWarn("Catálogo: la Tabla/Vista nueva '" + el.Name + "' ya existe en el catálogo con ese nombre; verifique si debe reutilizar la del catálogo en lugar de recrearla.");
            }
        }
    }
    if (isValid) vOk("No hay Tablas/Vistas duplicadas en el Código de Servicio.");
    return isValid;
}

/**
 * Preparación para integrar al catálogo (FN-071, FN-064..070 en modo simulación).
 * Valida que los objetos que se integrarán tengan sus tags diligenciados.
 */
function validateCatalogReadiness() {
    var cs = CurrentContext.servicePck;
    if (!cs) return false;
    var isValid = true;
    var all = vGetAllElements(cs);
    for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (vHasStereotype(el, "Job")) {
            isValid = vValidateRequiredTags([el], TAGS_JOB_INTEGRACION, "Integración catálogo") && isValid;
        } else if (vHasStereotype(el, "Job extracción")) {
            isValid = vValidateRequiredTags([el], TAGS_JOB_EXTRACCION, "Integración catálogo") && isValid;
        } else if (vHasStereotype(el, "Variable SISNOT")) {
            isValid = vValidateRequiredTags([el], ["Formato Variable SISNOT"], "Integración catálogo") && isValid;
        } else if (vHasStereotype(el, "Base de Datos")) {
            isValid = vValidateRequiredTags([el], ["Servidor", "IP", "Puerto", "Tipo Base de Datos"], "Integración catálogo") && isValid;
        } else if (vHasStereotype(el, "Ruta")) {
            isValid = vValidateRequiredTags([el], ["Servidor"], "Integración catálogo") && isValid;
        } else if (vHasStereotype(el, "Archivo")) {
            isValid = vValidateRequiredTags([el], ["Servidor destino", "Ruta servidor"], "Integración catálogo") && isValid;
        } else if (vHasStereotype(el, "Esquema")) {
            var parent = el.ParentID > 0 ? Repository.GetElementByID(el.ParentID) : null;
            if (!parent || !vHasStereotype(parent, "Base de Datos")) {
                isValid = vValidateRequiredTags([el], ["Motor base de datos", NOMBRE_TAG_BASE_DATOS], "Integración catálogo") && isValid;
            }
        }
    }

    // Carpetas destino del catálogo (FN-072, FN-077)
    var guids = [
        ["Catálogo ANS", GUID_PAQUETE_CATALOGO_ANS], ["Bases de Datos", GUID_PAQUETE_BASES_DATOS],
        ["Catálogo oficial CS", GUID_PAQUETE_CATALOGO_OFICIAL_CS], ["Archivos", GUID_PAQUETE_CATALOGO_ARCHIVOS],
        ["Jobs", GUID_PAQUETE_JOBS], ["Jobs extracción", GUID_PAQUETE_JOBS_EXTRACCION],
        ["Variables SISNOT", GUID_PAQUETE_VARIABLES_SISNOT], ["Servidores SFTP", GUID_PAQUETE_SERVIDORES_SFTP],
        ["Épicas cerradas", GUID_PAQUETE_RAIZ_EPICAS_CERRADAS]
    ];
    for (var g = 0; g < guids.length; g++) {
        if (!Repository.GetPackageByGuid(guids[g][1])) {
            isValid = vFail("Integración catálogo: no existe la carpeta destino '" + guids[g][0] + "' (" + guids[g][1] + "); revise Arquesoft-constantes.");
        }
    }
    if (GUID_PAQUETE_JOBS === GUID_PAQUETE_JOBS_EXTRACCION) {
        vWarn("Integración catálogo: GUID_PAQUETE_JOBS y GUID_PAQUETE_JOBS_EXTRACCION apuntan a la misma carpeta.");
    }

    if (isValid) vOk("Objetos listos para integrarse al catálogo.");
    return isValid;
}
