!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderClaro Aprobar para presentación Comité
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Líder Claro aprobar el documento de presentación,
 * lo que dispara la asignación automática del Arquitecto de Datos. Si no se
 * encuentra ningún arquitecto disponible, el proceso se aborta.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea APROBAR este Código de Servicio para la presentación ante el Comité?", promptYESNO);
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
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_EN_REVISION_LIDER_CLARO + "' para poder ser aprobado.", promptOK);
        return;
    }

    // 5. Ejecución (Start Script)
    startScript("DAT_LC Aprobar Pres Comité");
    Session.Output("Procesando aprobación de presentación para el CS: " + csPkg.Name + "...");

    try {
        // 5.1 Asignación automática del Arquitecto de Datos con validación de éxito
        Session.Output("  Ejecutando asignación automática de Arquitecto...");
        //var isAssigned = autoAssignArchitect(csPkg); //Eliminado por solicitud de Claro. Se reemplaza por asignacion al grupo de los Revisores
		var groupName = getGroupNameForServiceCode(csPkg);
		addUsersByGroupNameToGroup(GRUPO_REVISOR_PRESENTACION, groupName);

        // 5.2 Cambiar estado del Código de Servicio a "En revisión Arquitectura"
        Session.Output("  Actualizando estado a '" + ESTADO_EN_REVISION_ARQUITECTURA + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_EN_REVISION_ARQUITECTURA, 
            NOMBRE_TAG_T_EN_REVISION_ARQUITECTURA, 
            NOMBRE_TAG_U_EN_REVISION_ARQUITECTURA,
            NOMBRE_TAG_C_EN_REVISION_ARQUITECTURA
        );

        // 5.3 Guardar Trigger de Notificación
        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_APROB_PRES_LIDER + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_APROB_PRES_LIDER, VALOR_TRIGGER_NOTIFICAR_APROB_PRES_LIDER, "");

        Session.Output("  " + CHAR_CHECK + " Proceso de aprobación completado con éxito.");
        endScript();

        Session.Prompt("El Código de Servicio ha sido aprobado. Se asignó el Arquitecto de Datos, el estado avanzó a '" + ESTADO_EN_REVISION_ARQUITECTURA + "' y se activó la notificación correspondiente.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar la aprobación. Revise la consola para más detalles.", promptOK);
    }
}

main();