!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_Operaciones Notificar PAP exitoso
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al equipo de Operaciones marcar la implementación (Paso a Producción)
 * de un Código de Servicio como exitosa, avanzando su estado y disparando la 
 * notificación correspondiente al Líder Técnico.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea marcar la implementación de este Código de Servicio como EXITOSA?", promptYESNO);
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

    // 4. Validación de Estado del Código de Servicio (Acepta dos estados previos)
    var statusCS = getElementTagValue(csPkg.Element, NOMBRE_TAG_ESTADO_CS);
    if (statusCS !== ESTADO_APROBADO_MANUAL_TECNICO && statusCS !== ESTADO_IMPLEMENTACION_NO_EXITOSA) {
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_APROBADO_MANUAL_TECNICO + "' o '" + ESTADO_IMPLEMENTACION_NO_EXITOSA + "' para poder ejecutar esta acción.", promptOK);
        return;
    }

    // 5. Ejecución (Start Script)
    startScript("DAT_Operaciones PAP Exitoso");
    Session.Output("Procesando marcación de implementación exitosa para el CS: " + csPkg.Name + "...");

    try {
        // 5.1 Cambiar estado del Código de Servicio a "Implementación exitosa"
        Session.Output("  Actualizando estado a '" + ESTADO_IMPLEMENTACION_EXITOSA + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_IMPLEMENTACION_EXITOSA, 
            NOMBRE_TAG_T_IMPLEMENTACION_EXITOSA, 
            NOMBRE_TAG_U_IMPLEMENTACION_EXITOSA,
            NOMBRE_TAG_C_IMPLEMENTACION_EXITOSA
        );

        // 5.2 Guardar Trigger de Notificación ("Notificar implementación exitosa")
        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_IMPLEMENTACION_EXITOSA + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_IMPLEMENTACION_EXITOSA, VALOR_TRIGGER_NOTIFICAR_IMPLEMENTACION_EXITOSA, "");

        Session.Output("  " + CHAR_CHECK + " Proceso completado con éxito.");
        endScript();

        Session.Prompt("La implementación ha sido marcada como EXITOSA. El estado avanzó a '" + ESTADO_IMPLEMENTACION_EXITOSA + "' y se activó la notificación correspondiente.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar la acción. Revise la consola para más detalles.", promptOK);
    }
}

main();