!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib
!INC Claro Datos.Validación de Presentación Comité

/**
 * DAT_LiderClaro Validación Documento Presentación Comité
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Líder Claro ejecutar la validación automática del
 * documento de presentación al comité previo a su revisión manual.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea ejecutar la validación automática del Documento de Presentación al Comité? Este proceso puede tardar unos minutos.", promptYESNO);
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

    // 4. Validación de Estado del Código de Servicio
   /* var statusCS = getElementTagValue(csPkg.Element, NOMBRE_TAG_ESTADO_CS);
    if (statusCS !== ESTADO_EN_REVISION_LIDER_CLARO) {
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_EN_REVISION_LIDER_CLARO + "' para realizar esta validación.", promptOK);
        return;
    }
*/
    // 5. Ejecución
    startScript("DAT_LC Validar Pres Comité");
    Session.Output("Iniciando validación de presentación (Modo Líder Claro) para el CS: " + csPkg.Name + "...");

    try {
        // Invoca el mismo método compartido del archivo de validaciones
        validateCommitteePresentation(csPkg);
        
        endScript();
    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error durante la validación: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error inesperado durante la validación. Revise la consola para más detalles.", promptOK);
    }
}

main();