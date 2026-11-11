!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_Arquitecto Devolver Documentación
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Arquitecto de Datos devolver la documentación de un 
 * Código de Servicio. Valida los motivos en las notas, incrementa el contador 
 * de devoluciones de documentación y deriva al estado de Rechazo Simple o 
 * Rechazo Reiterado según corresponda.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea DEVOLVER la documentación de este Código de Servicio?", promptYESNO);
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
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_DOC_EN_REVISION_ARQUITECTURA + "' para poder devolver la documentación.", promptOK);
        return;
    }

    // 5. Validación de Notas con los motivos de devolución de documentación
    var ajustesNotes = TVGetElementTaggedValueNotes(csPkg.Element, NOMBRE_TAG_AJUSTES_ARQ_DOCUMENTACION, "");
    if (ajustesNotes == null || ajustesNotes.trim() === "") {
        Session.Prompt("Debe diligenciar los motivos de la devolución en la sección de NOTAS del Tagged Value '" + NOMBRE_TAG_AJUSTES_ARQ_DOCUMENTACION + "' antes de continuar.", promptOK);
        return;
    }

    // 6. Ejecución (Start Script)
    startScript("DAT_Arq Devolver Documentación");
    Session.Output("Procesando devolución de documentación para el CS: " + csPkg.Name + "...");

    try {
        // 6.1 Leer valor actual del contador directamente desde el elemento (evitando inconsistencias de tipos)
        var currentVal = 0;
        for (var i = 0; i < csPkg.Element.TaggedValues.Count; i++) {
            var tag = csPkg.Element.TaggedValues.GetAt(i);
            if (tag.Name === NOMBRE_TAG_CONT_DEV_ARQ_DOCUMENTACION) {
                if (tag.Value !== "") {
                    currentVal = parseInt(tag.Value, 10);
                }
                break;
            }
        }
        
        var newVal = currentVal + 1;
        Session.Output("  Incrementando el contador de devoluciones de documentación a: " + newVal);
        updateTag(csPkg.Element, NOMBRE_TAG_CONT_DEV_ARQ_DOCUMENTACION, newVal.toString(), "");

        // 6.2 Evaluar si se alcanzó o superó el máximo de devoluciones permitido
        if (newVal >= MAX_CONTADOR_DEVOLUCIONES_ARQUITECTO) {
            Session.Output("  [ALERTA] Se ha alcanzado el límite máximo de devoluciones (" + MAX_CONTADOR_DEVOLUCIONES_ARQUITECTO + "). Aplicando Rechazo Reiterado...");
            
            // Cambiar estado a: Rechazo reiterado Documentación Arquitectura
            changeServiceCodeStatus(
                csPkg, 
                ESTADO_RECHAZO_REITERADO_DOC_ARQUITECTURA, 
                NOMBRE_TAG_T_RECHAZO_REITERADO_DOC_ARQUITECTURA, 
                NOMBRE_TAG_U_RECHAZO_REITERADO_DOC_ARQUITECTURA,
                NOMBRE_TAG_C_RECHAZO_REITERADO_DOC_ARQUITECTURA
            );

            // Disparar Trigger: Notificar rechazo reiterado Documentación Arquitectura
            Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_REIT_DOC_ARQ + "...");
            updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_REIT_DOC_ARQ, VALOR_TRIGGER_NOTIFICAR_RECHAZO_REIT_DOC_ARQ, "");
            
            Session.Output("  " + CHAR_CHECK + " Proceso completado. Derivado a Rechazo Reiterado.");
            endScript();
            Session.Prompt("La documentación ha sido devuelta. Al alcanzar el límite de intentos, el estado avanzó a '" + ESTADO_RECHAZO_REITERADO_DOC_ARQUITECTURA + "' y se activó la notificación de rechazo de control.", promptOK);

        } else {
            Session.Output("  Aplicando Rechazo Simple de Documentación...");
            
            // Cambiar estado a: Rechazo documentación arquitectura
            changeServiceCodeStatus(
                csPkg, 
                ESTADO_RECHAZO_DOC_ARQUITECTURA, 
                NOMBRE_TAG_T_RECHAZO_DOC_ARQUITECTURA, 
                NOMBRE_TAG_U_RECHAZO_DOC_ARQUITECTURA,
                NOMBRE_TAG_C_RECHAZO_DOC_ARQUITECTURA
            );

            // Disparar Trigger: Notificar rechazo documentación arquitectura
            Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_DOC_ARQ + "...");
            updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_DOC_ARQ, VALOR_TRIGGER_NOTIFICAR_RECHAZO_DOC_ARQ, "");
            
            Session.Output("  " + CHAR_CHECK + " Proceso completado. Derivado a Rechazo Simple.");
            endScript();
            Session.Prompt("La documentación ha sido devuelta. El estado cambió a '" + ESTADO_RECHAZO_DOC_ARQUITECTURA + "' y se notificó al Líder Técnico para los ajustes.", promptOK);
        }

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar la devolución de documentación. Revise la consola para más detalles.", promptOK);
    }
}

main();