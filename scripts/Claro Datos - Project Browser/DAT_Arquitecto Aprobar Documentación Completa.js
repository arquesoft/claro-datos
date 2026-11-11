!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_Arquitecto Aprobar Documentación
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Arquitecto de Datos aprobar la documentación de un 
 * Código de Servicio, avanzando su estado y disparando los triggers de 
 * notificación correspondientes (arquitecto1 y arquitecto2).
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea APROBAR la documentación de este Código de Servicio?", promptYESNO);
    if (userConfirmation !== resultYes) {
        return;
    }

    // 2. Validación de Rol del ejecutante (Arquitecto de Datos)
    if (!isUserInGroupByName(GRUPO_ARQUITECTO_DATOS)) {
        Session.Prompt("Acceso denegado. Solo los usuarios con rol '" + GRUPO_ARQUITECTO_DATOS + "' pueden ejecutar esta acción.", promptOK);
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
    if (statusCS !== ESTADO_DOC_EN_REVISION_ARQUITECTURA) {
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_DOC_EN_REVISION_ARQUITECTURA + "' para poder ser aprobado.", promptOK);
        return;
    }

    // 5. Ejecución (Start Script)
    startScript("DAT_Arq Aprobar Documentación");
    Session.Output("Procesando aprobación de documentación de arquitectura para el CS: " + csPkg.Name + "...");

    try {
        // 5.1 Cambiar estado del Código de Servicio a "Documentación de arquitectura aprobada arquitecto"
        Session.Output("  Actualizando estado a '" + ESTADO_DOC_ARQUITECTURA_APROBADA_ARQUITECTO + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_DOC_ARQUITECTURA_APROBADA_ARQUITECTO, 
            NOMBRE_TAG_T_DOC_ARQUITECTURA_APROBADA_ARQUITECTO, 
            NOMBRE_TAG_U_DOC_ARQUITECTURA_APROBADA_ARQUITECTO,
            NOMBRE_TAG_C_DOC_ARQUITECTURA_APROBADA_ARQUITECTO
        );
		var groupName = getGroupNameForServiceCode(csPkg);
		addUsersByGroupNameToGroup(GRUPO_LIDER_ARQUITECTURA, groupName);

        // 5.2 Guardar Triggers de Notificación (Arquitecto 1 y Arquitecto 2)
        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_DOC_ARQ_APROB_ARQUITECTO1 + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_DOC_ARQ_APROB_ARQUITECTO1, VALOR_TRIGGER_NOTIFICAR_DOC_ARQ_APROB_ARQUITECTO1, "");

        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_DOC_ARQ_APROB_ARQUITECTO2 + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_DOC_ARQ_APROB_ARQUITECTO2, VALOR_TRIGGER_NOTIFICAR_DOC_ARQ_APROB_ARQUITECTO2, "");

        Session.Output("  " + CHAR_CHECK + " Proceso de aprobación de documentación completado con éxito.");
        endScript();

        Session.Prompt("La documentación ha sido aprobada. El estado avanzó a '" + ESTADO_DOC_ARQUITECTURA_APROBADA_ARQUITECTO + "' y se activaron las notificaciones correspondientes.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar la aprobación. Revise la consola para más detalles.", promptOK);
    }
}

main();