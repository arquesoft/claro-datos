!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderTecnico Configurar Consecutivo ANS
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Líder Técnico asignar de manera automática el 
 * siguiente número consecutivo a un elemento de estereotipo "ANS".
 * Valida permisos, contexto en el Project Browser y actualiza el nombre.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea asignar el siguiente consecutivo disponible a este elemento ANS?", promptYESNO);
    if (userConfirmation !== resultYes) {
        return;
    }

    // 2. Validación de Rol del ejecutante (Líder Técnico)
    if (!isUserInGroupByName(GRUPO_LIDER_TECNICO)) {
        Session.Prompt("Acceso denegado. Solo los usuarios con rol '" + GRUPO_LIDER_TECNICO + "' pueden ejecutar esta acción.", promptOK);
        return;
    }

    // 3. Validación de Contexto (Elemento seleccionado en el Project Browser)
    if (Repository.GetTreeSelectedItemType() !== otElement) {
        Session.Prompt("Seleccione un ELEMENTO en el Project Browser.", promptOK);
        return;
    }

    var selectedElement = Repository.GetTreeSelectedObject();
    if (selectedElement.Stereotype !== "ANS") {
        Session.Prompt("El elemento seleccionado no tiene el estereotipo 'ANS'.", promptOK);
        return;
    }

    // 4. Ejecución (Start Script)
    startScript("DAT_LiderTecnico Configurar Consecutivo ANS");
    Session.Output("Iniciando configuración de consecutivo para el elemento...");

    try {
        // 4.1 Obtener el siguiente número del repositorio (Llamado a Datos-Lib)
        Session.Output("  Buscando el máximo consecutivo actual en la base de datos...");
        var nextNumber = getNextANSNumber();
        var newName = "ANS-" + nextNumber;

        // 4.2 Actualizar el nombre del elemento
        Session.Output("  Asignando el nuevo nombre: " + newName + "...");
        selectedElement.Name = newName;
        
        if (!selectedElement.Update()) {
            throw new Error(selectedElement.GetLastError());
        }

        // 4.3 Refrescar la vista del Project Browser para reflejar el cambio
        Repository.RefreshModelView(selectedElement.PackageID);

        Session.Output("  " + CHAR_CHECK + " Consecutivo asignado con éxito.");
        endScript();

        Session.Prompt("El consecutivo ha sido ASIGNADO CON ÉXITO. El nuevo nombre del elemento es: " + newName, promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al intentar asignar el consecutivo. Revise la consola (System Output) para más detalles.", promptOK);
    }
}

main();