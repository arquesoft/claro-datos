!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_Operaciones Aprobar Manual Técnico
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al equipo de Operaciones aprobar el Manual Técnico 
 * de un Código de Servicio, avanzando su estado a "Aprobado Manual Técnico" 
 * y disparando el trigger de notificación correspondiente.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea APROBAR el Manual Técnico de este Código de Servicio?", promptYESNO);
    if (userConfirmation !== resultYes) {
        return;
    }

    // 2. Validación de Rol del ejecutante (Operaciones)
    if (!isUserInGroupByName(GRUPO_OPERACIONES)) {
        Session.Prompt("Acceso denegado. Solo los usuarios con rol '" + GRUPO_OPERACIONES + "' pueden ejecutar esta acción.", promptOK);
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
    if (statusCS !== ESTADO_DOC_ARQUITECTURA_APROBADA_LIDER_ARQ
	 && statusCS !== ESTADO_MANUAL_TECNICO_CORREGIDO) {
        Session.Prompt("El Código de Servicio debe estar en el estado correcto para poder ser aprobado por Operaciones.", promptOK);
        return;
    }

    // 5. Ejecución (Start Script)
    startScript("DAT_Operaciones Aprobar Manual");
    Session.Output("Procesando aprobación del Manual Técnico para el CS: " + csPkg.Name + "...");

    try {
        // 5.1 Cambiar estado del Código de Servicio a "Aprobado Manual Técnico"
        Session.Output("  Actualizando estado a '" + ESTADO_APROBADO_MANUAL_TECNICO + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_APROBADO_MANUAL_TECNICO, 
            NOMBRE_TAG_T_APROBADO_MANUAL_TECNICO, 
            NOMBRE_TAG_U_APROBADO_MANUAL_TECNICO,
            NOMBRE_TAG_C_APROBADO_MANUAL_TECNICO
        );

        // 5.2 Guardar Trigger de Notificación ("Notificar aprobación manual técnico")
        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_APROB_MANUAL_TEC + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_APROB_MANUAL_TEC, VALOR_TRIGGER_NOTIFICAR_APROB_MANUAL_TEC, "");

        Session.Output("  " + CHAR_CHECK + " Proceso de aprobación completado con éxito.");
        endScript();

        Session.Prompt("El Manual Técnico ha sido aprobado. El estado avanzó a '" + ESTADO_APROBADO_MANUAL_TECNICO + "' y se activó la notificación correspondiente.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar la aprobación. Revise la consola para más detalles.", promptOK);
    }
}

main();