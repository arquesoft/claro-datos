!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderControl Crear nueva fase
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Script de Project Browser que permite al Líder de Control 
 * crear una nueva Fase dentro de una Épica en curso.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea crear una nueva Fase en esta Épica?", promptYESNO);
    if (userConfirmation !== resultYes) {
        return; // Aborto silencioso
    }

    // 2. Validación de Rol
    if (!isUserInGroupByName(GRUPO_LIDER_CONTROL)) {
        Session.Prompt("Acceso denegado. Esta acción solo puede ser ejecutada por usuarios con el rol: " + GRUPO_LIDER_CONTROL, promptOK);
        return;
    }

    // 3. Validación de Contexto (Debe estar seleccionado un paquete de tipo Épica bajo "Épicas en curso")
    if (Repository.GetTreeSelectedItemType() !== otPackage) {
        Session.Prompt("Por favor, seleccione un paquete de Épica en el Project Browser antes de ejecutar este script.", promptOK);
        return;
    }

    var selectedEpicPkg = Repository.GetTreeSelectedPackage();
    
    // Validar que el paquete seleccionado tenga el estereotipo "Épica"
    if (selectedEpicPkg.Element == null || selectedEpicPkg.Element.Stereotype !== "Épica") {
        Session.Prompt("El paquete seleccionado no es una Épica. Esta acción solo se puede ejecutar sobre paquetes con estereotipo 'Épica'.", promptOK);
        return;
    }

    // Validar que la épica se encuentre bajo la estructura de "Épicas en curso"
    var rootEpicsInCourse = Repository.GetPackageByGuid(GUID_PAQUETE_RAIZ_EPICAS_EN_CURSO);
    if (!isPackageUnderRoot(selectedEpicPkg, rootEpicsInCourse)) {
        Session.Prompt("Acción no permitida. La Épica seleccionada debe estar ubicada dentro de la carpeta de 'Épicas en curso'.", promptOK);
        return;
    }

    // 4. Solicitar nombre de la nueva fase
    var newPhaseName = Session.Input("Ingrese el nombre para la nueva Fase:");
    
    if (newPhaseName === null || newPhaseName.trim() === "") {
        Session.Prompt("El nombre de la fase no puede estar vacío. Operación abortada.", promptOK);
        return;
    }

    // 5. Iniciar log de ejecución
    startScript("DAT_LiderControl Crear nueva fase");
    Session.Output("Procesando la creación de la fase '" + newPhaseName + "' en la épica '" + selectedEpicPkg.Name + "'...");
    
    // 6. Ejecución (Creación usando Datos-Lib)
    try {
        var newPhase = createNewPhase(selectedEpicPkg, newPhaseName);
        
        if (newPhase) {
            Session.Output("  " + CHAR_CHECK + " Fase '" + newPhaseName + "' creada exitosamente.");
            
            // Cerrar log antes de la alerta
            endScript(); 
            Session.Prompt("La fase '" + newPhaseName + "' ha sido creada con éxito dentro de la Épica.", promptOK);
        } else {
            throw new Error("La función createNewPhase devolvió nulo.");
        }
    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error durante la creación de la fase: " + e.message);
        
        // Cerrar log antes de la alerta
        endScript();
        Session.Prompt("Ocurrió un error al crear la fase. Revise la consola (System Output) para más detalles.", promptOK);
    }
}

// Iniciar el script
main();