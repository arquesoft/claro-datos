!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderTecnico Solicitar Revisión a Líder Claro
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Líder Técnico enviar el Código de Servicio a revisión
 * por parte del Líder Claro, cambiando su estado y activando el trigger de notificación.
 * Si la presentación ya fue aprobada antes por el Líder Claro (contador
 * "En revisión Arquitectura" >= 1), se omite el Líder Claro y se envía directamente
 * a los Revisores de Presentación, igual que si el Líder Claro la hubiera aprobado.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea solicitar la revisión del documento al Líder Claro?", promptYESNO);
    if (userConfirmation !== resultYes) {
        return;
    }

    // 2. Validación de Rol del ejecutante (Líder Técnico)
    if (!isUserInGroupByName(GRUPO_LIDER_TECNICO)) {
        Session.Prompt("Acceso denegado. Solo los usuarios con rol '" + GRUPO_LIDER_TECNICO + "' pueden ejecutar esta acción.", promptOK);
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

	// 4. Validación de Estado del Código de Servicio (Múltiples estados permitidos)
    var statusCS = getElementTagValue(csPkg.Element, NOMBRE_TAG_ESTADO_CS);
    if (statusCS !== ESTADO_EN_DISENO_PRESENTACION &&
        statusCS !== ESTADO_PRESENTACION_PENDIENTE_AJUSTES &&
	    statusCS !== ESTADO_PRESENTACION_RECHAZADA &&
        statusCS !== ESTADO_RECHAZO_PRESENTACION_COMITE_LIDER_CLARO) {
        
        Session.Prompt("El Código de Servicio no se encuentra en un estado válido para solicitar la revisión al Líder Claro.", promptOK);
        return;
    }

    // 5. Ubicar la Fase (Paquete Padre) para validar al Líder Claro
    var phasePkg = Repository.GetPackageByID(csPkg.ParentID);
    if (!phasePkg || phasePkg.Element.Stereotype !== "Fase") {
        Session.Prompt("Error de jerarquía: El Código de Servicio no se encuentra dentro de una Fase válida.", promptOK);
        return;
    }

    // 6. Validar tag del Líder Claro en la Fase y su pertenencia al grupo de seguridad
    var lcName = getElementTagValue(phasePkg.Element, NOMBRE_TAG_LIDER_CLARO);
    
    if (lcName === "") {
        Session.Prompt("Faltan datos requeridos. Asegúrese de que la Fase tenga diligenciado el tag '" + NOMBRE_TAG_LIDER_CLARO + "'.", promptOK);
        return;
    }

    if (!isUserFullNameInGroup(lcName, GRUPO_LIDER_CLARO)) {
        Session.Prompt("Error de asignación: El usuario '" + lcName + "' registrado como Líder Claro en la Fase NO pertenece al grupo de seguridad '" + GRUPO_LIDER_CLARO + "'. No se puede continuar.", promptOK);
        return;
    }

    // 7. ¿Ya fue aprobada antes por el Líder Claro? (contador "En revisión Arquitectura" >= 1)
    var countRevArq = parseInt(getElementTagValue(csPkg.Element, NOMBRE_TAG_C_EN_REVISION_ARQUITECTURA), 10);
    var alreadyApprovedByLC = !isNaN(countRevArq) && countRevArq >= 1;

    // 8. Ejecución (Start Script)
    startScript("DAT_LT Solicitar Rev Líder Claro");

    try {
        if (alreadyApprovedByLC) {
            // 8A. Segunda revisión: se omite el Líder Claro y se envía directo a los Revisores de Presentación
            Session.Output("La presentación del CS " + csPkg.Name + " ya fue aprobada por el Líder Claro (" + countRevArq + " vez/veces en revisión de Arquitectura). Se envía directamente a los Revisores de Presentación...");

            // 8A.1 Asegurar que los Revisores de Presentación estén en el grupo del CS
            var groupName = getGroupNameForServiceCode(csPkg);
            Session.Output("  Agregando usuarios de '" + GRUPO_REVISOR_PRESENTACION + "' al grupo '" + groupName + "'...");
            addUsersByGroupNameToGroup(GRUPO_REVISOR_PRESENTACION, groupName);

            // 8A.2 Cambiar estado del Código de Servicio a "En revisión Arquitectura"
            Session.Output("  Actualizando estado a '" + ESTADO_EN_REVISION_ARQUITECTURA + "'...");
            changeServiceCodeStatus(
                csPkg,
                ESTADO_EN_REVISION_ARQUITECTURA,
                NOMBRE_TAG_T_EN_REVISION_ARQUITECTURA,
                NOMBRE_TAG_U_EN_REVISION_ARQUITECTURA,
                NOMBRE_TAG_C_EN_REVISION_ARQUITECTURA
            );

            // 8A.3 Guardar Trigger de Notificación a los Revisores (el mismo que activa la aprobación del Líder Claro)
            Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_APROB_PRES_LIDER + "...");
            updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_APROB_PRES_LIDER, VALOR_TRIGGER_NOTIFICAR_APROB_PRES_LIDER, "");

            Session.Output("  " + CHAR_CHECK + " Proceso completado exitosamente.");
            endScript();

            Session.Prompt("Esta presentación ya había sido aprobada por el Líder Claro, así que se envió directamente a los Revisores de Presentación. El estado cambió a '" + ESTADO_EN_REVISION_ARQUITECTURA + "'.", promptOK);

        } else {
            // 8B. Primera revisión: se envía al Líder Claro
            Session.Output("Procesando solicitud de revisión al Líder Claro '" + lcName + "' para el CS: " + csPkg.Name + "...");

            // 8B.1 Cambiar estado del Código de Servicio a "En Revisión Líder Claro"
            Session.Output("  Actualizando estado a '" + ESTADO_EN_REVISION_LIDER_CLARO + "'...");
            changeServiceCodeStatus(
                csPkg, 
                ESTADO_EN_REVISION_LIDER_CLARO, 
                NOMBRE_TAG_T_EN_REVISION_LIDER_CLARO, 
                NOMBRE_TAG_U_EN_REVISION_LIDER_CLARO,
                NOMBRE_TAG_C_EN_REVISION_LIDER_CLARO
            );

            // 8B.2 Guardar Trigger de Notificación
            Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_SOLICITAR_REVISION_LIDER_CLARO + "...");
            updateTag(csPkg.Element, NOMBRE_TRIGGER_SOLICITAR_REVISION_LIDER_CLARO, VALOR_TRIGGER_SOLICITAR_REVISION_LIDER_CLARO, "");

            Session.Output("  " + CHAR_CHECK + " Proceso completado exitosamente.");
            endScript();

            Session.Prompt("La solicitud de revisión se ha enviado con éxito. El estado cambió a '" + ESTADO_EN_REVISION_LIDER_CLARO + "' y se notificará al Líder Claro.", promptOK);
        }

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar la solicitud de revisión. Revise la consola para más detalles.", promptOK);
    }
}

main();