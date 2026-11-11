!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderClaro Rechazar Documentación
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Líder Claro rechazar la documentación de un Código de Servicio.
 * Valida que se hayan diligenciado las notas de rechazo, retrocede el estado a 
 * "Documentación rechazada Líder Claro" y dispara la notificación correspondiente.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea RECHAZAR la documentación de este Código de Servicio?", promptYESNO);
    if (userConfirmation !== resultYes) {
        return;
    }

    // 2. Validación de Rol del ejecutante (Líder Claro)
    if (!isUserInGroupByName(GRUPO_LIDER_CLARO)) {
        Session.Prompt("Acceso denegado. Solo los usuarios con rol '" + GRUPO_LIDER_CLARO + "' pueden ejecutar esta acción.", promptOK);
        return;
    }

    // 3. Validación de Contexto (Paquete seleccionado en el Project Browser)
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
    if (statusCS !== ESTADO_SOLICITADA_REVISION_DOC_LIDER_CLARO) {
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_SOLICITADA_REVISION_DOC_LIDER_CLARO + "' para poder ser rechazado.", promptOK);
        return;
    }

    // 5. Validación de Notas con los motivos de rechazo
    var ajustesNotes = TVGetElementTaggedValueNotes(csPkg.Element, NOMBRE_TAG_AJUSTES_LC_DOCUMENTACION, "");
    if (ajustesNotes == null || ajustesNotes.trim() === "") {
        Session.Prompt("Debe diligenciar los motivos del rechazo en la sección de NOTAS del Tagged Value '" + NOMBRE_TAG_AJUSTES_LC_DOCUMENTACION + "' antes de continuar.", promptOK);
        return;
    }

    // 6. Ejecución (Start Script)
    startScript("DAT_LC Rechazar Documentación");
    Session.Output("Procesando rechazo de documentación para el CS: " + csPkg.Name + "...");

    try {
        // 6.1 Cambiar estado del Código de Servicio a "Documentación rechazada Líder Claro"
        Session.Output("  Actualizando estado a '" + ESTADO_DOC_RECHAZADA_LIDER_CLARO + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_DOC_RECHAZADA_LIDER_CLARO, 
            NOMBRE_TAG_T_DOC_RECHAZADA_LIDER_CLARO, 
            NOMBRE_TAG_U_DOC_RECHAZADA_LIDER_CLARO,
            NOMBRE_TAG_C_DOC_RECHAZADA_LIDER_CLARO
        );

        // 6.2 Guardar Trigger de Notificación ("Notificar doc rechazada líder claro")
        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_DOC_RECHAZADA_LC + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_DOC_RECHAZADA_LC, VALOR_TRIGGER_NOTIFICAR_DOC_RECHAZADA_LC, "");

        Session.Output("  " + CHAR_CHECK + " Proceso de rechazo completado con éxito.");
        endScript();

        Session.Prompt("La documentación ha sido rechazada. El estado retrocedió a '" + ESTADO_DOC_RECHAZADA_LIDER_CLARO + "' y se activó la notificación correspondiente para el Líder Técnico.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar el rechazo. Revise la consola para más detalles.", promptOK);
    }
}

main();