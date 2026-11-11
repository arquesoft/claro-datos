!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderControl Crear nueva épica
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Script de Project Browser que permite al Líder de Control 
 * crear una nueva épica a partir de la plantilla.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea ejecutar la creación de una nueva Épica?", promptYESNO);
    if (userConfirmation !== resultYes) {
        return; // Aborto silencioso si el usuario se arrepiente
    }

    // 2. Validación de Rol
    if (!isUserInGroupByName(GRUPO_LIDER_CONTROL)) {
        Session.Prompt("Acceso denegado. Esta acción solo puede ser ejecutada por usuarios con el rol: " + GRUPO_LIDER_CONTROL, promptOK);
        return;
    }

    // 3. Solicitar nombre de la nueva épica usando la API nativa de EA
    var newEpicName = Session.Input("Ingrese el nombre para la nueva Épica:");
    
    // Si el usuario cancela, EA devuelve una cadena vacía o null
    if (newEpicName === null || newEpicName.trim() === "") {
        Session.Prompt("El nombre de la épica no puede estar vacío. Operación abortada.", promptOK);
        return;
    }

    // 4. Iniciar log de ejecución (Solo porque ya sabemos que la lógica procede)
    startScript("DAT_LiderControl Crear nueva épica");
    Session.Output("Procesando la creación de la épica '" + newEpicName + "'...");
    
    // 5. Ejecución (Creación usando Datos-Lib)
    try {
        var newEpic = createNewEpic(newEpicName);
        
        if (newEpic) {
            Session.Output("  " + CHAR_CHECK + " Épica '" + newEpicName + "' creada exitosamente en el catálogo de épicas en curso.");
            
            // Cerrar log antes de la alerta
            endScript(); 
            Session.Prompt("La épica '" + newEpicName + "' ha sido creada con éxito.", promptOK);
        } else {
            throw new Error("La función createNewEpic devolvió nulo.");
        }
    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error durante la creación de la épica: " + e.message);
        
        // Cerrar log antes de la alerta
        endScript();
        Session.Prompt("Ocurrió un error al crear la épica. Revise la consola (System Output) para más detalles.", promptOK);
    }
}

// Iniciar el script
main();