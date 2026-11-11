!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_Operaciones Rechazar Manual Técnico
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al equipo de Operaciones rechazar el Manual Técnico 
 * evaluando la cantidad de devoluciones previas para determinar si el rechazo 
 * es normal o reiterado.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea RECHAZAR el Manual Técnico de este Código de Servicio?", promptYESNO);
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

    // 4. Validación de Estado del Código de Servicio
    var statusCS = getElementTagValue(csPkg.Element, NOMBRE_TAG_ESTADO_CS);
    if (statusCS !== ESTADO_DOC_ARQUITECTURA_APROBADA_LIDER_ARQ
	 && statusCS !== ESTADO_MANUAL_TECNICO_CORREGIDO) {
        Session.Prompt("El Código de Servicio debe estar en el estado correcto para poder ser rechazado por Operaciones.", promptOK);
        return;
    }

    // 5. Validación del Tag "Motivo rechazo operaciones en manual técnico" (En las Notas)
    var motivoNotas = "";
    var hasMotivoTag = false;

    for (var i = 0; i < csPkg.Element.TaggedValues.Count; i++) {
        var tv = csPkg.Element.TaggedValues.GetAt(i);
        if (tv.Name === NOMBRE_TAG_MOTIVO_RECHAZO_OP_MT) {
            hasMotivoTag = true;
            motivoNotas = tv.Notes;
            break;
        }
    }

    if (!hasMotivoTag || motivoNotas == null || motivoNotas.trim() === "") {
        Session.Prompt("Debe diligenciar el motivo del rechazo en la sección de 'Notas' (Notes) del Tagged Value '" + NOMBRE_TAG_MOTIVO_RECHAZO_OP_MT + "' antes de continuar.", promptOK);
        return;
    }

    // 6. Ejecución (Start Script)
    startScript("DAT_Operaciones Rechazar Manual");
    Session.Output("Procesando rechazo del Manual Técnico para el CS: " + csPkg.Name + "...");

    try {
        // 6.1 Lógica del Contador
        var contadorRechazos = 0;
        var strContador = getElementTagValue(csPkg.Element, NOMBRE_TAG_CONT_RECHAZO_MANUAL_TEC);
        
        if (strContador !== "") {
            contadorRechazos = parseInt(strContador, 10);
            if (isNaN(contadorRechazos)) {
                contadorRechazos = 0;
            }
        }
        
        contadorRechazos++;
        
        // Actualizar/Crear el tag del contador en el elemento
        Session.Output("  Actualizando contador de rechazos a: " + contadorRechazos);
        updateTag(csPkg.Element, NOMBRE_TAG_CONT_RECHAZO_MANUAL_TEC, contadorRechazos.toString(), "");

        // 6.2 Evaluar límite de devoluciones para determinar el estado final
        if (contadorRechazos > MAX_CONTADOR_DEVOLUCIONES_MANUAL) {
            // --- RAMA RECHAZO REITERADO ---
            Session.Output("  El contador supera el límite (" + MAX_CONTADOR_DEVOLUCIONES_MANUAL + "). Aplicando Rechazo Reiterado...");
            
            changeServiceCodeStatus(
                csPkg, 
                ESTADO_RECHAZO_REITERADO_MANUAL_TECNICO, 
                NOMBRE_TAG_T_RECHAZO_REITERADO_MANUAL_TECNICO, 
                NOMBRE_TAG_U_RECHAZO_REITERADO_MANUAL_TECNICO,
                NOMBRE_TAG_C_RECHAZO_REITERADO_MANUAL_TECNICO
            );

            // Uso de la constante corregida
            Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_REIT_MANUAL_TEC + "...");
            updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_REIT_MANUAL_TEC, VALOR_TRIGGER_NOTIFICAR_RECHAZO_REIT_MANUAL_TEC, "");

            Session.Output("  " + CHAR_CHECK + " Proceso completado.");
            endScript();
            Session.Prompt("El Manual Técnico ha sido rechazado de forma REITERADA. El estado avanzó a '" + ESTADO_RECHAZO_REITERADO_MANUAL_TECNICO + "' y se activó la notificación al Líder Técnico.", promptOK);

        } else {
            // --- RAMA RECHAZO NORMAL ---
            Session.Output("  El contador está dentro del límite. Aplicando Rechazo Normal...");
            
            changeServiceCodeStatus(
                csPkg, 
                ESTADO_RECHAZO_MANUAL_TECNICO, 
                NOMBRE_TAG_T_RECHAZO_MANUAL_TECNICO, 
                NOMBRE_TAG_U_RECHAZO_MANUAL_TECNICO,
                NOMBRE_TAG_C_RECHAZO_MANUAL_TECNICO
            );

            // Uso de la constante corregida
            Session.Output("  Registrando trigger de notificación: " + NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_MANUAL_TEC + "...");
            updateTag(csPkg.Element, NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_MANUAL_TEC, VALOR_TRIGGER_NOTIFICAR_RECHAZO_MANUAL_TEC, "");

            Session.Output("  " + CHAR_CHECK + " Proceso completado.");
            endScript();
            Session.Prompt("El Manual Técnico ha sido rechazado. El estado avanzó a '" + ESTADO_RECHAZO_MANUAL_TECNICO + "' y se activó la notificación al Líder Técnico.", promptOK);
        }

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar el rechazo. Revise la consola para más detalles.", promptOK);
    }
}

main();