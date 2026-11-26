!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Validación-PPT-Lib

/**
 * Validación de Presentación Comité
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Script de validación principal para la función de negocio 
 * de Presentación Comité. Contiene la orquestación de reglas de validación específicas.
 */

/**
 * Método de validación principal (Orquestador).
 * Retorna true si TODAS las validaciones individuales son exitosas.
 */
function validateCommitteePresentation(csPackage /* : EA.Package */) /* : boolean */ {
    return runFullValidationPPT(csPackage);
}
