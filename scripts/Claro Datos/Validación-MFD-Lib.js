!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Validación-Lib
!INC Claro Datos.Validación-Estándares-Lib
!INC Claro Datos.Validación-Diagramas-Lib
!INC Claro Datos.Validación-Objetos-Lib
!INC Claro Datos.Validación-Comunes-Lib
!INC Claro Datos.Validación-LinkedDocument-Lib

/**
 * Validación-MFD-Lib
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Validaciones del Mapa Fuente-Destino del Código de Servicio (EX-033, FN-001..029, RN-007, RN-016).
 * Replica las reglas que exige 'DAT - Generar Mapa Fuente-Destino (sin excel)' y agrega las de contenido.
 */

/**
 * @param {EA.Package} servicePackage - Paquete Código de Servicio a validar.
 * @returns {boolean}
 */
function runFullValidationMFD(servicePackage) {
    initializeCurrentContext(servicePackage);
    var allValid = true;

    var mapPkg = getSubPackage(CurrentContext.servicePck, MAPA_FUENTE_DESTINO);
    if (!mapPkg) {
        Session.Output("  " + CHAR_CROSS + " Mapa Fuente-Destino: no se encontró el paquete '" + MAPA_FUENTE_DESTINO + "'.");
        return false;
    }

    allValid = validateMFDStructure(mapPkg) && allValid;
    allValid = validateMFDVersions(mapPkg) && allValid;
    allValid = validateMFDTargets(mapPkg) && allValid;
    allValid = validateMFDConnectors(mapPkg) && allValid;
    allValid = validateMFDSources(mapPkg) && allValid;

    if (!allValid) {
        Session.Output("La validación del Mapa Fuente-Destino finalizó con errores. Revisa la consola para más detalles.");
    } else {
        vOk("Mapa Fuente-Destino validado correctamente.");
    }
    return allValid;
}

function isMFDConnector(conn) {
    return conn.Type === "Dependency" || vEquals(conn.Stereotype, "Transformación");
}

/**
 * Estructura del paquete (FN-001..006).
 */
function validateMFDStructure(mapPkg) {
    var isValid = true;
    if (mapPkg.Name.indexOf("Fuente-Destino") === -1) isValid = vFail("Mapa Fuente-Destino: el nombre del paquete no contiene 'Fuente-Destino'.");
    if (mapPkg.Diagrams.Count === 0) isValid = vFail("Mapa Fuente-Destino: el paquete no tiene diagramas.");

    for (var i = 0; i < mapPkg.Diagrams.Count; i++) {
        var diag = mapPkg.Diagrams.GetAt(i), hasElem = false, hasConn = false;
        for (var j = 0; j < diag.DiagramObjects.Count; j++) {
            var el = Repository.GetElementByID(diag.DiagramObjects.GetAt(j).ElementID);
            if (vHasAnyStereotype(el, ["Tabla", "Vista", "Archivo", "Transformación sin fuente"])) { hasElem = true; break; }
        }
        for (var k = 0; k < diag.DiagramLinks.Count; k++) {
            if (isMFDConnector(Repository.GetConnectorByID(diag.DiagramLinks.GetAt(k).ConnectorID))) { hasConn = true; break; }
        }
        if (!hasElem) isValid = vFail("Mapa Fuente-Destino: el diagrama '" + diag.Name + "' no tiene Tablas, Vistas, Archivos ni 'Transformación sin fuente'.");
        if (!hasConn) isValid = vFail("Mapa Fuente-Destino: el diagrama '" + diag.Name + "' no tiene conectores Dependency o 'Transformación'.");
    }

    if (mapPkg.Packages.Count !== 1) {
        isValid = vFail("Mapa Fuente-Destino: el paquete debe tener exactamente un paquete hijo ('" + HISTORIAL_VERSIONES_MAPA_FUENTE_DESTINO + "'); tiene " + mapPkg.Packages.Count + ".");
    } else {
        var verPkg = mapPkg.Packages.GetAt(0);
        if (verPkg.Diagrams.Count !== 1) {
            isValid = vFail("Mapa Fuente-Destino: el paquete de versiones debe tener exactamente un diagrama.");
        } else if (verPkg.Diagrams.GetAt(0).DiagramObjects.Count === 0) {
            isValid = vFail("Mapa Fuente-Destino: el diagrama de versiones está vacío.");
        }
    }
    return isValid;
}

/**
 * Versiones del mapa (FN-006..012).
 */
function validateMFDVersions(mapPkg) {
    if (mapPkg.Packages.Count === 0) return false;
    var verPkg = mapPkg.Packages.GetAt(0);
    var isValid = true;
    var items = vGetDiagramElements(verPkg);
    var versions = [];
    for (var i = 0; i < items.length; i++) {
        if (!vHasStereotype(items[i], "Versión Mapa Fuente-Destino")) {
            isValid = vFail("Mapa Fuente-Destino: " + vLabel(items[i]) + " no es una 'Versión Mapa Fuente-Destino'.");
            continue;
        }
        versions.push(items[i]);
        if (!REGEX_NOMBRE_VERSION_MFD.test(vTrim(items[i].Name))) {
            isValid = vFail("Mapa Fuente-Destino: la versión '" + items[i].Name + "' debe tener formato numérico separado por puntos (ej. 1.0.2).");
        }
    }
    isValid = vValidateRequiredTags(versions, TAGS_VERSION_MFD, "Versiones Mapa Fuente-Destino") && isValid;
    return isValid;
}

