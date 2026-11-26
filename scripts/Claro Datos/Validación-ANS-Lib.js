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
 * Descripción: Validaciones de los ANS del Código de Servicio (EX-032, FN-060, FN-061, RN-008, RN-013).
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
    var diagramObjects = vGetDiagramElements(ansPkg, ["Tabla", "Vista", "Archivo"]);
    for (var d = 0; d < diagramObjects.length; d++) ansObjects.push(diagramObjects[d]);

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
        if (vIsEmpty(ans.Alias)) allValid = vFail("ANS: '" + ans.Name + "' no tiene Alias.");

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
