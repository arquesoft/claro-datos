!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_Arquitecto Rechazar solución
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Arquitecto de Datos rechazar definitivamente la solución 
 * de un Código de Servicio. Valida que se hayan documentado los motivos en las notas, 
 * avanza el estado a "Presentación rechazada" y dispara la notificación correspondiente.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea RECHAZAR la solución de este Código de Servicio?", promptYESNO);
    if (userConfirmation !== resultYes) {
        return;
    }

    // 2. Validación de Rol del ejecutante (Arquitecto de Datos)
    if (!isUserInGroupByName(GRUPO_REVISOR_PRESENTACION)) {
        Session.Prompt("Acceso denegado. Solo los usuarios con rol '" + GRUPO_REVISOR_PRESENTACION + "' pueden ejecutar esta acción.", promptOK);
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
    if (statusCS !== ESTADO_EN_REVISION_ARQUITECTURA) {
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_EN_REVISION_ARQUITECTURA + "' para poder ser rechazado.", promptOK);
        return;
    }

    // 5. Validación de Notas con los motivos de rechazo
    var ajustesNotes = TVGetElementTaggedValueNotes(csPkg.Element, NOMBRE_TAG_AJUSTES_ARQ_PRES_COMITE, "");
    if (ajustesNotes == null || ajustesNotes.trim() === "") {
        Session.Prompt("Debe diligenciar los motivos del rechazo en la sección de NOTAS del Tagged Value '" + NOMBRE_TAG_AJUSTES_ARQ_PRES_COMITE + "' antes de continuar.", promptOK);
        return;
    }

    // 6. Ejecución (Start Script)
    startScript("DAT_Arq Rechazar Solución");
    Session.Output("Procesando rechazo de solución para el CS: " + csPkg.Name + "...");

    try {
        // 6.1 Cambiar estado del Código de Servicio a "Presentación rechazada"
        Session.Output("  Actualizando estado a '" + ESTADO_PRESENTACION_RECHAZADA + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_PRESENTACION_RECHAZADA, 
            NOMBRE_TAG_T_PRESENTACION_RECHAZADA, 
            NOMBRE_TAG_U_PRESENTACION_RECHAZADA,
            NOMBRE_TAG_C_PRESENTACION_RECHAZADA
        );

        // 6.2 Guardar Trigger de Notificación ("Notificar Lider Técnico rechazo solución")
        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_SOLUCION + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_SOLUCION, VALOR_TRIGGER_NOTIFICAR_RECHAZO_SOLUCION, "");

        Session.Output("  " + CHAR_CHECK + " Proceso de rechazo completado con éxito.");
        endScript();

        Session.Prompt("La solución del Código de Servicio ha sido rechazada. El estado cambió a '" + ESTADO_PRESENTACION_RECHAZADA + "' y se activó la notificación correspondiente para el Líder Técnico.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar el rechazo. Revise la consola para más detalles.", promptOK);
    }
}

main();