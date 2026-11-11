!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderTecnico Solicitar revisión Documentación a Lider Claro
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Líder Técnico solicitar la revisión de la documentación
 * al Líder Claro, avanzando el estado y disparando la notificación correspondiente.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea SOLICITAR LA REVISIÓN de la documentación de este Código de Servicio al Líder Claro?", promptYESNO);
    if (userConfirmation !== resultYes) {
        return;
    }

    // 2. Validación de Rol del ejecutante (Líder Técnico)
    if (!isUserInGroupByName(GRUPO_LIDER_TECNICO)) {
        Session.Prompt("Acceso denegado. Solo los usuarios con rol '" + GRUPO_LIDER_TECNICO + "' pueden ejecutar esta acción.", promptOK);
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

    // 4. Validación de Estado del Código de Servicio (Múltiples estados permitidos)
    var statusCS = getElementTagValue(csPkg.Element, NOMBRE_TAG_ESTADO_CS);
    if (statusCS !== ESTADO_EN_DOCUMENTACION_ARQUITECTURA &&
        statusCS !== ESTADO_DOC_RECHAZADA_LIDER_CLARO &&
        statusCS !== ESTADO_RECHAZO_REITERADO_DOC_ARQUITECTURA &&
        statusCS !== ESTADO_RECHAZO_DOC_ARQUITECTURA &&
        statusCS !== ESTADO_AJUSTES_REQUERIDOS_DOC_OPERACIONES) {
        
        Session.Prompt("El Código de Servicio no se encuentra en un estado válido para solicitar la revisión de la documentación al Líder Claro.", promptOK);
        return;
    }

    // 5. Ejecución (Start Script)
    startScript("DAT_LT Sol Rev Doc Lider Claro");
    Session.Output("Procesando solicitud de revisión para el CS: " + csPkg.Name + "...");

    try {
        // 5.1 Cambiar estado del Código de Servicio a "Solicitada revisión documentación Líder Claro"
        Session.Output("  Actualizando estado a '" + ESTADO_SOLICITADA_REVISION_DOC_LIDER_CLARO + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_SOLICITADA_REVISION_DOC_LIDER_CLARO, 
            NOMBRE_TAG_T_SOLICITADA_REVISION_DOC_LIDER_CLARO, 
            NOMBRE_TAG_U_SOLICITADA_REVISION_DOC_LIDER_CLARO,
            NOMBRE_TAG_C_SOLICITADA_REVISION_DOC_LIDER_CLARO
        );

        // 5.2 Guardar Trigger de Notificación ("Notificar solicitud revisión a Lider claro")
        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_SOLICITUD_REV_DOC_LC + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_SOLICITUD_REV_DOC_LC, VALOR_TRIGGER_NOTIFICAR_SOLICITUD_REV_DOC_LC, "");

        Session.Output("  " + CHAR_CHECK + " Proceso completado con éxito.");
        endScript();

        Session.Prompt("La solicitud de revisión ha sido enviada. El estado avanzó a '" + ESTADO_SOLICITADA_REVISION_DOC_LIDER_CLARO + "' y se activó la notificación correspondiente para el Líder Claro.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar la solicitud. Revise la consola para más detalles.", promptOK);
    }
}

main();