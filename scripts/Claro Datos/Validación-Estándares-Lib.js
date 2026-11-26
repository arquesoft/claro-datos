/**
 * Validación-Estándares-Lib
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Estándares de nomenclatura y de descripción de Tablas y campos (reglas acordadas en reuniones).
 * Requiere: Arquesoft-constantes, Validación-Lib.
 */

/**
 * Valida el estándar de Tablas/Vistas nuevas o modificadas del Código de Servicio y de sus campos:
 *  - RN-011: nombres sin puntos ni espacios.
 *  - RN-012: descripción obligatoria con longitud mínima (MIN_CARACTERES_DESCRIPCION).
 *  - RN-018: campos con el mismo nombre en distintas tablas tienen la misma descripción (advertencia).
 * Solo se evalúan objetos marcados como nuevos o modificados (los existentes vienen del catálogo).
 */
function validateNamingAndDescriptionStandards() {
    var cs = CurrentContext.servicePck;
    if (!cs) return false;
    var isValid = true;
    var all = vGetAllElements(cs);
    var fieldNotes = {};
    var count = 0;

    for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (!vHasAnyStereotype(el, ["Tabla", "Vista"])) continue;
        if (vIsNewOrModified(el) === false) continue;
        count++;

        if (!REGEX_NOMBRE_OBJETO_BD.test(vTrim(el.Name))) {
            isValid = vFail("Estándares: el nombre de " + vLabel(el) + " contiene puntos o espacios.");
        }
        isValid = vValidateNotes([el], "Estándares", MIN_CARACTERES_DESCRIPCION) && isValid;

        for (var a = 0; a < el.Attributes.Count; a++) {
            var attr = el.Attributes.GetAt(a);
            if (!REGEX_NOMBRE_OBJETO_BD.test(vTrim(attr.Name))) {
                isValid = vFail("Estándares: el campo '" + el.Name + "." + attr.Name + "' contiene puntos o espacios.");
            }
            var notes = vTrim(attr.Notes);
            if (notes.length < MIN_CARACTERES_DESCRIPCION) {
                isValid = vFail("Estándares: la descripción del campo '" + el.Name + "." + attr.Name + "' tiene " + notes.length + " caracteres; el mínimo es " + MIN_CARACTERES_DESCRIPCION + ".");
            }
            var key = vTrim(attr.Name).toLowerCase();
            if (notes !== "") {
                if (fieldNotes[key] && fieldNotes[key].notes.toLowerCase() !== notes.toLowerCase()) {
                    vWarn("Estándares: el campo '" + attr.Name + "' tiene descripciones distintas en '" + fieldNotes[key].table + "' y '" + el.Name + "'.");
                } else if (!fieldNotes[key]) {
                    fieldNotes[key] = { notes: notes, table: el.Name };
                }
            }
        }
    }
    if (isValid) vOk("Estándares de nombres y descripciones validados (" + count + " tabla(s)/vista(s) nuevas o modificadas).");
    return isValid;
}
