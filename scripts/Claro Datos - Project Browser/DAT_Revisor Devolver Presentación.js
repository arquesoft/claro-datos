!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_Arquitecto Devolver solución
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Arquitecto de Datos devolver la solución de un Código de Servicio.
 * Valida que se hayan documentado los motivos en las notas correspondientes, incrementa 
 * el contador de devoluciones, retrocede el estado a "Presentación Pendiente Ajustes" 
 * y dispara la notificación.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea DEVOLVER la solución de este Código de Servicio?", promptYESNO);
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
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_EN_REVISION_ARQUITECTURA + "' para poder ser devuelto.", promptOK);
        return;
    }

    // 5. Validación de Notas con los motivos de devolución
    var ajustesNotes = TVGetElementTaggedValueNotes(csPkg.Element, NOMBRE_TAG_AJUSTES_ARQ_PRES_COMITE, "");
    if (ajustesNotes == null || ajustesNotes.trim() === "") {
        Session.Prompt("Debe diligenciar los motivos de la devolución en la sección de NOTAS del Tagged Value '" + NOMBRE_TAG_AJUSTES_ARQ_PRES_COMITE + "' antes de continuar.", promptOK);
        return;
    }

    // 6. Ejecución (Start Script)
    startScript("DAT_Arq Devolver Solución");
    Session.Output("Procesando devolución de solución para el CS: " + csPkg.Name + "...");

    try {
        // 6.1 Incrementar el contador de devoluciones
        Session.Output("  Incrementando el contador de devoluciones...");
        incrementCounter(csPkg, NOMBRE_TAG_CONT_DEV_ARQ_PRES_COMITE);

        // 6.2 Cambiar estado del Código de Servicio a "Presentación Pendiente Ajustes"
        Session.Output("  Actualizando estado a '" + ESTADO_PRESENTACION_PENDIENTE_AJUSTES + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_PRESENTACION_PENDIENTE_AJUSTES, 
            NOMBRE_TAG_T_PRESENTACION_PENDIENTE_AJUSTES, 
            NOMBRE_TAG_U_PRESENTACION_PENDIENTE_AJUSTES,
            NOMBRE_TAG_C_PRESENTACION_PENDIENTE_AJUSTES
        );

        // 6.3 Guardar Trigger de Notificación ("Notificar pres Pendiente ajustes")
        Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_PRES_PENDIENTE_AJUSTES + "...");
        updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_PRES_PENDIENTE_AJUSTES, VALOR_TRIGGER_NOTIFICAR_PRES_PENDIENTE_AJUSTES, "");

        Session.Output("  " + CHAR_CHECK + " Proceso de devolución completado con éxito.");
        endScript();

        Session.Prompt("La solución del Código de Servicio ha sido devuelta. El estado retrocedió a '" + ESTADO_PRESENTACION_PENDIENTE_AJUSTES + "', se incrementó el contador de devoluciones y se activó la notificación correspondiente.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar la devolución. Revise la consola para más detalles.", promptOK);
    }
}

main();