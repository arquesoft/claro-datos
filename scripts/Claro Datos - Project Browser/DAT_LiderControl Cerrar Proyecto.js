!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * DAT_LiderControl Cerrar Proyecto
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Permite al Líder de Control cerrar definitivamente un proyecto.
 * Valida si es un Código de Servicio nuevo (creando su entrada en el catálogo 
 * oficial si es necesario), enlaza la documentación, actualiza el estado 
 * y bloquea el paquete para evitar modificaciones futuras.
 */

function main() {
    // 1. Confirmación de ejecución
    var userConfirmation = Session.Prompt("¿Está seguro de que desea CERRAR DEFINITIVAMENTE este proyecto?", promptYESNO);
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
    if (statusCS !== ESTADO_LIDER_CONTROL_NOTIFICADO_CIERRE) {
        Session.Prompt("El Código de Servicio debe estar en estado '" + ESTADO_LIDER_CONTROL_NOTIFICADO_CIERRE + "' para poder ser cerrado.", promptOK);
        return;
    }

    // 5. Ejecución (Start Script)
    startScript("DAT_LiderControl Cerrar Proyecto");
    Session.Output("Procesando cierre de proyecto para el CS: " + csPkg.Name + "...");

    try {
        // 5.1 Verificar si el CS ya tiene un enlace al catálogo oficial
        var catalogGuid = getElementTagValue(csPkg.Element, NOMBRE_TAG_CS_DEL_CATALOGO);

        if (catalogGuid === "") {
            Session.Output("  No se encontró referencia en el catálogo oficial. Creando una nueva entrada...");
            
            // Obtener los objetos Package a partir de los GUIDs
            var templatePkg = Repository.GetPackageByGuid(GUID_PAQUETE_PLANTILLA_EPICA_VACIA);
            var targetCatalogPkg = Repository.GetPackageByGuid(GUID_PAQUETE_CATALOGO_OFICIAL_CS);

            if (!templatePkg || !targetCatalogPkg) {
                throw new Error("No se pudo ubicar la plantilla vacía o la carpeta del catálogo oficial usando los GUIDs provistos.");
            }

            // Clonar el paquete usando la función de Datos-Lib
            var clonedPkg = clonePackage(templatePkg, targetCatalogPkg, csPkg.Name);
            
            // Refrescar el GUID con el del nuevo paquete creado
            catalogGuid = clonedPkg.PackageGUID;

            // Setear el tag en el Código de Servicio actual con el nuevo GUID
            Session.Output("  Actualizando el tag '" + NOMBRE_TAG_CS_DEL_CATALOGO + "'...");
            updateTag(csPkg.Element, NOMBRE_TAG_CS_DEL_CATALOGO, catalogGuid, "");
        }

        // 5.2 Enlazar el CS del catálogo con la documentación más reciente
        Session.Output("  Enlazando la documentación reciente con el catálogo oficial...");
        var officialCatalogPkg = Repository.GetPackageByGuid(catalogGuid);
        
        if (officialCatalogPkg && officialCatalogPkg.Element) {
            updateTag(officialCatalogPkg.Element, NOMBRE_TAG_DOC_MAS_RECIENTE, csPkg.PackageGUID, "");
			changeServiceCodeStatus(
				officialCatalogPkg, 
				ESTADO_CS_PRODUCTIVO, 
				NOMBRE_TAG_T_CS_PRODUCTIVO, 
				NOMBRE_TAG_U_CS_PRODUCTIVO,
				NOMBRE_TAG_C_CS_PRODUCTIVO
			);
        } else {
            Session.Output("  [ADVERTENCIA] No se pudo recuperar el paquete oficial del catálogo para setear la documentación más reciente.");
        }

        // 5.3 Cambiar estado del Código de Servicio a "Proyecto cerrado con éxito"
        Session.Output("  Actualizando estado a '" + ESTADO_PROYECTO_CERRADO_CON_EXITO + "'...");
        changeServiceCodeStatus(
            csPkg, 
            ESTADO_PROYECTO_CERRADO_CON_EXITO, 
            NOMBRE_TAG_T_PROYECTO_CERRADO_CON_EXITO, 
            NOMBRE_TAG_U_PROYECTO_CERRADO_CON_EXITO,
            NOMBRE_TAG_C_PROYECTO_CERRADO_CON_EXITO
        );

        // 5.4 Bloquear el paquete (y su jerarquía) usando el grupo Líder de control
        Session.Output("  Aplicando bloqueos de seguridad al paquete...");
        lockPackage(csPkg, GRUPO_LIDER_CONTROL);

        Session.Output("  " + CHAR_CHECK + " Proceso de cierre completado con éxito.");
        endScript();

        Session.Prompt("El proyecto ha sido CERRADO CON ÉXITO. Se ha vinculado al catálogo oficial, el estado se ha actualizado y el paquete ha sido bloqueado de forma segura.", promptOK);

    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " Error inesperado: " + e.message);
        endScript();
        Session.Prompt("Ocurrió un error al procesar el cierre del proyecto. Revise la consola para más detalles.", promptOK);
    }
}

main();