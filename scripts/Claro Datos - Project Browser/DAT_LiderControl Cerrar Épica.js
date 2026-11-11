!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderControl Cerrar Épica
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Líder de Control cerrar una Épica de forma definitiva. 
 * Valida que todas sus Fases estén cerradas, la mueve a la carpeta del año 
 * actual en "Épicas Cerradas" y bloquea el paquete para evitar modificaciones.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea CERRAR DEFINITIVAMENTE esta Épica?", promptYESNO);
    if (userConfirmation !== resultYes) {
        return;
    }

    // 2. Validación de Rol del ejecutante (Líder de Control)
    if (!isUserInGroupByName(GRUPO_LIDER_CONTROL)) {
        Session.Prompt("Acceso denegado. Solo los usuarios con rol '" + GRUPO_LIDER_CONTROL + "' pueden ejecutar esta acción.", promptOK);
        return;
    }

    // 3. Validación de Contexto (Paquete seleccionado en el Project Browser)
    if (Repository.GetTreeSelectedItemType() !== otPackage) {
        Session.Prompt("Seleccione un paquete de Épica en el Project Browser.", promptOK);
        return;
    }

    var epicPkg = Repository.GetTreeSelectedPackage();
    if (epicPkg.Element == null || epicPkg.Element.Stereotype !== "Épica") {
        Session.Prompt("El paquete seleccionado no es una 'Épica'.", promptOK);
        return;
    }

    // 4. Validación de Estado de las Fases (Regla de negocio)
    if (!validateAllPhasesClosed(epicPkg)) {
        Session.Prompt("No se puede cerrar la Épica. Verifique que todos los Códigos de Servicio contenidos en sus Fases se encuentren en estado '" + ESTADO_PROYECTO_CERRADO_CON_EXITO + "'.", promptOK);
        return;
    }

    // 5. Ejecución (Start Script)
    startScript("DAT_LiderControl Cerrar Epica");
    Session.Output("Procesando cierre de Épica: " + epicPkg.Name + "...");

    try {
        // 5.1 Mover la Épica a la estructura de "Épicas Cerradas / Año Actual"
        Session.Output("  Moviendo la Épica a la carpeta de proyectos cerrados...");
        moveEpicToClosed(epicPkg);

        // 5.2 Bloquear todo el paquete de la Épica usando el grupo Líder de control
        Session.Output("  Aplicando bloqueos de seguridad a la Épica y su contenido...");
        lockPackage(epicPkg, GRUPO_LIDER_CONTROL);

        Session.Output("  " + CHAR_CHECK + " Proceso de cierre de Épica completado con éxito.");
        endScript();

        Session.Prompt("La Épica ha sido CERRADA CON ÉXITO. Se movió a la estructura de histórico correspondiente y ha sido bloqueada de forma segura.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar el cierre de la Épica. Revise la consola para más detalles.", promptOK);
    }
}

main();