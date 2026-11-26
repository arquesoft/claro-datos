!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Validación-MFD-Lib
!INC Claro Datos.Validación-AYD-Lib
!INC Claro Datos.Validación-ANS-Lib
!INC Claro Datos.Validación-MT-Lib

/**
 * Validación de Documentación
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Script de validación principal para la función de negocio 
 * de Documentación (Mapa Fuente Destino, Arquitectura y Diseño, ANSs y Manual Técnico).
 */

/**
 * Método de validación principal (Orquestador).
 * Retorna true si TODAS las validaciones son exitosas.
 */
function validateDocumentation(csPackage /* : EA.Package */) /* : boolean */ {
    var allValid = true;
    allValid = runFullValidationAYD(csPackage) && allValid;
    allValid = runFullValidationMFD(csPackage) && allValid;
    allValid = runFullValidationANS(csPackage) && allValid;
    allValid = runFullValidationMT(csPackage) && allValid;
    // Preparación para la integración al catálogo (modo simulación)
    allValid = validateCatalogReadiness() && allValid;
    return allValid;
}
