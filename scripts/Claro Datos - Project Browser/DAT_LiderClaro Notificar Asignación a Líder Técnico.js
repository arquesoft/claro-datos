!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderClaro Notificar Asignación a Líder Técnico
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Líder Claro confirmar la asignación del Líder Técnico 
 * (previamente solicitada), avanzando el estado a "En diseño presentación" y 
 * activando el trigger de notificación.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea confirmar la asignación del Líder Técnico y avanzar el estado del Código de Servicio?", promptYESNO);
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

    // 4. Validación de Estado del Código de Servicio (Debe estar la solicitud pendiente)
    var statusCS = getElementTagValue(csPkg.Element, NOMBRE_TAG_ESTADO_CS);
    if (statusCS !== ESTADO_ASIGNACION_LIDER_TECNICO_SOLICITADA) {
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_ASIGNACION_LIDER_TECNICO_SOLICITADA + "' para realizar esta acción.", promptOK);
        return;
    }

    // 5. Ubicar la Fase y la Épica para validar los tags
    var phasePkg = Repository.GetPackageByID(csPkg.ParentID);
    if (!phasePkg || phasePkg.Element.Stereotype !== "Fase") {
        Session.Prompt("Error de jerarquía: El Código de Servicio no se encuentra dentro de una Fase válida.", promptOK);
        return;
    }

    var epicPkg = Repository.GetPackageByID(phasePkg.ParentID);
    if (!epicPkg || epicPkg.Element.Stereotype !== "Épica") {
        Session.Prompt("Error de jerarquía: La Fase no se encuentra dentro de una Épica válida.", promptOK);
        return;
    }

    // 6. Validar tags en la Épica y pertenencia al grupo de seguridad
    var ltName = getElementTagValue(epicPkg.Element, NOMBRE_TAG_LIDER_TECNICO_NOMBRE);
    var ltEmail = getElementTagValue(epicPkg.Element, NOMBRE_TAG_LIDER_TECNICO_EMAIL); // Validamos también el correo ya que el trigger lo necesitará

    if (ltName === "" || ltEmail === "") {
        Session.Prompt("Faltan datos requeridos. Asegúrese de que ha diligenciado los tags '" + NOMBRE_TAG_LIDER_TECNICO_NOMBRE + "' y '" + NOMBRE_TAG_LIDER_TECNICO_EMAIL + "' en la Épica.", promptOK);
        return;
    }

    if (!isUserFullNameInGroup(ltName, GRUPO_LIDER_TECNICO)) {
        Session.Prompt("Error de asignación: El usuario '" + ltName + "' que asignó como Líder Técnico NO pertenece al grupo de seguridad '" + GRUPO_LIDER_TECNICO + "'. Por favor, asigne un usuario válido antes de continuar.", promptOK);
        return;
    }

    // 7. Ejecución (Start Script)
    startScript("DAT_LiderClaro Notificar asig LT");
    Session.Output("Confirmando asignación del Líder Técnico '" + ltName + "' para el CS: " + csPkg.Name + "...");

    try {
        // 7.1 Cambiar estado del Código de Servicio a "En diseño presentación"
        Session.Output("  Actualizando estado a '" + ESTADO_EN_DISENO_PRESENTACION + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_EN_DISENO_PRESENTACION, 
            NOMBRE_TAG_T_EN_DISENO_PRESENTACION, 
            NOMBRE_TAG_U_EN_DISENO_PRESENTACION,
            NOMBRE_TAG_C_EN_DISENO_PRESENTACION
        );

        // 7.2 Guardar Trigger de Notificación
        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_LIDER_TECNICO_ASIG + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_LIDER_TECNICO_ASIG, VALOR_TRIGGER_NOTIFICAR_LIDER_TECNICO_ASIG, "");
		
		//7.3 Agregar al lider tecnico al grupo de seguridad
		var groupName = getGroupNameForServiceCode(csPkg);
		addUserByNameToGroup(ltName, groupName);

        Session.Output("  " + CHAR_CHECK + " Proceso completado exitosamente.");
        endScript();

        Session.Prompt("La asignación se ha confirmado exitosamente y el Código de Servicio ha avanzado a '" + ESTADO_EN_DISENO_PRESENTACION + "'. Se notificará al Líder Técnico.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar la confirmación. Revise la consola para más detalles.", promptOK);
    }
}

main();