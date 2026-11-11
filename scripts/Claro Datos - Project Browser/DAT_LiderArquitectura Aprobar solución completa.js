!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderArquitectura Aprobar solución completa
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Líder de Arquitectura aprobar la solución completa 
 * de un Código de Servicio, avanzando su estado a "Documentación de arquitectura 
 * aprobada Líder Arquitectura" y disparando el trigger de notificación correspondiente.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea APROBAR la solución completa de este Código de Servicio?", promptYESNO);
    if (userConfirmation !== resultYes) {
        return;
    }

    // 2. Validación de Rol del ejecutante (Líder de Arquitectura)
    if (!isUserInGroupByName(GRUPO_LIDER_ARQUITECTURA)) {
        Session.Prompt("Acceso denegado. Solo los usuarios con rol '" + GRUPO_LIDER_ARQUITECTURA + "' pueden ejecutar esta acción.", promptOK);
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
    if (statusCS !== ESTADO_DOC_ARQUITECTURA_APROBADA_ARQUITECTO) {
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_DOC_ARQUITECTURA_APROBADA_ARQUITECTO + "' para poder ser aprobado por el Líder de Arquitectura.", promptOK);
        return;
    }

    // 5. Ejecución (Start Script)
    startScript("DAT_LiderArq Aprobar Solucion");
    Session.Output("Procesando aprobación de la solución completa para el CS: " + csPkg.Name + "...");

    try {
        // 5.1 Cambiar estado del Código de Servicio a "Documentación de arquitectura aprobada Líder Arquitectura"
        Session.Output("  Actualizando estado a '" + ESTADO_DOC_ARQUITECTURA_APROBADA_LIDER_ARQ + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_DOC_ARQUITECTURA_APROBADA_LIDER_ARQ, 
            NOMBRE_TAG_T_DOC_ARQUITECTURA_APROBADA_LIDER_ARQ, 
            NOMBRE_TAG_U_DOC_ARQUITECTURA_APROBADA_LIDER_ARQ,
            NOMBRE_TAG_C_DOC_ARQUITECTURA_APROBADA_LIDER_ARQ
        );
		
		var groupName = getGroupNameForServiceCode(csPkg);
		addUsersByGroupNameToGroup(GRUPO_OPERACIONES, groupName);

        // 5.2 Guardar Trigger de Notificación ("Notificar Documentación de arquitectura aprobada Líder Arq")
        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_DOC_ARQ_APROB_LIDER_ARQ + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_DOC_ARQ_APROB_LIDER_ARQ, VALOR_TRIGGER_NOTIFICAR_DOC_ARQ_APROB_LIDER_ARQ, "");

        Session.Output("  " + CHAR_CHECK + " Proceso de aprobación completado con éxito.");
        endScript();

        Session.Prompt("La solución completa ha sido aprobada. El estado avanzó a '" + ESTADO_DOC_ARQUITECTURA_APROBADA_LIDER_ARQ + "' y se activó la notificación a Operaciones.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar la aprobación. Revise la consola para más detalles.", promptOK);
    }
}

main();