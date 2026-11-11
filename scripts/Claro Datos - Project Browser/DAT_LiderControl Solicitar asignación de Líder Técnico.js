!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderControl Solicitar asignación de Líder Técnico
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Líder de Control solicitar la asignación de un 
 * Líder Técnico validando el estado del CS y el rol del usuario asignado en la Fase.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea solicitar la asignación del Líder Técnico para este Código de Servicio?", promptYESNO);
    if (userConfirmation !== resultYes) {
        return;
    }

    // 2. Validación de Rol del ejecutante
    if (!isUserInGroupByName(GRUPO_LIDER_CONTROL)) {
        Session.Prompt("Acceso denegado. Solo los usuarios con rol '" + GRUPO_LIDER_CONTROL + "' pueden ejecutar esta acción.", promptOK);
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
    if (statusCS !== ESTADO_CREADO) {
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_CREADO + "' para realizar esta solicitud.", promptOK);
        return;
    }

    // 5. Validación de la Fase Padre y el Tag 'Líder Claro'
    var phasePkg = Repository.GetPackageByID(csPkg.ParentID);
    if (!phasePkg || phasePkg.Element.Stereotype !== "Fase") {
        Session.Prompt("El Código de Servicio no se encuentra dentro de una Fase válida.", promptOK);
        return;
    }

    var liderClaroName = getElementTagValue(phasePkg.Element, NOMBRE_TAG_LIDER_CLARO);
    if (liderClaroName === "") {
        Session.Prompt("La Fase no tiene asignado ningún valor en el tag '" + NOMBRE_TAG_LIDER_CLARO + "'. Por favor asigne el nombre del líder antes de continuar.", promptOK);
        return;
    }

    // 6. Validación de pertenencia al grupo 'Líder Claro'
    if (!isUserFullNameInGroup(liderClaroName, GRUPO_LIDER_CLARO)) {
        Session.Prompt("Error de asignación: El usuario '" + liderClaroName + "' ingresado en la Fase NO pertenece al grupo de seguridad '" + GRUPO_LIDER_CLARO + "'. No se puede continuar.", promptOK);
        return;
    }

    // 7. Ejecución (Start Script)
    startScript("DAT_LiderControl Solicitar asignación LT");
    Session.Output("Solicitando asignación de Líder Técnico para el CS: " + csPkg.Name + "...");

    try {
        // 7.1 Cambiar estado del Código de Servicio y registrar auditoría
        Session.Output("  Actualizando estado a '" + ESTADO_ASIGNACION_LIDER_TECNICO_SOLICITADA + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_ASIGNACION_LIDER_TECNICO_SOLICITADA, 
            NOMBRE_TAG_T_ASIGNACION_LIDER_TECNICO_SOLICITADA, 
            NOMBRE_TAG_U_ASIGNACION_LIDER_TECNICO_SOLICITADA,
            NOMBRE_TAG_C_ASIGNACION_LIDER_TECNICO_SOLICITADA
        );

        // 7.2 Guardar Trigger de Notificación
        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_SOLICITAR_ASIG_LIDER_TECNICO + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_SOLICITAR_ASIG_LIDER_TECNICO, VALOR_TRIGGER_SOLICITAR_ASIG_LIDER_TECNICO, "");
		
		//7.3 Agregar al lider tecnico al grupo de seguridad
		var groupName = getGroupNameForServiceCode(csPkg);
		addUserByNameToGroup(liderClaroName, groupName);

        Session.Output("  " + CHAR_CHECK + " Solicitud procesada correctamente.");
        endScript();

        Session.Prompt("La solicitud de asignación de Líder Técnico se ha enviado con éxito.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar la solicitud. Revise la consola para más detalles.", promptOK);
    }
}

main();