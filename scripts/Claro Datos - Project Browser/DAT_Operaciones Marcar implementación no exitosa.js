!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_Operaciones Marcar implementación no exitosa
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al equipo de Operaciones marcar la implementación 
 * de un Código de Servicio como no exitosa, actualizando su estado.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea marcar la implementación de este Código de Servicio como NO EXITOSA?", promptYESNO);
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

    // 5. Ejecución (Start Script)
    startScript("DAT_Operaciones Imp No Exitosa");
    Session.Output("Procesando marcación de implementación no exitosa para el CS: " + csPkg.Name + "...");

    try {
        // 5.1 Cambiar estado del Código de Servicio a "Implementación no exitosa"
        Session.Output("  Actualizando estado a '" + ESTADO_IMPLEMENTACION_NO_EXITOSA + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_IMPLEMENTACION_NO_EXITOSA, 
            NOMBRE_TAG_T_IMPLEMENTACION_NO_EXITOSA, 
            NOMBRE_TAG_U_IMPLEMENTACION_NO_EXITOSA,
            NOMBRE_TAG_C_IMPLEMENTACION_NO_EXITOSA
        );

        // Nota: No se agrega bloque de Trigger de notificación porque no hay una 
        // constante de Trigger definida para este escenario en Arquesoft-constantes.js

        Session.Output("  " + CHAR_CHECK + " Proceso completado con éxito.");
        endScript();

        Session.Prompt("La implementación ha sido marcada como NO EXITOSA. El estado avanzó a '" + ESTADO_IMPLEMENTACION_NO_EXITOSA + "'.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar la acción. Revise la consola para más detalles.", promptOK);
    }
}

main();