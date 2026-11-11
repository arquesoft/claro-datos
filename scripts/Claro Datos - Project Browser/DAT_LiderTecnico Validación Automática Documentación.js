!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib
!INC Claro Datos.Validación de Documentación

/**
 * DAT_LiderTecnico Validación Automática Documentación
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Líder Técnico ejecutar la validación exhaustiva 
 * automática de la documentación (Arquitectura, Diseño y Manual Técnico) 
 * sobre un Código de Servicio.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea ejecutar la VALIDACIÓN AUTOMÁTICA de la documentación para este Código de Servicio?", promptYESNO);
    if (userConfirmation !== resultYes) {
        return;
    }

    // 2. Validación de Rol del ejecutante (Líder Técnico)
    if (!isUserInGroupByName(GRUPO_LIDER_TECNICO)) {
        Session.Prompt("Acceso denegado. Solo los usuarios con rol '" + GRUPO_LIDER_TECNICO + "' pueden ejecutar esta acción.", promptOK);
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

    // 4. Ejecución (Start Script)
    startScript("DAT_LT Validar Documentación");
    Session.Output("Iniciando motor de reglas para el CS: " + csPkg.Name + "...");

    try {
        // 4.1 Ejecutar la función orquestadora de validación
        var isValid = validateDocumentation(csPkg);

        endScript();

        // 4.2 Feedback visual al usuario
        if (isValid) {
            Session.Prompt("La validación de la documentación ha sido EXITOSA. No se encontraron errores estructurales.", promptOK);
        } else {
            Session.Prompt("La validación de la documentación ha FALLADO. Por favor, revise la consola (System Output) para ver el detalle de los errores encontrados.", promptOK);
        }

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado durante la validación: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al ejecutar la validación. Revise la consola para más detalles.", promptOK);
    }
}

main();