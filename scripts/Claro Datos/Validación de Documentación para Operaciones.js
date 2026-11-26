!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Validación-MT-Lib

/**
 * Validación de Documentación para Operaciones
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Script de validación principal para la función de negocio 
 * de Documentación de Operaciones (Manual Técnico).
 */

/**
 * Método de validación principal (Orquestador).
 * Retorna true si TODAS las validaciones son exitosas.
 */
function validateOperationsDocumentation(csPackage /* : EA.Package */) /* : boolean */ {
    return runFullValidationMT(csPackage);
}

/**
 * Nombre usado por 'DAT_Operaciones Validación Automática Manual Técnico'.
 */
function validateDocumentationOperaciones(csPackage /* : EA.Package */) /* : boolean */ {
    return validateOperationsDocumentation(csPackage);
}