/**
 * Obtiene el mapa de destinos: { elementID: { element, connectors: [] } }.
 */
function getMFDTargets(mapPkg) {
    var targets = {};
    var conns = vGetDiagramConnectors(mapPkg);
    for (var i = 0; i < conns.length; i++) {
        var conn = conns[i];
        if (!isMFDConnector(conn)) continue;
        var dst = Repository.GetElementByID(conn.SupplierID);
        if (!vHasAnyStereotype(dst, ["Tabla", "Vista", "Archivo"])) continue;
        if (!targets[dst.ElementID]) targets[dst.ElementID] = { element: dst, connectors: [] };
        targets[dst.ElementID].connectors.push(conn);
    }
    return targets;
}

/**
 * Destinos del mapa (FN-013..025, FN-029).
 */
function validateMFDTargets(mapPkg) {
    var isValid = true;
    var targets = getMFDTargets(mapPkg);
    var sheetNames = {};
    var count = 0;

    for (var key in targets) {
        var target = targets[key];
        var el = target.element;
        count++;

        isValid = vValidateRequiredTags([el], TAGS_DESTINO_MFD, "Mapa Fuente-Destino (destino)") && isValid;
        isValid = vValidateNotes([el], "Mapa Fuente-Destino (destino)") && isValid;
        isValid = vValidateInDbSchema([el], "Mapa Fuente-Destino (destino)") && isValid;

        var ch = vGetTag(el, "Criterio Histórico");
        if (!vIsEmpty(ch) && !vIsBooleanText(ch)) {
            isValid = vFail("Mapa Fuente-Destino: 'Criterio Histórico' de " + vLabel(el) + " debe ser true o false.");
        }

        // Nombre de hoja de Excel
        var sheet = el.Name.replace(/[\[\]:*?\/\\]/g, "").substring(0, MAX_LONGITUD_NOMBRE_HOJA_EXCEL).toLowerCase();
        if (el.Name.length > MAX_LONGITUD_NOMBRE_HOJA_EXCEL || /[\[\]:*?\/\\]/.test(el.Name)) {
            vWarn("Mapa Fuente-Destino: el nombre de " + vLabel(el) + " se recortará/limpiará para la hoja de Excel ('" + sheet + "').");
        }
        if (sheetNames[sheet]) {
            isValid = vFail("Mapa Fuente-Destino: '" + el.Name + "' y '" + sheetNames[sheet] + "' generan el mismo nombre de hoja de Excel ('" + sheet + "').");
        }
        sheetNames[sheet] = el.Name;

        // Atributos del destino (FN-025)
        if (!vHasStereotype(el, "Archivo")) {
            for (var a = 0; a < el.Attributes.Count; a++) {
                var attr = el.Attributes.GetAt(a);
                var missing = [];
                if (vIsEmpty(attr.Name)) missing.push("nombre");
                if (vIsEmpty(attr.Type)) missing.push("tipo");
                if (vTrim(attr.Type).toLowerCase() === "varchar" && vIsEmpty(attr.Length)) missing.push("longitud");
                if (vIsEmpty(attr.Notes)) missing.push("notas");
                if (missing.length > 0) {
                    isValid = vFail("Mapa Fuente-Destino: el campo '" + el.Name + "." + attr.Name + "' no tiene: " + missing.join(", ") + ".");
                }
                var dv = vTrim(attr.Default).toLowerCase();
                if (dv !== "" && !vArrayContains(["nuevo", "nueva", "modificado", "modificada"], dv)) {
                    vWarn("Mapa Fuente-Destino: el valor inicial '" + attr.Default + "' del campo '" + el.Name + "." + attr.Name + "' no es nuevo/nueva/modificado/modificada.");
                }
            }
        }

        // 'Transformación sin fuente' solo si no hay fuentes normales (FN-029)
        var normalSources = 0, noSource = 0;
        for (var c = 0; c < target.connectors.length; c++) {
            var src = Repository.GetElementByID(target.connectors[c].ClientID);
            if (vHasStereotype(src, "Transformación sin fuente")) noSource++;
            else normalSources++;
        }
        if (noSource > 0 && normalSources > 0) {
            isValid = vFail("Mapa Fuente-Destino: " + vLabel(el) + " tiene fuentes normales y una 'Transformación sin fuente'; esta última se ignora en el Excel.");
        }
    }
    if (count === 0) isValid = vFail("Mapa Fuente-Destino: no hay destinos (Tabla/Vista/Archivo proveedores de conectores Dependency o 'Transformación').");
    return isValid;
}

