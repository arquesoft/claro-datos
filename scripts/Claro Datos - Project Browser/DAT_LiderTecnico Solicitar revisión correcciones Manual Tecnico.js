!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderTecnico Solicitar revisión de correcciones a Manual Tecnico
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Líder Técnico indicar que ha corregido el Manual Técnico 
 * luego de un rechazo (normal o reiterado) y enviarlo nuevamente a revisión.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea solicitar la revisión de las correcciones del Manual Técnico?", promptYESNO);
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

    // 4. Validación de Estado del Código de Servicio (Acepta rechazo normal y reiterado)
    var statusCS = getElementTagValue(csPkg.Element, NOMBRE_TAG_ESTADO_CS);
    if (statusCS !== ESTADO_RECHAZO_MANUAL_TECNICO && statusCS !== ESTADO_RECHAZO_REITERADO_MANUAL_TECNICO) {
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_RECHAZO_MANUAL_TECNICO + "' o '" + ESTADO_RECHAZO_REITERADO_MANUAL_TECNICO + "' para ejecutar esta acción.", promptOK);
        return;
    }

    // 5. Ejecución (Start Script)
    startScript("DAT_LT Sol Rev Correc MT");
    Session.Output("Procesando solicitud de revisión de correcciones para el CS: " + csPkg.Name + "...");

    try {
        // 5.1 Cambiar estado del Código de Servicio a "Manual Técnico Corregido"
        Session.Output("  Actualizando estado a '" + ESTADO_MANUAL_TECNICO_CORREGIDO + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_MANUAL_TECNICO_CORREGIDO, 
            NOMBRE_TAG_T_MANUAL_TECNICO_CORREGIDO, 
            NOMBRE_TAG_U_MANUAL_TECNICO_CORREGIDO,
            NOMBRE_TAG_C_MANUAL_TECNICO_CORREGIDO
        );

        // 5.2 Guardar Trigger de Notificación
        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_CORRECCIONES_MT + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_CORRECCIONES_MT, VALOR_TRIGGER_NOTIFICAR_CORRECCIONES_MT, "");

        Session.Output("  " + CHAR_CHECK + " Proceso completado con éxito.");
        endScript();

        Session.Prompt("La solicitud de revisión ha sido enviada. El estado avanzó a '" + ESTADO_MANUAL_TECNICO_CORREGIDO + "' y se activó la notificación para el equipo de Operaciones.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar la solicitud. Revise la consola para más detalles.", promptOK);
    }
}

main();