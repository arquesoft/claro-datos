!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderClaro Aprobar Documentación
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Líder Claro aprobar la documentación de un Código de Servicio,
 * avanzando su estado a "Documentación en revisión de Arquitectura" y disparando el 
 * trigger de notificación correspondiente.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea APROBAR la documentación de este Código de Servicio?", promptYESNO);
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
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_SOLICITADA_REVISION_DOC_LIDER_CLARO + "' para poder ser aprobado.", promptOK);
        return;
    }

    // 5. Ejecución (Start Script)
    startScript("DAT_LC Aprobar Documentación");
    Session.Output("Procesando aprobación de documentación para el CS: " + csPkg.Name + "...");

    try {
        // 5.1 Cambiar estado del Código de Servicio a "Documentación en revisión de Arquitectura"
        Session.Output("  Actualizando estado a '" + ESTADO_DOC_EN_REVISION_ARQUITECTURA + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_DOC_EN_REVISION_ARQUITECTURA, 
            NOMBRE_TAG_T_DOC_EN_REVISION_ARQUITECTURA, 
            NOMBRE_TAG_U_DOC_EN_REVISION_ARQUITECTURA,
            NOMBRE_TAG_C_DOC_EN_REVISION_ARQUITECTURA
        );

        // 5.2 Guardar Trigger de Notificación ("Notificar documentación aprobada Lider claro")
        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_DOC_APROBADA_LC + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_DOC_APROBADA_LC, VALOR_TRIGGER_NOTIFICAR_DOC_APROBADA_LC, "");

        Session.Output("  " + CHAR_CHECK + " Proceso de aprobación de documentación completado con éxito.");
        endScript();

        Session.Prompt("La documentación del Código de Servicio ha sido aprobada. El estado avanzó a '" + ESTADO_DOC_EN_REVISION_ARQUITECTURA + "' y se activó la notificación correspondiente.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar la aprobación. Revise la consola para más detalles.", promptOK);
    }
}

main();