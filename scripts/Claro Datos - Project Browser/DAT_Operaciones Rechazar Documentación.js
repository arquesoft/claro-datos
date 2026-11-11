!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_Operaciones Rechazar Documentación
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al equipo de Operaciones rechazar la documentación 
 * exigiendo ajustes. Valida las notas, retrocede el estado y dispara la notificación.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea RECHAZAR la documentación exigiendo ajustes?", promptYESNO);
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

    // 4. Validación de Estado del Código de Servicio (Acepta dos estados)
    var statusCS = getElementTagValue(csPkg.Element, NOMBRE_TAG_ESTADO_CS);
    if (statusCS !== ESTADO_APROBADO_MANUAL_TECNICO && statusCS !== ESTADO_IMPLEMENTACION_NO_EXITOSA) {
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_APROBADO_MANUAL_TECNICO + "' o '" + ESTADO_IMPLEMENTACION_NO_EXITOSA + "' para poder ejecutar esta acción.", promptOK);
        return;
    }

    // 5. Validación del Tag "Ajustes requeridos operaciones en doc" (En las Notas)
    var motivoNotas = "";
    var hasMotivoTag = false;

    for (var i = 0; i < csPkg.Element.TaggedValues.Count; i++) {
        var tv = csPkg.Element.TaggedValues.GetAt(i);
        if (tv.Name === NOMBRE_TAG_AJUSTES_REQ_OP_DOC) {
            hasMotivoTag = true;
            motivoNotas = tv.Notes;
            break;
        }
    }

    if (!hasMotivoTag || motivoNotas == null || motivoNotas.trim() === "") {
        Session.Prompt("Debe diligenciar los motivos en la sección de 'Notas' (Notes) del Tagged Value '" + NOMBRE_TAG_AJUSTES_REQ_OP_DOC + "' antes de continuar.", promptOK);
        return;
    }

    // 6. Ejecución (Start Script)
    startScript("DAT_Operaciones Rechazar Doc");
    Session.Output("Procesando rechazo de documentación para el CS: " + csPkg.Name + "...");

    try {
        // 6.1 Cambiar estado del Código de Servicio a "Ajustes requeridos Documentación por Operaciones"
        Session.Output("  Actualizando estado a '" + ESTADO_AJUSTES_REQUERIDOS_DOC_OPERACIONES + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_AJUSTES_REQUERIDOS_DOC_OPERACIONES, 
            NOMBRE_TAG_T_AJUSTES_REQUERIDOS_DOC_OPERACIONES, 
            NOMBRE_TAG_U_AJUSTES_REQUERIDOS_DOC_OPERACIONES,
            NOMBRE_TAG_C_AJUSTES_REQUERIDOS_DOC_OPERACIONES
        );

        // 6.2 Guardar Trigger de Notificación
        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_AJUSTES_REQ_DOC_OP + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_AJUSTES_REQ_DOC_OP, VALOR_TRIGGER_NOTIFICAR_AJUSTES_REQ_DOC_OP, "");

        Session.Output("  " + CHAR_CHECK + " Proceso completado con éxito.");
        endScript();

        Session.Prompt("La documentación ha sido rechazada por Operaciones. El estado retrocedió a '" + ESTADO_AJUSTES_REQUERIDOS_DOC_OPERACIONES + "' y se activó la notificación al Líder Técnico.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar el rechazo. Revise la consola para más detalles.", promptOK);
    }
}

main();