!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Validación-Lib
!INC Claro Datos.Validación-Estándares-Lib
!INC Claro Datos.Validación-Diagramas-Lib
!INC Claro Datos.Validación-Objetos-Lib
!INC Claro Datos.Validación-Comunes-Lib
!INC Claro Datos.Validación-LinkedDocument-Lib

/**
 * Validación-ANS-Lib
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Validaciones de los ANS del Código de Servicio (EX-032, FN-060, FN-061, RN-008, RN-013)
 * y de la estructura de carpetas de cada ANS, cuyo nombre es el del documento PDF:
 * ANS-<número>-<Épica>-<Fase>-<Código de servicio>-<Nombre del ANS (Alias)>.
 */

/**
 * @param {EA.Package} servicePackage - Paquete Código de Servicio a validar.
 * @returns {boolean}
 */
function runFullValidationANS(servicePackage) {
    initializeCurrentContext(servicePackage);
    var allValid = true;

    var ansPkg = getSubPackage(CurrentContext.servicePck, ANS);
    if (!ansPkg) {
        Session.Output("  " + CHAR_CROSS + " ANS: no se encontró el paquete '" + ANS + "'.");
        return false;
    }

    var all = vGetAllElements(ansPkg);
    var ansList = [];
    var ansObjects = [];
    for (var i = 0; i < all.length; i++) {
        if (vHasStereotype(all[i], "ANS")) ansList.push(all[i]);
    }
    // Tablas/vistas/archivos de los diagramas de la carpeta ANS y de las carpetas de cada ANS
    var seenObjects = {};
    var ansPackages = [ansPkg];
    for (var sp = 0; sp < ansPkg.Packages.Count; sp++) ansPackages.push(ansPkg.Packages.GetAt(sp));
    for (var p = 0; p < ansPackages.length; p++) {
        var diagramObjects = vGetDiagramElements(ansPackages[p], ["Tabla", "Vista", "Archivo"]);
        for (var d = 0; d < diagramObjects.length; d++) {
            if (seenObjects[diagramObjects[d].ElementID]) continue;
            seenObjects[diagramObjects[d].ElementID] = true;
            ansObjects.push(diagramObjects[d]);
        }
    }

    if (ansList.length === 0) {
        vWarn("ANS: el Código de Servicio no tiene elementos ANS.");
    }

    var names = {};
    for (var a = 0; a < ansList.length; a++) {
        var ans = ansList[a];
        if (!REGEX_NOMBRE_ANS.test(vTrim(ans.Name))) {
            allValid = vFail("ANS: '" + ans.Name + "' no tiene el formato 'ANS-<número>'; asigne el consecutivo con 'DAT_LiderTecnico Configurar Consecutivo ANS'.");
        }
        if (names[ans.Name]) allValid = vFail("ANS: el nombre '" + ans.Name + "' está repetido.");
        names[ans.Name] = true;
        if (vIsEmpty(ans.Alias)) {
            allValid = vFail("ANS: '" + ans.Name + "' no tiene Alias.");
        } else if (REGEX_CARACTERES_INVALIDOS_ARCHIVO.test(ans.Alias)) {
            allValid = vFail("ANS: el Alias de '" + ans.Name + "' ('" + ans.Alias + "') tiene caracteres no permitidos en nombres de archivo (\\ / : * ? \" < > |).");
        }

        // Archivos de entrada (prerrequisito): el ANS debe tener al menos un objeto conectado
        var hasInput = false;
        for (var c = 0; c < ans.Connectors.Count; c++) {
            var conn = ans.Connectors.GetAt(c);
            var otherId = conn.ClientID === ans.ElementID ? conn.SupplierID : conn.ClientID;
            var other = Repository.GetElementByID(otherId);
            if (vHasAnyStereotype(other, ["Tabla", "Vista", "Archivo"])) { hasInput = true; break; }
        }
        if (!hasInput) allValid = vFail("ANS: '" + ans.Name + "' no tiene definidos los archivos/tablas de entrada (prerrequisito).");
    }
    allValid = vValidateRequiredTags(ansList, TAGS_ANS, "ANS") && allValid;

    // Estructura de carpetas: cada ANS en su carpeta con el nombre estándar del documento
    allValid = validateANSPackagesStructure(ansPkg) && allValid;

    // RN-008: Tablas y archivos del ANS aparecen también en el Linaje y en el Mapa Fuente-Destino
    var lineageIds = {}, mfdIds = {};
    var lin = vGetDiagramElements(getSubPackage(CurrentContext.servicePck, LINAJE_DE_DATOS));
    var mfd = vGetDiagramElements(getSubPackage(CurrentContext.servicePck, MAPA_FUENTE_DESTINO));
    for (var l = 0; l < lin.length; l++) lineageIds[lin[l].ElementID] = true;
    for (var m = 0; m < mfd.length; m++) mfdIds[mfd[m].ElementID] = true;
    for (var o = 0; o < ansObjects.length; o++) {
        var obj = ansObjects[o];
        if (vHasAnyStereotype(obj, ["Tabla", "Vista"]) && !lineageIds[obj.ElementID]) {
            allValid = vFail("ANS: " + vLabel(obj) + " del ANS no aparece en el Linaje de datos.");
        }
        if (!mfdIds[obj.ElementID]) {
            allValid = vFail("ANS: " + vLabel(obj) + " del ANS no aparece en el Mapa Fuente-Destino.");
        }
    }

    if (allValid) vOk("ANS validados correctamente (" + ansList.length + ").");
    return allValid;
}

/**
 * Devuelve los ANS de una carpeta: los que son dueños del paquete y los pintados en sus diagramas
 * (p. ej. ANS ya integrados al catálogo). Sin repetir.
 */
