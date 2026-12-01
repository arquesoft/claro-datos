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
 * Luego deja el ANS en su propia carpeta con el nombre estándar del documento
 * (ANS-<número>-<Épica>-<Fase>-<Código>-<Alias>), renombrando también su diagrama.
 * Si el ANS ya tiene consecutivo, no lo renumera: solo actualiza el nombre de su carpeta
 * (útil después de diligenciar o cambiar el Alias).
 */

function main() {
    // 1. Validación de Rol del ejecutante (Líder Técnico)
    if (!isUserInGroupByName(GRUPO_LIDER_TECNICO)) {
        Session.Prompt("Acceso denegado. Solo los usuarios con rol '" + GRUPO_LIDER_TECNICO + "' pueden ejecutar esta acción.", promptOK);
        return;
    }

    // 2. Validación de Contexto (Elemento seleccionado en el Project Browser)
    if (Repository.GetTreeSelectedItemType() !== otElement) {
        Session.Prompt("Seleccione un ELEMENTO en el Project Browser.", promptOK);
        return;
    }

    var selectedElement = Repository.GetTreeSelectedObject();
    if (selectedElement.Stereotype !== "ANS") {
        Session.Prompt("El elemento seleccionado no tiene el estereotipo 'ANS'.", promptOK);
        return;
    }

    // 3. Confirmación de ejecución (si ya tiene consecutivo no se renumera)
    var alreadyNumbered = getANSNumberFromElementName(selectedElement.Name) !== "";
    var question = alreadyNumbered
        ? "El ANS ya tiene el consecutivo '" + selectedElement.Name + "'. No se le asignará uno nuevo.\n\n¿Desea actualizar el nombre de su carpeta y su diagrama con el formato estándar (usando el Alias actual)?"
        : "¿Está seguro de que desea asignar el siguiente consecutivo disponible a este elemento ANS?";
    if (Session.Prompt(question, promptYESNO) !== resultYes) {
        return;
    }

    // 4. Ejecución (Start Script)
    startScript("DAT_LiderTecnico Configurar Consecutivo ANS");
    Session.Output("Iniciando configuración de consecutivo para el elemento...");

    try {
        var newName = selectedElement.Name;

        if (!alreadyNumbered) {
            // 4.1 Obtener el siguiente número del repositorio (Llamado a Datos-Lib)
            Session.Output("  Buscando el máximo consecutivo actual en la base de datos...");
            var nextNumber = getNextANSNumber();
            newName = "ANS-" + nextNumber;

            // 4.2 Actualizar el nombre del elemento
            Session.Output("  Asignando el nuevo nombre: " + newName + "...");
            selectedElement.Name = newName;
            
            if (!selectedElement.Update()) {
                throw new Error(selectedElement.GetLastError());
            }
            Session.Output("  " + CHAR_CHECK + " Consecutivo asignado con éxito.");
        } else {
            Session.Output("  El ANS ya tiene consecutivo (" + newName + "); no se renumera.");
        }

        // 4.3 Dejar el ANS en su carpeta con el nombre estándar (paquete y diagrama)
        Session.Output("  Ajustando la carpeta del ANS con el formato estándar...");
        var syncResult = syncANSPackageForElement(selectedElement);
        Session.Output("  " + (syncResult.pkg != null ? CHAR_CHECK : CHAR_WARNING) + " " + syncResult.message);
        if (isANSAliasEmpty(selectedElement)) {
            Session.Output("  " + CHAR_WARNING + " El ANS no tiene Alias: la carpeta quedó con '" + ANS_NOMBRE_PENDIENTE + "'. Diligencie el Alias y vuelva a ejecutar este script para actualizar el nombre.");
        }

        // 4.4 Refrescar la vista del Project Browser para reflejar el cambio
        var refreshed = Repository.GetElementByID(selectedElement.ElementID);
        Repository.RefreshModelView(refreshed.PackageID);

        endScript();

        var finalMessage = (alreadyNumbered ? "Se actualizó la carpeta del ANS '" : "El consecutivo ha sido ASIGNADO CON ÉXITO. El nuevo nombre del elemento es: '") + newName + "'.";
        finalMessage += "\n\n" + syncResult.message;
        if (isANSAliasEmpty(selectedElement)) {
            finalMessage += "\n\nRecuerde diligenciar el Alias (nombre del ANS) y volver a ejecutar este script para que la carpeta quede con el nombre definitivo.";
        }
        Session.Prompt(finalMessage, promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al intentar asignar el consecutivo. Revise la consola (System Output) para más detalles.", promptOK);
    }
}

/**
 * Indica si el Alias (nombre del ANS) está vacío.
 */
function isANSAliasEmpty(element) {
    return element.Alias === null || element.Alias === undefined || element.Alias.replace(/^\s+|\s+$/g, "") === "";
}

main();