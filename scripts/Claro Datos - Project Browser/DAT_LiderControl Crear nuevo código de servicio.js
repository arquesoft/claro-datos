!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderControl Crear código de servicio nuevo
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Script de Project Browser que permite al Líder de Control 
 * crear un nuevo Código de Servicio dentro de una Fase en curso.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea crear un nuevo Código de Servicio en esta Fase?", promptYESNO);
    if (userConfirmation !== resultYes) {
        return; // Aborto silencioso
    }

    // 2. Validación de Rol
    if (!isUserInGroupByName(GRUPO_LIDER_CONTROL)) {
        Session.Prompt("Acceso denegado. Esta acción solo puede ser ejecutada por usuarios con el rol: " + GRUPO_LIDER_CONTROL, promptOK);
        return;
    }

    // 3. Validación de Contexto (Debe estar seleccionado un paquete de tipo Fase bajo "Épicas en curso")
    if (Repository.GetTreeSelectedItemType() !== otPackage) {
        Session.Prompt("Por favor, seleccione un paquete de Fase en el Project Browser antes de ejecutar este script.", promptOK);
        return;
    }

    var selectedPhasePkg = Repository.GetTreeSelectedPackage();
    
    // Validar que el paquete seleccionado tenga el estereotipo "Fase"
    if (selectedPhasePkg.Element == null || selectedPhasePkg.Element.Stereotype !== "Fase") {
        Session.Prompt("El paquete seleccionado no es una Fase. Esta acción solo se puede ejecutar sobre paquetes con estereotipo 'Fase'.", promptOK);
        return;
    }

    // Validar que la jerarquía ascendente pase por la carpeta de "Épicas en curso"
    var rootEpicsInCourse = Repository.GetPackageByGuid(GUID_PAQUETE_RAIZ_EPICAS_EN_CURSO);
    if (!isPackageUnderRoot(selectedPhasePkg, rootEpicsInCourse)) {
        Session.Prompt("Acción no permitida. La Fase seleccionada debe pertenecer a la jerarquía de la carpeta de 'Épicas en curso'.", promptOK);
        return;
    }

    // 4. Solicitar nombre del nuevo código de servicio
    var newCsName = Session.Input("Ingrese el nombre para el nuevo Código de Servicio:");
    
    if (newCsName === null || newCsName.trim() === "") {
        Session.Prompt("El nombre del Código de Servicio no puede estar vacío. Operación abortada.", promptOK);
        return;
    }

    // 5. Iniciar log de ejecución
    startScript("DAT_LiderControl Crear código de servicio nuevo");
    Session.Output("Procesando la creación del código de servicio '" + newCsName + "' en la fase '" + selectedPhasePkg.Name + "'...");
    
    // 6. Ejecución del flujo
    try {
        // 6.1 Clonar plantilla de código de servicio
        Session.Output("  Clonando plantilla de Código de Servicio...");
        var newCsPkg = createNewServiceCode(selectedPhasePkg, newCsName);
        
        if (!newCsPkg) {
            throw new Error("No se pudo clonar el paquete de plantilla.");
        }

        // 6.2 Renombrar contenido del CS
        Session.Output("  Renombrando el contenido interno de paquetes y diagramas...");
        renameServiceCodeContent(newCsPkg);

        // 6.3 Ajustar referencias a model documents
        Session.Output("  Ajustando referencias en los Model Documents...");
        adjustModelDocumentReferences(newCsPkg);

        // 6.3.1 Crear la carpeta del primer ANS con el nombre estándar (plantilla vacía)
        Session.Output("  Creando la carpeta del primer ANS con el formato estándar...");
        var ansPlaceholderPkg = createANSPlaceholderStructure(newCsPkg);
        Session.Output("    Carpeta creada: '" + ansPlaceholderPkg.Name + "'.");

        // 6.4 Cambiar el estado del código de servicio a "Creado"
        Session.Output("  Actualizando el estado del código de servicio a '" + ESTADO_CREADO + "'...");
        changeServiceCodeStatus(newCsPkg, ESTADO_CREADO, NOMBRE_TAG_T_CREADO, NOMBRE_TAG_U_CREADO, NOMBRE_TAG_C_CREADO);

        // 6.5 Bloquear el código de servicio en documentación
        Session.Output("  Bloqueando el código de servicio y asignando permisos de grupo...");
        lockServiceCodeInDocumentation(newCsPkg);

        // 6.6 Aplicar Freeze Visible a todos los diagramas del código de servicio
        Session.Output("  Aplicando 'Freeze Visible' a los diagramas del código de servicio...");
        var frozenCount = freezeVisiblePackageDiagrams(newCsPkg);
        Session.Output("    " + frozenCount + " diagrama(s) con 'Freeze Visible'.");

        Session.Output("  " + CHAR_CHECK + " Código de Servicio '" + newCsName + "' inicializado completamente.");
            
        // Cerrar log antes de la alerta final
        endScript(); 
        
        // Mensaje advirtiendo al usuario sobre la recarga del repositorio para pintar los candados en azul
        var msgFinal = "El Código de Servicio '" + newCsName + "' ha sido creado y asegurado con éxito.\n\n" +
                       "NOTA DE SEGURIDAD:\n" +
                       "Debido a la asignación de un nuevo grupo de seguridad dinámico, es necesario que cierre y vuelva a abrir este repositorio para que Enterprise Architect recargue sus permisos y visualice los bloqueos en color AZUL.";
        
        Session.Prompt(msgFinal, promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error durante la creación del Código de Servicio: " + e.message);
        
        // Cerrar log antes de la alerta
        endScript();
        Session.Prompt("Ocurrió un error al crear el Código de Servicio. Revise la consola (System Output) para más detalles.", promptOK);
    }
}

// Iniciar el script
main();