function vGetANSInPackage(pkg) {
    var result = [];
    var seen = {};
    for (var i = 0; i < pkg.Elements.Count; i++) {
        var el = pkg.Elements.GetAt(i);
        if (vHasStereotype(el, "ANS") && !seen[el.ElementID]) {
            seen[el.ElementID] = true;
            result.push(el);
        }
    }
    var onDiagrams = vGetDiagramElements(pkg, ["ANS"]);
    for (var j = 0; j < onDiagrams.length; j++) {
        if (seen[onDiagrams[j].ElementID]) continue;
        seen[onDiagrams[j].ElementID] = true;
        result.push(onDiagrams[j]);
    }
    return result;
}

/**
 * Valida la estructura de carpetas de los ANS dentro de la carpeta 'ANS - <código>':
 *  - Ningún ANS suelto en la carpeta contenedora (cada uno debe tener su carpeta).
 *  - Cada carpeta de ANS tiene exactamente un ANS.
 *  - La carpeta 'ANS-XXX-...' vacía (el código de servicio no tiene ANS) debe borrarse.
 *  - El nombre cumple ANS-<número>-<Épica>-<Fase>-<Código>-<Alias>, con el número del ANS y la jerarquía actual,
 *    sin marcadores pendientes (XXX / NOMBRE_ANS).
 *  - El diagrama de la carpeta tiene el mismo nombre que la carpeta.
 * @param {EA.Package} ansPkg - Carpeta contenedora de ANS del Código de Servicio.
 * @returns {boolean}
 */
function validateANSPackagesStructure(ansPkg) {
    var isValid = true;
    var cs = CurrentContext.servicePck;
    var phase = CurrentContext.phasePck;
    var epic = CurrentContext.epicPck;
    if (!cs || !phase || !epic) {
        return vFail("ANS: no se pudo determinar la Épica y Fase del Código de Servicio para validar el nombre de las carpetas de ANS.");
    }
    var prefixSuffix = "-" + epic.Name + "-" + phase.Name + "-" + cs.Name + "-";

    // 1. ANS sueltos en la carpeta contenedora
    for (var i = 0; i < ansPkg.Elements.Count; i++) {
        var loose = ansPkg.Elements.GetAt(i);
        if (vHasStereotype(loose, "ANS")) {
            isValid = vFail("ANS: '" + loose.Name + "' está suelto en '" + ansPkg.Name + "'. Ejecute 'DAT_LiderTecnico Configurar Consecutivo ANS' sobre él para ubicarlo en su propia carpeta.");
        }
    }

    // 2. Carpetas de cada ANS
    for (var p = 0; p < ansPkg.Packages.Count; p++) {
        var pkg = ansPkg.Packages.GetAt(p);
        var ansInPkg = vGetANSInPackage(pkg);
        var isPlaceholder = pkg.Name.indexOf(ANS_PREFIJO_PAQUETE + ANS_NUMERO_PENDIENTE) === 0;

        if (ansInPkg.length === 0) {
            if (isPlaceholder) {
                isValid = vFail("ANS: la carpeta '" + pkg.Name + "' quedó vacía. Si el Código de Servicio no tiene ANS, debe BORRAR esta carpeta; no se puede dejar vacía.");
            } else {
                isValid = vFail("ANS: la carpeta '" + pkg.Name + "' no tiene ningún ANS. Ubique el ANS en ella o borre la carpeta.");
            }
            continue;
        }
        if (ansInPkg.length > 1) {
            isValid = vFail("ANS: la carpeta '" + pkg.Name + "' tiene " + ansInPkg.length + " ANS; cada ANS debe estar en su propia carpeta.");
            continue;
        }

        var ans = ansInPkg[0];
        var match = /^ANS-(\d+)$/.exec(vTrim(ans.Name));
        if (!match) {
            isValid = vFail("ANS: '" + ans.Name + "' (carpeta '" + pkg.Name + "') no tiene consecutivo; ejecute 'DAT_LiderTecnico Configurar Consecutivo ANS'.");
            continue;
        }
        var expectedName = ANS_PREFIJO_PAQUETE + match[1] + prefixSuffix + (vIsEmpty(ans.Alias) ? ANS_NOMBRE_PENDIENTE : vTrim(ans.Alias));

        if (pkg.Name.indexOf(ANS_NUMERO_PENDIENTE) > -1 || pkg.Name.indexOf(ANS_NOMBRE_PENDIENTE) > -1) {
            isValid = vFail("ANS: la carpeta '" + pkg.Name + "' todavía tiene marcadores pendientes (" + ANS_NUMERO_PENDIENTE + " / " + ANS_NOMBRE_PENDIENTE + "). Diligencie el Alias del ANS y ejecute 'DAT_LiderTecnico Configurar Consecutivo ANS' sobre él.");
        } else if (pkg.Name !== expectedName) {
            isValid = vFail("ANS: la carpeta '" + pkg.Name + "' no cumple el nombre estándar. Debe llamarse '" + expectedName + "' (ejecute 'DAT_LiderTecnico Configurar Consecutivo ANS' sobre el ANS para corregirlo).");
        }

        if (pkg.Diagrams.Count === 0) {
            isValid = vFail("ANS: la carpeta '" + pkg.Name + "' no tiene diagrama.");
        } else {
            for (var d = 0; d < pkg.Diagrams.Count; d++) {
                var diagram = pkg.Diagrams.GetAt(d);
                if (diagram.Name !== pkg.Name) {
                    isValid = vFail("ANS: el diagrama '" + diagram.Name + "' debe llamarse igual que su carpeta ('" + pkg.Name + "').");
                }
            }
        }
    }

    if (isValid) vOk("ANS: estructura y nombres de las carpetas de ANS validados.");
    return isValid;
}
