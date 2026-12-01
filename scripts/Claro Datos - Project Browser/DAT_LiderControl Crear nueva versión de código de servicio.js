!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderControl Crear nueva versión de código de servicio existente
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Líder Control crear una nueva versión de un 
 * Código de Servicio, ejecutado desde una Fase en curso referenciando al Catálogo.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea crear una nueva versión de Código de Servicio en esta Fase?", promptYESNO);
    if (userConfirmation !== resultYes) {
        return;
    }

    // 2. Validación de Rol
    if (!isUserInGroupByName(GRUPO_LIDER_CONTROL)) {
        Session.Prompt("Acceso denegado. Solo " + GRUPO_LIDER_CONTROL + " puede ejecutar esta acción.", promptOK);
        return;
    }

    // 3. Validación de Contexto de la Fase
    if (Repository.GetTreeSelectedItemType() !== otPackage) {
        Session.Prompt("Seleccione un paquete de Fase en el Project Browser.", promptOK);
        return;
    }

    var targetPhasePkg = Repository.GetTreeSelectedPackage();
    
    if (targetPhasePkg.Element == null || targetPhasePkg.Element.Stereotype !== "Fase") {
        Session.Prompt("El paquete seleccionado no es una 'Fase'.", promptOK);
        return;
    }

    var rootEpicsInCourse = Repository.GetPackageByGuid(GUID_PAQUETE_RAIZ_EPICAS_EN_CURSO);
    if (!isPackageUnderRoot(targetPhasePkg, rootEpicsInCourse)) {
        Session.Prompt("La Fase seleccionada debe pertenecer a la jerarquía de 'Épicas en curso'.", promptOK);
        return;
    }

    // 4. Validar que la Fase NO tenga ya un Código de Servicio adentro
    var hasChildCs = false;
    for (var i = 0; i < targetPhasePkg.Packages.Count; i++) {
        var childPkg = targetPhasePkg.Packages.GetAt(i);
        if (childPkg.Element && childPkg.Element.Stereotype === "Código de Servicio") {
            hasChildCs = true;
            break;
        }
    }
    if (hasChildCs) {
        Session.Prompt("Acción no permitida. Esta Fase ya contiene un Código de Servicio.", promptOK);
        return;
    }

    // 5. Validar existencia y estado del CS en el Catálogo a través del Tag Value
    var catalogCsGuid = getElementTagValue(targetPhasePkg.Element, NOMBRE_TAG_CS_A_DOCUMENTAR);
    if (catalogCsGuid === "") {
        Session.Prompt("La Fase no tiene asignado un GUID válido en el tag '" + NOMBRE_TAG_CS_A_DOCUMENTAR + "'.", promptOK);
        return;
    }

    var catalogCsPkg = Repository.GetPackageByGuid(catalogCsGuid);
    if (!catalogCsPkg || catalogCsPkg.Element.Stereotype !== "Código de Servicio") {
        Session.Prompt("El GUID del tag no apunta a un paquete de Código de Servicio válido en el modelo.", promptOK);
        return;
    }

    var rootCatalog = Repository.GetPackageByGuid(GUID_PAQUETE_CATALOGO_OFICIAL_CS);
    if (!isPackageUnderRoot(catalogCsPkg, rootCatalog)) {
        Session.Prompt("El Código de Servicio referenciado no pertenece a la estructura del Catálogo Oficial.", promptOK);
        return;
    }

    var statusCS = getElementTagValue(catalogCsPkg.Element, NOMBRE_TAG_ESTADO_CS);
    if (statusCS !== ESTADO_CS_PRODUCTIVO) {
        Session.Prompt("El Código de Servicio en el catálogo debe estar en estado '" + ESTADO_CS_PRODUCTIVO + "' para poder crear una nueva versión.", promptOK);
        return;
    }

    // 6. Validar si ya existe una documentación en curso de este mismo CS en otra Fase
    var sqlVal = "SELECT o.Object_ID FROM t_object o " +
                 "INNER JOIN t_objectproperties tv ON tv.Object_ID = o.Object_ID " +
                 "INNER JOIN t_objectproperties tv2 ON tv2.Object_ID = o.Object_ID " +
                 "WHERE o.Stereotype = 'Código de Servicio' " +
                 "AND tv.Property = '" + NOMBRE_TAG_CS_DEL_CATALOGO + "' " +
                 "AND tv.Value = '" + catalogCsPkg.PackageGUID + "' " +
                 "AND tv2.Property = '" + NOMBRE_TAG_ESTADO_CS + "' " +
                 "AND tv2.Value NOT IN ('" + ESTADO_PROYECTO_CERRADO_CON_EXITO + "', '" + ESTADO_CS_PRODUCTIVO + "')";
    
    var queryResult = Repository.SQLQuery(sqlVal);
    if (queryResult.indexOf("<Row>") > -1) {
        Session.Prompt("No se puede crear la nueva versión porque ya existe una documentación en curso que aún no está cerrada para este Código de Servicio.", promptOK);
        return;
    }

    // 7. Asignar el nombre para la nueva versión (heredado del catálogo)
    var newCsName = catalogCsPkg.Name;

    // 8. Iniciar ejecución
    startScript("DAT_LiderControl Crear nueva versión CS");
    Session.Output("Creando nueva versión para '" + catalogCsPkg.Name + "' en la Fase '" + targetPhasePkg.Name + "'...");

    try {
        var recentDocGuid = getElementTagValue(catalogCsPkg.Element, NOMBRE_TAG_DOC_MAS_RECIENTE);
        var newCsPkg = null;

        // RAMA A: Tiene documentación previa
        if (recentDocGuid !== "") {
            Session.Output("  Documentación previa encontrada. Clonando estructura anterior...");
            var prevDocPkg = Repository.GetPackageByGuid(recentDocGuid);
            if (!prevDocPkg) throw new Error("No se encontró el paquete de la documentación previa con GUID: " + recentDocGuid);
            
            newCsPkg = clonePackage(prevDocPkg, targetPhasePkg, newCsName);
			changeServiceCodeAuthor(newCsPkg);

            // Las carpetas de los ANS traen la Épica y Fase de la versión anterior: se renombran con la jerarquía actual
            Session.Output("  Renombrando las carpetas de ANS con la Épica y Fase actuales...");
            var renamedAnsCount = renameANSPackagesToCurrentHierarchy(newCsPkg);
            Session.Output("    " + renamedAnsCount + " carpeta(s) de ANS renombrada(s).");
        } 
        // RAMA B: No tiene documentación previa
        else {
            Session.Output("  No hay documentación previa (" + NOMBRE_TAG_DOC_MAS_RECIENTE + " vacío). Clonando plantilla base...");
            var templateCsPkg = Repository.GetPackageByGuid(GUID_PAQUETE_PLANTILLA_CS);
            
            newCsPkg = clonePackage(templateCsPkg, targetPhasePkg, newCsName);
            renameServiceCodeContent(newCsPkg);

            // Plantilla vacía: se crea la carpeta del primer ANS con el nombre estándar
            Session.Output("  Creando la carpeta del primer ANS con el formato estándar...");
            var ansPlaceholderPkg = createANSPlaceholderStructure(newCsPkg);
            Session.Output("    Carpeta creada: '" + ansPlaceholderPkg.Name + "'.");
        }

        // Acciones comunes para ambos casos
        Session.Output("  Ajustando referencias a Model Documents...");
        adjustModelDocumentReferences(newCsPkg);

        Session.Output("  Cambiando estado a '" + ESTADO_CREADO + "'...");
        changeServiceCodeStatus(newCsPkg, ESTADO_CREADO, NOMBRE_TAG_T_CREADO, NOMBRE_TAG_U_CREADO, NOMBRE_TAG_C_CREADO);

        Session.Output("  Referenciando al Catálogo Oficial...");
        // Cruce: CS de Fase -> CS de Catálogo
        updateTag(newCsPkg.Element, NOMBRE_TAG_CS_DEL_CATALOGO, catalogCsPkg.PackageGUID, "");
        
        Session.Output("  Aplicando bloqueos de seguridad...");
        lockServiceCodeInDocumentation(newCsPkg);

        Session.Output("  Aplicando 'Freeze Visible' a los diagramas del código de servicio...");
        var frozenCount = freezeVisiblePackageDiagrams(newCsPkg);
        Session.Output("    " + frozenCount + " diagrama(s) con 'Freeze Visible'.");

        Session.Output("  " + CHAR_CHECK + " Nueva versión creada exitosamente.");
        endScript();
        
        var msgFinal = "El Código de Servicio '" + newCsName + "' ha sido creado y asegurado con éxito.\n\n" +
                       "NOTA DE SEGURIDAD:\n" +
                       "Debido a la asignación de un nuevo grupo de seguridad dinámico, es necesario que cierre y vuelva a abrir este repositorio para que Enterprise Architect recargue sus permisos y visualice los bloqueos en color AZUL.";
        
        Session.Prompt(msgFinal, promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error. Revise la consola para más detalles.", promptOK);
    }
}


main();