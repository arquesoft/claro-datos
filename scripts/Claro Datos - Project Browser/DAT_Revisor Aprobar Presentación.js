!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_Arquitecto Aprobar solución
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Arquitecto de Datos aprobar la solución de un Código de Servicio,
 * avanzando el estado a "En documentación de Arquitectura" y disparando la 
 * notificación correspondiente.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea APROBAR la solución de este Código de Servicio?", promptYESNO);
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
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_EN_REVISION_ARQUITECTURA + "' para poder ser aprobado.", promptOK);
        return;
    }

    // 5. Ejecución (Start Script)
    startScript("DAT_Arq Aprobar Solución");
    Session.Output("Procesando aprobación de solución para el CS: " + csPkg.Name + "...");

    try {
		
		var isAssigned = autoAssignArchitect(csPkg); 
        if (!isAssigned) {
            Session.Output("  " + CHAR_CROSS + " ERROR CRÍTICO: No se encontró ningún Arquitecto de Datos activo o válido en el repositorio para realizar la asignación automática.");
            endScript();
            
            // Mensaje tipo Prompt para alertar al usuario de inmediato e interrumpir
            Session.Prompt("Error: No se pudo asignar automáticamente un Arquitecto de Datos.\n\nAsegúrese de que existan arquitectos activos con el rol correspondiente en la carpeta de disponibles. El proceso ha sido abortado.", promptOK);
            return;
        }
		var groupName = getGroupNameForServiceCode(csPkg);
		var architect =  getAssignedArchitectFromSC(csPkg);
		addUserByNameToGroup(architect, groupName);
		
        // 5.1 Cambiar estado del Código de Servicio a "En documentación de Arquitectura"
        Session.Output("  Actualizando estado a '" + ESTADO_EN_DOCUMENTACION_ARQUITECTURA + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_EN_DOCUMENTACION_ARQUITECTURA, 
            NOMBRE_TAG_T_EN_DOCUMENTACION_ARQUITECTURA, 
            NOMBRE_TAG_U_EN_DOCUMENTACION_ARQUITECTURA,
            NOMBRE_TAG_C_EN_DOCUMENTACION_ARQUITECTURA
        );

        // 5.2 Guardar Trigger de Notificación ("Notificar presentación aprobada")
        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_PRES_APROBADA + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_PRES_APROBADA, VALOR_TRIGGER_NOTIFICAR_PRES_APROBADA, "");

        Session.Output("  " + CHAR_CHECK + " Proceso de aprobación completado con éxito.");
        endScript();

        Session.Prompt("La solución del Código de Servicio ha sido aprobada. El estado avanzó a '" + ESTADO_EN_DOCUMENTACION_ARQUITECTURA + "' y se activó la notificación correspondiente.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar la aprobación. Revise la consola para más detalles.", promptOK);
    }
}

main();