/**
 * Familia de tipo de dato para comparar compatibilidad (RN-007).
 */
function getTypeFamily(type) {
    var t = vTrim(type).toLowerCase().replace(/\(.*$/, "");
    if (/char|text|string|clob|nchar|nvarchar|varchar2/.test(t)) return "texto";
    if (/int|number|numeric|decimal|float|double|real|money|bigint|smallint|tinyint/.test(t)) return "numero";
    if (/date|time/.test(t)) return "fecha";
    if (/bit|bool/.test(t)) return "booleano";
    return t;
}

function getFeatureGuid(styleEx, isSource) {
    if (!styleEx) return "";
    var idx = styleEx.indexOf(isSource ? "LFSP=" : "LFEP=");
    return (idx !== -1) ? styleEx.substring(idx + 5, idx + 43) : "";
}

/**
 * Conectores del mapa (FN-026, FN-027, RN-007, RN-016).
 */
function validateMFDConnectors(mapPkg) {
    var isValid = true;
    var conns = vGetDiagramConnectors(mapPkg);
    for (var i = 0; i < conns.length; i++) {
        var conn = conns[i];
        if (!isMFDConnector(conn)) continue;
        var src = Repository.GetElementByID(conn.ClientID);
        var dst = Repository.GetElementByID(conn.SupplierID);
        var label = "'" + src.Name + "' → '" + dst.Name + "'";

        if (vEquals(conn.Stereotype, "Transformación")) {
            if (vIsEmpty(conn.Notes)) isValid = vFail("Mapa Fuente-Destino: la Transformación " + label + " no tiene Notas (regla de negocio).");
            for (var t = 0; t < TAGS_TRANSFORMACION.length; t++) {
                if (!vIsTagFilled(conn, TAGS_TRANSFORMACION[t])) {
                    isValid = vFail("Mapa Fuente-Destino: la Transformación " + label + " no tiene diligenciado el tag '" + TAGS_TRANSFORMACION[t] + "'.");
                }
            }
        }

        var gSrc = getFeatureGuid(conn.StyleEx, true);
        var gDst = getFeatureGuid(conn.StyleEx, false);
        var aSrc = gSrc !== "" ? Repository.GetAttributeByGuid(gSrc) : null;
        var aDst = gDst !== "" ? Repository.GetAttributeByGuid(gDst) : null;
        if (gSrc !== "" && !aSrc) isValid = vFail("Mapa Fuente-Destino: el conector " + label + " apunta a un campo origen inexistente.");
        if (gDst !== "" && !aDst) isValid = vFail("Mapa Fuente-Destino: el conector " + label + " apunta a un campo destino inexistente.");

        if (aSrc && aDst) {
            var fSrc = getTypeFamily(aSrc.Type), fDst = getTypeFamily(aDst.Type);
            if (fSrc !== "" && fDst !== "" && fSrc !== fDst) {
                isValid = vFail("Mapa Fuente-Destino: tipos incompatibles entre '" + src.Name + "." + aSrc.Name + "' (" + aSrc.Type + ") y '" + dst.Name + "." + aDst.Name + "' (" + aDst.Type + ").");
            }
            // RN-016: en EA 'AllowDuplicates' = NOT NULL en columnas de BD
            if (aDst.AllowDuplicates && !aSrc.AllowDuplicates) {
                isValid = vFail("Mapa Fuente-Destino: '" + dst.Name + "." + aDst.Name + "' es NOT NULL pero su origen '" + src.Name + "." + aSrc.Name + "' admite nulos.");
            }
        }
    }
    return isValid;
}

/**
 * Fuentes del mapa (FN-028).
 */
function validateMFDSources(mapPkg) {
    var isValid = true;
    var conns = vGetDiagramConnectors(mapPkg);
    var seen = {};
    for (var i = 0; i < conns.length; i++) {
        if (!isMFDConnector(conns[i])) continue;
        var src = Repository.GetElementByID(conns[i].ClientID);
        if (seen[src.ElementID]) continue;
        seen[src.ElementID] = true;
        if (vHasStereotype(src, "Archivo")) {
            isValid = vValidateRequiredTags([src], ["Ruta servidor"], "Mapa Fuente-Destino (fuente)") && isValid;
        } else if (vHasAnyStereotype(src, ["Tabla", "Vista"])) {
            var ctx = vGetDbContext(src);
            if (!ctx.motor && !ctx.fromTags) {
                isValid = vFail("Mapa Fuente-Destino: la fuente " + vLabel(src) + " no cuelga de un 'Motor base de datos'.");
            } else if (ctx.motor && !vIsTagFilled(ctx.motor, "Tipo motor base de datos")) {
                isValid = vFail("Mapa Fuente-Destino: el Motor '" + ctx.motor.Name + "' de la fuente " + vLabel(src) + " no tiene 'Tipo motor base de datos'.");
            }
            isValid = vValidateInDbSchema([src], "Mapa Fuente-Destino (fuente)") && isValid;
        }
    }
    return isValid;
}
