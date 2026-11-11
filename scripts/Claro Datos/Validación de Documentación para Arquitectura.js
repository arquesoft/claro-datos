!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Validación-MFD-Lib
!INC Claro Datos.Validación-AYD-Lib
!INC Claro Datos.Validación-ANS-Lib

/**
 * Validación de Documentación para Arquitectura
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Script de validación principal para la función de negocio 
 * de Documentación de Arquitectura (Mapa Fuente Destino, Arquitectura y Diseño, y ANSs).
 */

/**
 * Método de validación principal (Orquestador).
 */
function validateArchitectureDocumentation(csPackage /* : EA.Package */) {
    runFullValidationAYD(csPackage);
    runFullValidationANS(csPackage);
    runFullValidationMFD(csPackage);
}