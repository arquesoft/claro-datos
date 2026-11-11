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
 */
function validateOperationsDocumentation(csPackage /* : EA.Package */) {
    runFullValidationMT(csPackage);
}