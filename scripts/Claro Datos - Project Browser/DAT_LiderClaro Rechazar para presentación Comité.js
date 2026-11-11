!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderClaro Rechazar para presentación Comité
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Líder Claro rechazar la presentación enviada por el
 * Líder Técnico, obligando a diligenciar las observaciones/ajustes en las notas 
 * del tag correspondiente antes de devolver el flujo.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea RECHAZAR esta presentación de Comité y solicitar ajustes?", promptYESNO);
    if (userConfirmation !== resultYes) {
        return;
    }

    // 2. Validación de Rol del ejecutante (Líder Claro)
    if (!isUserInGroupByName(GRUPO_LIDER_CLARO)) {
        Session.Prompt("Acceso denegado. Solo los usuarios con rol '" + GRUPO_LIDER_CLARO + "' pueden ejecutar esta acción.", promptOK);
        return;
    }

    // 3. Validación de Contexto
    if (Repository.GetTreeSelectedItemType() !== otPackage) {
        Session.Prompt("Seleccione un paquete de Código de Servicio en el Project Browser.", promptOK);
        return;
    }

    var csPkg = Repository.GetTreeSelectedPackage();
    if (csPkg.Element == null || csPkg.Element.Stereotype !== "Código de Servicio") {
        Session.Prompt("El paquete seleccionado no es un 'Código de Servicio'.", promptOK);
        return;
    }

    // 4. Validación de Estado del Código de Servicio
    var statusCS = getElementTagValue(csPkg.Element, NOMBRE_TAG_ESTADO_CS);
    if (statusCS !== ESTADO_EN_REVISION_LIDER_CLARO) {
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_EN_REVISION_LIDER_CLARO + "' para poder ser rechazado.", promptOK);
        return;
    }

    // 5. Validación de Notas (Memo) en el Tag de Ajustes
    var targetElement = csPkg.Element;
    var txtAjustes = "";
    
    for (var i = 0; i < targetElement.TaggedValues.Count; i++) {
        var currentTag = targetElement.TaggedValues.GetAt(i);
        if (currentTag.Name === NOMBRE_TAG_AJUSTES_LC_PRES_COMITE) {
            txtAjustes = currentTag.Notes ? currentTag.Notes.trim() : "";
            break;
        }
    }

    // Si el texto del Memo está vacío, se frena el flujo inmediatamente
    if (txtAjustes === "") {
        Session.Prompt("Acceso denegado. Para rechazar la presentación, es obligatorio registrar los ajustes requeridos en las Notas (Memo) del Tag Value '" + NOMBRE_TAG_AJUSTES_LC_PRES_COMITE + "'.", promptOK);
        return;
    }

    // 6. Ejecución
    startScript("DAT_LC Rechazar Pres Comité");
    Session.Output("Procesando rechazo de presentación para el CS: " + csPkg.Name + "...");

    try {
        // 6.1 Cambiar estado del Código de Servicio (USANDO LAS CONSTANTES CORREGIDAS)
        Session.Output("  Actualizando estado a '" + ESTADO_RECHAZO_PRESENTACION_COMITE_LIDER_CLARO + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_RECHAZO_PRESENTACION_COMITE_LIDER_CLARO, 
            NOMBRE_TAG_T_RECHAZO_PRESENTACION_COMITE_LIDER_CLARO, 
            NOMBRE_TAG_U_RECHAZO_PRESENTACION_COMITE_LIDER_CLARO,
            NOMBRE_TAG_C_RECHAZO_PRESENTACION_COMITE_LIDER_CLARO
        );

        // 6.2 Guardar Trigger de Notificación de Rechazo
        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_PRES_LIDER + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_PRES_LIDER, VALOR_TRIGGER_NOTIFICAR_RECHAZO_PRES_LIDER, "");

        Session.Output("  " + CHAR_CHECK + " Proceso de rechazo completado correctamente.");
        endScript();

        Session.Prompt("La presentación ha sido rechazada con éxito. El estado cambió a '" + ESTADO_RECHAZO_PRESENTACION_COMITE_LIDER_CLARO + "' y se notificará al Líder Técnico con los ajustes solicitados.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar el rechazo. Revise la consola para más detalles.", promptOK);
    }
}

main();