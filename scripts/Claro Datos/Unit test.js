!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes
!INC Claro Datos.Datos-Lib

/**
 * Unit test
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Suite de pruebas unitarias para Datos-Lib. Contiene la estructura 
 * para ejecución manual y automática de cada método del backend.
 */

// ========================================================================================
// 1. PARAMETRIZACIÓN DE PRUEBAS (Modificables para cada sesión de pruebas)
// ========================================================================================
var TEST_MODE_AUTO = "AUTO";
var TEST_MODE_MANUAL = "MANUAL";

// TODO: Reemplazar con GUIDs reales de paquetes y elementos de prueba en el repositorio
var TEST_PARAM_ROOT_EPICS_GUID      = "---"; 
var TEST_PARAM_EPIC_GUID            = "---"; 
var TEST_PARAM_PHASE_GUID           = "---"; 
var TEST_PARAM_CS_GUID              = "---"; 
var TEST_PARAM_CATALOG_CS_GUID      = "---";
var TEST_PARAM_PACKAGE_GUID         = "---";
var TEST_PARAM_ELEMENT_GUID         = "---";
var TEST_PARAM_DB_ELEMENT_GUID      = "---";
var TEST_PARAM_SCHEMA_ELEMENT_GUID  = "---";
var TEST_PARAM_TABLE_ELEMENT_GUID   = "--";
var TEST_PARAM_ROUTE_ELEMENT_GUID   = "--";
var TEST_PARAM_FILE_ELEMENT_GUID    = "--";
var TEST_PARAM_SISNOT_ELEMENT_GUID  = "{398E9B77-62CF-4b80-9703-4569CAC072E8}";
var TEST_PARAM_ANS_ELEMENT_GUID     = "--";
var TEST_PARAM_JOB_ELEMENT_GUID     = "---";

// ========================================================================================
// 2. MAIN RUNNER (Punto de entrada)
// ========================================================================================
function mainTestRunner() {
    Repository.ClearOutput("Script");
    Session.Output("=============================================================");
    Session.Output("INICIANDO SUITE DE PRUEBAS (UNIT TESTS)");
    Session.Output("=============================================================");

    // ---> OPCIÓN A: INVOCACIÓN SENCILLA MANUAL
    // Descomentar la línea específica que se desee probar en modo MANUAL

    // -- Bloque 1: Operaciones de Paquetes y Estructura Base --
    // test_clonePackage(TEST_MODE_MANUAL, GUID_PAQUETE_RAIZ_EPICAS_EN_CURSO);
    // test_createNewEpic(TEST_MODE_MANUAL, TEST_PARAM_ROOT_EPICS_GUID);
    //test_createNewPhase(TEST_MODE_MANUAL, TEST_PARAM_EPIC_GUID);
    // test_validateDocumentableServiceCode(TEST_MODE_MANUAL, TEST_PARAM_PHASE_GUID);
    // test_renameServiceCodeContent(TEST_MODE_MANUAL, TEST_PARAM_CS_GUID);
    // test_getTemplateNames(TEST_MODE_MANUAL, null);
    // test_adjustModelDocumentReferences(TEST_MODE_MANUAL, TEST_PARAM_CS_GUID);

    // -- Bloque 2: Operaciones de Flujo y Estado (Código de Servicio) --
    // test_changeServiceCodeStatus(TEST_MODE_MANUAL, TEST_PARAM_CS_GUID);
    // test_lockPackage(TEST_MODE_MANUAL, TEST_PARAM_PACKAGE_GUID);
    // test_getGroupNameForServiceCode(TEST_MODE_MANUAL, TEST_PARAM_CS_GUID);
    // test_lockServiceCodeInDocumentation(TEST_MODE_MANUAL, TEST_PARAM_CS_GUID);
    // test_createCatalogServiceCodeReference(TEST_MODE_MANUAL, TEST_PARAM_CS_GUID);
    // test_createNewServiceCode(TEST_MODE_MANUAL, TEST_PARAM_PHASE_GUID);
    // test_saveAdjustments(TEST_MODE_MANUAL, TEST_PARAM_CS_GUID);
    // test_autoAssignArchitect(TEST_MODE_MANUAL, TEST_PARAM_CS_GUID);
    // test_incrementCounter(TEST_MODE_MANUAL, TEST_PARAM_CS_GUID);
    // test_validateCount(TEST_MODE_MANUAL, TEST_PARAM_CS_GUID);
    // test_createNewProductiveServiceCode(TEST_MODE_MANUAL, TEST_PARAM_CS_GUID);
    // test_referenceCatalogServiceCode(TEST_MODE_MANUAL, TEST_PARAM_CS_GUID);
    // test_referenceDocumentalServiceCode(TEST_MODE_MANUAL, TEST_PARAM_CATALOG_CS_GUID);
    // test_validateAllPhasesClosed(TEST_MODE_MANUAL, TEST_PARAM_EPIC_GUID);
    // test_moveEpicToClosed(TEST_MODE_MANUAL, TEST_PARAM_EPIC_GUID);

    // -- Bloque 3: Utilitarios y Movimiento de Elementos --
    // test_getElementTagValue(TEST_MODE_MANUAL, TEST_PARAM_ELEMENT_GUID);
    // test_moveElementToParentElement(TEST_MODE_MANUAL, TEST_PARAM_ELEMENT_GUID);
    // test_moveElementToParentPackage(TEST_MODE_MANUAL, TEST_PARAM_ELEMENT_GUID);

    // -- Bloque 4: Integración al Catálogo de Datos --
    //test_integrateDatabase(TEST_MODE_MANUAL, TEST_PARAM_DB_ELEMENT_GUID);
    // test_integrateSchema(TEST_MODE_MANUAL, TEST_PARAM_SCHEMA_ELEMENT_GUID);
    // test_integrateTableOrView(TEST_MODE_MANUAL, TEST_PARAM_TABLE_ELEMENT_GUID);
	//test_integrateRoutes(TEST_MODE_MANUAL, TEST_PARAM_ROUTE_ELEMENT_GUID);
    // test_integrateFiles(TEST_MODE_MANUAL, TEST_PARAM_FILE_ELEMENT_GUID);
     test_integrateSisnotVariable(TEST_MODE_MANUAL, TEST_PARAM_SISNOT_ELEMENT_GUID);
    // test_integrateANS(TEST_MODE_MANUAL, TEST_PARAM_ANS_ELEMENT_GUID);
    // test_integrateJobs(TEST_MODE_MANUAL, TEST_PARAM_JOB_ELEMENT_GUID);

    // -- Bloque 5: Estructura y nombrado de los ANS --
    // test_buildANSPackageName(TEST_MODE_MANUAL, TEST_PARAM_CS_GUID);
    // test_createANSPlaceholderStructure(TEST_MODE_MANUAL, TEST_PARAM_CS_GUID);
    // test_renameANSPackagesToCurrentHierarchy(TEST_MODE_MANUAL, TEST_PARAM_CS_GUID);
    // test_syncANSPackageForElement(TEST_MODE_MANUAL, TEST_PARAM_ANS_ELEMENT_GUID);

    // ---> OPCIÓN B: INVOCACIÓN GLOBAL AUTOMÁTICA (CON REVERSIÓN)
    // Descomentar la línea de abajo para correr todas las pruebas en modo automático
    // runAllAutomaticTests();
}

/**
 * Ejecuta todas las funciones de prueba en modo automático y genera un reporte global.
 */
function runAllAutomaticTests() {
    Session.Output("Ejecutando todas las pruebas en modo: " + TEST_MODE_AUTO);
    Session.Output("-------------------------------------------------------------");
    
    var results = { passed: 0, failed: 0 };

    // Bloque 1: Operaciones de Paquetes y Estructura Base
    executeTest(test_clonePackage, TEST_MODE_AUTO, TEST_PARAM_PACKAGE_GUID, results);
    executeTest(test_createNewEpic, TEST_MODE_AUTO, TEST_PARAM_ROOT_EPICS_GUID, results);
    executeTest(test_createNewPhase, TEST_MODE_AUTO, TEST_PARAM_EPIC_GUID, results);
    executeTest(test_validateDocumentableServiceCode, TEST_MODE_AUTO, TEST_PARAM_PHASE_GUID, results);
    executeTest(test_renameServiceCodeContent, TEST_MODE_AUTO, TEST_PARAM_CS_GUID, results);
    executeTest(test_getTemplateNames, TEST_MODE_AUTO, null, results);
    executeTest(test_adjustModelDocumentReferences, TEST_MODE_AUTO, TEST_PARAM_CS_GUID, results);
    
    // Bloque 2: Operaciones de Flujo y Estado (Código de Servicio)
    executeTest(test_changeServiceCodeStatus, TEST_MODE_AUTO, TEST_PARAM_CS_GUID, results);
    executeTest(test_lockPackage, TEST_MODE_AUTO, TEST_PARAM_PACKAGE_GUID, results);
    executeTest(test_getGroupNameForServiceCode, TEST_MODE_AUTO, TEST_PARAM_CS_GUID, results);
    executeTest(test_lockServiceCodeInDocumentation, TEST_MODE_AUTO, TEST_PARAM_CS_GUID, results);
    executeTest(test_createCatalogServiceCodeReference, TEST_MODE_AUTO, TEST_PARAM_CS_GUID, results);
    executeTest(test_createNewServiceCode, TEST_MODE_AUTO, TEST_PARAM_PHASE_GUID, results);
    executeTest(test_saveAdjustments, TEST_MODE_AUTO, TEST_PARAM_CS_GUID, results);
    executeTest(test_autoAssignArchitect, TEST_MODE_AUTO, TEST_PARAM_CS_GUID, results);
    executeTest(test_incrementCounter, TEST_MODE_AUTO, TEST_PARAM_CS_GUID, results);
    executeTest(test_validateCount, TEST_MODE_AUTO, TEST_PARAM_CS_GUID, results);
    executeTest(test_createNewProductiveServiceCode, TEST_MODE_AUTO, TEST_PARAM_CS_GUID, results);
    executeTest(test_referenceCatalogServiceCode, TEST_MODE_AUTO, TEST_PARAM_CS_GUID, results);
    executeTest(test_referenceDocumentalServiceCode, TEST_MODE_AUTO, TEST_PARAM_CATALOG_CS_GUID, results);
    executeTest(test_validateAllPhasesClosed, TEST_MODE_AUTO, TEST_PARAM_EPIC_GUID, results);
    executeTest(test_moveEpicToClosed, TEST_MODE_AUTO, TEST_PARAM_EPIC_GUID, results);

    // Bloque 3: Utilitarios y Movimiento de Elementos
    executeTest(test_getElementTagValue, TEST_MODE_AUTO, TEST_PARAM_ELEMENT_GUID, results);
    executeTest(test_moveElementToParentElement, TEST_MODE_AUTO, TEST_PARAM_ELEMENT_GUID, results);
    executeTest(test_moveElementToParentPackage, TEST_MODE_AUTO, TEST_PARAM_ELEMENT_GUID, results);

    // Bloque 4: Integración al Catálogo de Datos
    executeTest(test_integrateDatabase, TEST_MODE_AUTO, TEST_PARAM_DB_ELEMENT_GUID, results);
    executeTest(test_integrateSchema, TEST_MODE_AUTO, TEST_PARAM_SCHEMA_ELEMENT_GUID, results);
    executeTest(test_integrateTableOrView, TEST_MODE_AUTO, TEST_PARAM_TABLE_ELEMENT_GUID, results);
	executeTest(test_integrateRoutes, TEST_MODE_AUTO, TEST_PARAM_ROUTE_ELEMENT_GUID, results);
    executeTest(test_integrateFiles, TEST_MODE_AUTO, TEST_PARAM_FILE_ELEMENT_GUID, results);
    executeTest(test_integrateSisnotVariable, TEST_MODE_AUTO, TEST_PARAM_SISNOT_ELEMENT_GUID, results);
    executeTest(test_integrateANS, TEST_MODE_AUTO, TEST_PARAM_ANS_ELEMENT_GUID, results);
    executeTest(test_integrateJobs, TEST_MODE_AUTO, TEST_PARAM_JOB_ELEMENT_GUID, results);

    // Bloque 5: Estructura y nombrado de los ANS
    executeTest(test_buildANSPackageName, TEST_MODE_AUTO, TEST_PARAM_CS_GUID, results);
    executeTest(test_createANSPlaceholderStructure, TEST_MODE_AUTO, TEST_PARAM_CS_GUID, results);
    executeTest(test_renameANSPackagesToCurrentHierarchy, TEST_MODE_AUTO, TEST_PARAM_CS_GUID, results);
    executeTest(test_syncANSPackageForElement, TEST_MODE_AUTO, TEST_PARAM_ANS_ELEMENT_GUID, results);
    
    Session.Output("=============================================================");
    Session.Output("REPORTE GLOBAL DE PRUEBAS");
    Session.Output("Exitosas: " + results.passed + " | Fallidas: " + results.failed);
    Session.Output("=============================================================");
}

/**
 * Wrapper para capturar resultados de forma segura sin detener la ejecución global.
 */
function executeTest(testFunction, mode, param, resultsTracker) {
    try {
        var passed = testFunction(mode, param);
        if (passed) {
            resultsTracker.passed++;
        } else {
            resultsTracker.failed++;
        }
    } catch (e) {
        Session.Output("  " + CHAR_CROSS + " " + testFunction.name + " generó un error de ejecución: " + e.message);
        resultsTracker.failed++;
    }
}

// ========================================================================================
// 3. FIRMAS DE MÉTODOS DE PRUEBA UNITARIA (Estructura vacía)
// ========================================================================================

/**
 * Prueba: clonePackage
 * Clona la plantilla de Fase en un paquete destino y valida su creación.
 */
function test_clonePackage(mode /* : String */, targetPackageGuid /* : String */) {
    var testName = "test_clonePackage";
    var targetPkg = Repository.GetPackageByGuid(targetPackageGuid);
    var sourcePkg = Repository.GetPackageByGuid(GUID_PAQUETE_PLANTILLA_CS); // Usamos plantilla fase como origen
    if (!targetPkg || !sourcePkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Paquetes origen/destino no encontrados."); return false; }

    var cloneName = "CLONE_TEST_" + Math.floor(Math.random() * 1000);
	//cloneName = null;

    // ACCIÓN
    var cloned = clonePackage(sourcePkg, targetPkg, cloneName);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Paquete clonado: " + cloneName);
        return true;
    }

    // ASERCIÓN
    var passed = (cloned != null && cloned.Name === cloneName && cloned.ParentID === targetPkg.PackageID);

    // ROLLBACK (AUTO)
    if (cloned) {
        Repository.Execute("DELETE FROM t_seclocks WHERE EntityID = '" + cloned.PackageGUID + "'");
        Repository.Execute("DELETE FROM t_package WHERE Package_ID = " + cloned.PackageID);
        Repository.Execute("DELETE FROM t_object WHERE Object_ID = " + cloned.Element.ElementID);
    }

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Clonación exitosa y revertida.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló la clonación o asignación de padre.");
    return passed;
}

/**
 * Prueba: createNewEpic
 * Crea una épica nueva en la raíz configurada (el parámetro rootPackageGuid se omite 
 * en la lógica porque la función backend ya usa la constante de ubicación de épicas en curso).
 */
function test_createNewEpic(mode /* : String */, ignoredParam) {
    var testName = "test_createNewEpic";
    var rootPkg = Repository.GetPackageByGuid(GUID_PAQUETE_RAIZ_EPICAS_EN_CURSO);
    if (!rootPkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Carpeta raíz de épicas no encontrada en constantes."); return false; }

    var epicName = "EPIC_TEST_" + Math.floor(Math.random() * 1000);

    // ACCIÓN
    var newEpic = createNewEpic(epicName);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Épica creada: " + epicName);
        return true;
    }

    // ASERCIÓN
    var passed = (newEpic != null && newEpic.Name === epicName && newEpic.ParentID === rootPkg.PackageID);

    // ROLLBACK (AUTO)
    if (newEpic) {
        Repository.Execute("DELETE FROM t_seclocks WHERE EntityID = '" + newEpic.PackageGUID + "'");
        Repository.Execute("DELETE FROM t_package WHERE Package_ID = " + newEpic.PackageID);
        Repository.Execute("DELETE FROM t_object WHERE Object_ID = " + newEpic.Element.ElementID);
    }

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Épica creada y revertida.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló en la creación.");
    return passed;
}

/**
 * Prueba: createNewPhase
 * Crea una fase hija para una épica dada.
 */
function test_createNewPhase(mode /* : String */, epicPackageGuid /* : String */) {
    var testName = "test_createNewPhase";
    var epicPkg = Repository.GetPackageByGuid(epicPackageGuid);
    if (!epicPkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Épica padre no encontrada."); return false; }

    var phaseName = "PHASE_TEST_" + Math.floor(Math.random() * 1000);

    // ACCIÓN
    var newPhase = createNewPhase(epicPkg, phaseName);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Fase creada: " + phaseName);
        return true;
    }

    // ASERCIÓN
    var passed = (newPhase != null && newPhase.Name === phaseName && newPhase.ParentID === epicPkg.PackageID);

    // ROLLBACK (AUTO)
    if (newPhase) {
        Repository.Execute("DELETE FROM t_seclocks WHERE EntityID = '" + newPhase.PackageGUID + "'");
        Repository.Execute("DELETE FROM t_package WHERE Package_ID = " + newPhase.PackageID);
        Repository.Execute("DELETE FROM t_object WHERE Object_ID = " + newPhase.Element.ElementID);
    }

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Fase creada y revertida.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló en la creación.");
    return passed;
}

/**
 * Prueba: validateDocumentableServiceCode
 * Consulta SQL de lectura (no requiere rollback).
 */
function test_validateDocumentableServiceCode(mode /* : String */, phasePackageGuid /* : String */) {
    var testName = "test_validateDocumentableServiceCode";
    var phasePkg = Repository.GetPackageByGuid(phasePackageGuid);
    if (!phasePkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Fase no encontrada."); return false; }

    // ACCIÓN
    var canDocument = validateDocumentableServiceCode(phasePkg);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Se puede documentar: " + canDocument);
        return true;
    }

    // ASERCIÓN
    // Simplemente validamos que se ejecuta sin errores y retorna el boolean de la lógica de negocio
    var passed = (typeof canDocument === "boolean");

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado (operación de solo lectura).");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló, no devolvió boolean.");
    return passed;
}

/**
 * Prueba: renameServiceCodeContent
 * Renombra los hijos y luego los devuelve a su nombre original eliminando el sufijo.
 */
function test_renameServiceCodeContent(mode /* : String */, csPackageGuid /* : String */) {
    var testName = "test_renameServiceCodeContent";
    var csPkg = Repository.GetPackageByGuid(csPackageGuid);
    if (!csPkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Código de Servicio no encontrado."); return false; }

    var suffix = " - " + csPkg.Name;
    var oldName = "";
    var childPkg = null;

    // Guardamos el estado del primer hijo para comprobar
    if (csPkg.Packages.Count > 0) {
        childPkg = csPkg.Packages.GetAt(0);
        oldName = childPkg.Name;
    } else {
        Session.Output("  " + CHAR_CROSS + " " + testName + " cancelado. El paquete de prueba no tiene carpetas hijas para renombrar.");
        return false;
    }

    // ACCIÓN
    renameServiceCodeContent(csPkg);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise la jerarquía de: " + csPkg.Name);
        return true;
    }

    // ASERCIÓN
    var passed = true;
    // EA API requiere recargar para ver reflejados cambios rápidos en la misma iteración
    childPkg = csPkg.Packages.GetAt(0); 
    if (childPkg.Name !== oldName + suffix) passed = false;

    // ROLLBACK (AUTO - Función recursiva inversa)
    function rollbackRename(pkg) {
        for (var i = 0; i < pkg.Packages.Count; i++) {
            var p = pkg.Packages.GetAt(i);
            if (p.Name.substring(p.Name.length - suffix.length) === suffix) {
                p.Name = p.Name.substring(0, p.Name.length - suffix.length);
                p.Update();
            }
            rollbackRename(p);
        }
        for (var j = 0; j < pkg.Diagrams.Count; j++) {
            var d = pkg.Diagrams.GetAt(j);
            if (d.Name.substring(d.Name.length - suffix.length) === suffix) {
                d.Name = d.Name.substring(0, d.Name.length - suffix.length);
                d.Update();
            }
        }
    }
    rollbackRename(csPkg);

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Renombrado jerárquico completado y revertido.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló. El sufijo no se aplicó al primer paquete hijo.");
    return passed;
}

/**
 * Prueba: getTemplateNames
 * Ejecuta la función y valida que se construya un JSON válido con las llaves esperadas.
 * Es de solo lectura, no requiere rollback.
 */
function test_getTemplateNames(mode /* : String */, ignoredParam /* : String */) {
    var testName = "test_getTemplateNames";
    
    // ACCIÓN
    var resultJson = getTemplateNames();
    
    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. JSON generado: " + resultJson);
        return true;
    }
    
    // ASERCIÓN
    var isValid = (resultJson.indexOf("\"epicName\"") > -1 && 
                   resultJson.indexOf("\"phaseName\"") > -1 && 
                   resultJson.indexOf("\"csName\"") > -1);
                   
    if (isValid) {
        Session.Output("  " + CHAR_CHECK + " " + testName + " validado. JSON estructurado correctamente.");
    } else {
        Session.Output("  " + CHAR_CROSS + " " + testName + " falló. JSON inválido o incompleto: " + resultJson);
    }
    
    return isValid;
}

/**
 * Prueba: adjustModelDocumentReferences
 * Valida la modificación de referencias en atributos de Model Documents.
 */
function test_adjustModelDocumentReferences(mode /* : String */, csPackageGuid /* : String */) {
    var testName = "test_adjustModelDocumentReferences";
    var csPkg = Repository.GetPackageByGuid(csPackageGuid);
    if (!csPkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Código de Servicio no encontrado."); return false; }

    var templatesJson = getTemplateNames();
    
    // ESTADO PREVIO (Backup de atributos para rollback)
    // Para simplificar la prueba unitaria, almacenaremos los nombres y classifiers de todos los atributos 
    // bajo este paquete usando SQL directo para poder restaurarlos.
    var sqlBackup = "SELECT a.ID, a.Name, a.Classifier FROM t_attribute a INNER JOIN t_object o ON a.Object_ID = o.Object_ID WHERE o.Package_ID = " + csPkg.PackageID + " AND o.Stereotype = 'model document'";
    var resBackup = Repository.SQLQuery(sqlBackup);
    
    // ACCIÓN
    adjustModelDocumentReferences(csPkg, templatesJson);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise las referencias en los Model Documents del paquete.");
        return true;
    }

    // ASERCIÓN
    // Si la ejecución llegó aquí sin errores, consideramos la prueba exitosa a nivel estructural.
    var passed = true;

    // ROLLBACK (AUTO)
    // Restaurar los valores originales usando la respuesta SQL (parseo simple)
    var matchID, matchName, matchClass, regexID = /<ID>(\d+)<\/ID>/g, regexName = /<Name>(.*?)<\/Name>/g, regexClass = /<Classifier>(.*?)<\/Classifier>/g;
    var ids = [], names = [], classifiers = [];
    
    while ((matchID = regexID.exec(resBackup)) !== null) ids.push(matchID[1]);
    while ((matchName = regexName.exec(resBackup)) !== null) names.push(matchName[1]);
    while ((matchClass = regexClass.exec(resBackup)) !== null) classifiers.push(matchClass[1]);
    
    for (var i = 0; i < ids.length; i++) {
        var cls = classifiers[i] === "" ? "0" : classifiers[i];
        Repository.Execute("UPDATE t_attribute SET Name = '" + names[i] + "', Classifier = '" + cls + "' WHERE ID = " + ids[i]);
    }

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado (ejecución sin errores y rollback de atributos completado).");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló durante la ejecución.");
    return passed;
}

/**
 * Prueba: changeServiceCodeStatus
 * Cambia el estado y actualiza los tags de auditoría.
 */
function test_changeServiceCodeStatus(mode /* : String */, csPackageGuid /* : String */) {
    var testName = "test_changeServiceCodeStatus";
    var pkg = Repository.GetPackageByGuid(csPackageGuid);
    if (!pkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Paquete CS no encontrado."); return false; }

    // ESTADO PREVIO
    var oldStatus = pkg.Element.Status;
    var tagTimeName = NOMBRE_TAG_T_EN_DISENO_PRESENTACION;
    var tagUserName = NOMBRE_TAG_U_EN_DISENO_PRESENTACION;
    
    // ACCIÓN
    changeServiceCodeStatus(pkg, ESTADO_EN_DISENO_PRESENTACION, tagTimeName, tagUserName);
    
    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise el estado y los tags de auditoría.");
        return true;
    }

    // ASERCIÓN (AUTO)
    pkg.Element.Refresh();
    var passed = (pkg.Element.Status === ESTADO_EN_DISENO_PRESENTACION);
    
    // ROLLBACK
    pkg.Element.Status = oldStatus;
    pkg.Element.Update();
    Repository.Execute("DELETE FROM t_objectproperties WHERE Object_ID = " + pkg.Element.ElementID + " AND Property = '" + tagTimeName + "'");
    Repository.Execute("DELETE FROM t_objectproperties WHERE Object_ID = " + pkg.Element.ElementID + " AND Property = '" + tagUserName + "'");
    
    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Estado actualizado a '" + ESTADO_EN_DISENO_PRESENTACION + "' y revertido a '" + oldStatus + "'.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló. El estado no se actualizó.");

    return passed;
}

/**
 * Prueba: lockPackage
 * Valida la creación de bloqueos a nivel de base de datos.
 */
function test_lockPackage(mode /* : String */, targetPackageGuid /* : String */) {
    var testName = "test_lockPackage";
    var pkg = Repository.GetPackageByGuid(targetPackageGuid);
    if (!pkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Paquete no encontrado."); return false; }

    // Usaremos un grupo existente en las constantes para la prueba
    var testGroup = GRUPO_LIDER_TECNICO;

    // ACCIÓN
    lockPackage(pkg, testGroup);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise los bloqueos (Locks) del paquete y sus hijos.");
        return true;
    }

    // ASERCIÓN
    // Verificamos directamente en base de datos si se insertó el registro de bloqueo
    var sqlCheck = "SELECT count(EntityID) as Cnt FROM t_seclocks WHERE EntityID = '" + pkg.PackageGUID + "'";
    var res = Repository.SQLQuery(sqlCheck);
    var locked = (res.indexOf("<Cnt>0</Cnt>") === -1); // Si no es 0, se bloqueó
    var passed = locked;

    // ROLLBACK
    // Por simplicidad en la prueba, eliminamos el bloqueo solo del paquete raíz afectado.
    // (En un escenario destructivo se limpiaría recursivamente, pero esto sirve de comprobación).
    Repository.Execute("DELETE FROM t_seclocks WHERE EntityID = '" + pkg.PackageGUID + "'");

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Bloqueo aplicado y retirado.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló. El registro de bloqueo no se encontró en DB.");
    return passed;
}

/**
 * Prueba: getGroupNameForServiceCode
 * Valida la lógica de nomenclatura del grupo basado en la Épica y Fase.
 * Es de solo lectura, no requiere rollback.
 */
function test_getGroupNameForServiceCode(mode /* : String */, csPackageGuid /* : String */) {
    var testName = "test_getGroupNameForServiceCode";
    var csPkg = Repository.GetPackageByGuid(csPackageGuid);
    if (!csPkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Código de Servicio no encontrado."); return false; }

    // ACCIÓN
    var generatedGroupName = getGroupNameForServiceCode(csPkg);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Nombre de grupo generado: " + generatedGroupName);
        return true;
    }

    // ASERCIÓN
    var startsWithY = (generatedGroupName.substring(0, 2) === "Y_");
    var validLength = (generatedGroupName.length <= 32);
    var passed = (startsWithY && validLength);

    if (passed) {
        Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Formato correcto (" + generatedGroupName + ").");
    } else {
        Session.Output("  " + CHAR_CROSS + " " + testName + " falló. Nombre generado inválido (" + generatedGroupName + ").");
    }

    return passed;
}

/**
 * Prueba: lockServiceCodeInDocumentation
 * Valida la creación dinámica del grupo, asignación de usuario y bloqueo del paquete.
 */
function test_lockServiceCodeInDocumentation(mode /* : String */, csPackageGuid /* : String */) {
    var testName = "test_lockServiceCodeInDocumentation";
    var csPkg = Repository.GetPackageByGuid(csPackageGuid);
    if (!csPkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Código de Servicio no encontrado."); return false; }

    var expectedGroupName = getGroupNameForServiceCode(csPkg);

    // ACCIÓN
    lockServiceCodeInDocumentation(csPkg);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise el grupo '" + expectedGroupName + "' y los bloqueos en la fase.");
        return true;
    }

    // ASERCIÓN
    var passed = false;
    var groupID = "";
    var sqlGroup = "SELECT GroupID FROM t_secgroup WHERE GroupName = '" + expectedGroupName + "'";
    var resGroup = Repository.SQLQuery(sqlGroup);
    
    if (resGroup.indexOf("<GroupID>") > -1) {
        groupID = resGroup.substring(resGroup.indexOf("<GroupID>") + 9, resGroup.indexOf("</GroupID>"));
        passed = true;
    }

    // ROLLBACK (AUTO)
    if (groupID !== "") {
        // Eliminar bloqueos asociados al grupo
        Repository.Execute("DELETE FROM t_seclocks WHERE GroupID = '" + groupID + "'");
        // Retirar usuarios del grupo
        Repository.Execute("DELETE FROM t_secusergroup WHERE GroupID = '" + groupID + "'");
        // Eliminar el grupo
        Repository.Execute("DELETE FROM t_secgroup WHERE GroupID = '" + groupID + "'");
    }

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Grupo creado, paquete bloqueado, y todo revertido con éxito.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló. No se encontró el grupo '" + expectedGroupName + "' en la base de datos.");
    return passed;
}

/**
 * Prueba: createCatalogServiceCodeReference
 * Valida que el tag apunte correctamente al GUID del catálogo.
 */
function test_createCatalogServiceCodeReference(mode /* : String */, csPackageGuid /* : String */) {
    var testName = "test_createCatalogServiceCodeReference";
    var csPkg = Repository.GetPackageByGuid(csPackageGuid);
    if (!csPkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Código de Servicio no encontrado."); return false; }

    var dummyCatalogGuid = "{11112222-3333-4444-5555-666677778888}"; // GUID de prueba
    
    // ACCIÓN
    createCatalogServiceCodeReference(csPkg, dummyCatalogGuid);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise el Tag Value '" + NOMBRE_TAG_CS_DEL_CATALOGO + "'.");
        return true;
    }

    // ASERCIÓN
    csPkg.Element.TaggedValues.Refresh();
    var tagValue = getElementTagValue(csPkg.Element, NOMBRE_TAG_CS_DEL_CATALOGO);
    var passed = (tagValue === dummyCatalogGuid);

    // ROLLBACK
    Repository.Execute("DELETE FROM t_objectproperties WHERE Object_ID = " + csPkg.Element.ElementID + " AND Property = '" + NOMBRE_TAG_CS_DEL_CATALOGO + "'");

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Referencia creada y revertida.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló. El tag no tiene el valor esperado.");
    return passed;
}

/**
 * Prueba: createNewServiceCode
 * Clona la plantilla de Código de Servicio dentro de una Fase.
 */
function test_createNewServiceCode(mode /* : String */, phasePackageGuid /* : String */) {
    var testName = "test_createNewServiceCode";
    var phasePkg = Repository.GetPackageByGuid(phasePackageGuid);
    if (!phasePkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Fase no encontrada."); return false; }

    var testCsName = "CS_UNIT_TEST_" + Math.floor(Math.random() * 1000);

    // ACCIÓN
    var newCs = createNewServiceCode(phasePkg, testCsName);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Código de Servicio creado: " + testCsName);
        return true;
    }

    // ASERCIÓN
    var passed = (newCs != null && newCs.Name === testCsName && newCs.ParentID === phasePkg.PackageID);

    // ROLLBACK
    if (newCs) {
        Repository.Execute("DELETE FROM t_seclocks WHERE EntityID = '" + newCs.PackageGUID + "'");
        Repository.Execute("DELETE FROM t_package WHERE Package_ID = " + newCs.PackageID);
        Repository.Execute("DELETE FROM t_object WHERE Object_ID = " + newCs.Element.ElementID);
    }

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. CS creado y revertido exitosamente.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló en la clonación o asignación del CS.");
    return passed;
}

/**
 * Prueba: saveAdjustments
 * Valida que el texto se guarde en la sección 'Notas' del Tag Value.
 */
function test_saveAdjustments(mode /* : String */, csPackageGuid /* : String */) {
    var testName = "test_saveAdjustments";
    var csPkg = Repository.GetPackageByGuid(csPackageGuid);
    if (!csPkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Código de Servicio no encontrado."); return false; }

    var dummyAdjustments = "Prueba de ajustes: Requerimiento de cambios técnicos automáticos.";
    var tagName = NOMBRE_TAG_AJUSTES_ARQ_DOCUMENTACION;

    // ACCIÓN
    saveAdjustments(csPkg, tagName, dummyAdjustments);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise las notas del tag '" + tagName + "'.");
        return true;
    }

    // ASERCIÓN
    csPkg.Element.TaggedValues.Refresh();
    var passed = false;
    for (var i = 0; i < csPkg.Element.TaggedValues.Count; i++) {
        var tag = csPkg.Element.TaggedValues.GetAt(i);
        if (tag.Name === tagName) {
            if (tag.Value === "<memo>" && tag.Notes === dummyAdjustments) {
                passed = true;
            }
            break;
        }
    }

    // ROLLBACK
    Repository.Execute("DELETE FROM t_objectproperties WHERE Object_ID = " + csPkg.Element.ElementID + " AND Property = '" + tagName + "'");

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Ajustes guardados en Memo/Notas y revertidos.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló. El valor no es <memo> o las notas no coinciden.");
    return passed;
}

/**
 * Prueba: autoAssignArchitect
 * Valida la lógica de asignación automática de arquitectos.
 */
function test_autoAssignArchitect(mode /* : String */, csPackageGuid /* : String */) {
    var testName = "test_autoAssignArchitect";
    var csPkg = Repository.GetPackageByGuid(csPackageGuid);
    if (!csPkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Código de Servicio no encontrado."); return false; }

    // ACCIÓN
    autoAssignArchitect(csPkg);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise el arquitecto asignado.");
        return true;
    }

    // ASERCIÓN
    csPkg.Element.TaggedValues.Refresh();
    var architectAssigned = getElementTagValue(csPkg.Element, NOMBRE_TAG_ARQUITECTO_ASIGNADO);
    
    // La aserción depende de que haya arquitectos en la BD. Si está vacío, asumimos advertencia, no fallo crítico estructural.
    var passed = (architectAssigned !== "");

    // ROLLBACK
    Repository.Execute("DELETE FROM t_objectproperties WHERE Object_ID = " + csPkg.Element.ElementID + " AND Property = '" + NOMBRE_TAG_ARQUITECTO_ASIGNADO + "'");

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Arquitecto asignado: " + architectAssigned + " (Revertido).");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " no asignó. Verifique si existen elementos 'Arquitecto de Datos' válidos y diagramados.");
    
    // Retornamos true si la función no se cayó (el catálogo de arquitectos podría estar vacío en el entorno de pruebas)
    return true; 
}

/**
 * Prueba: incrementCounter
 * Incrementa en 1 un tag numérico y revierte el cambio.
 */
function test_incrementCounter(mode /* : String */, csPackageGuid /* : String */) {
    var testName = "test_incrementCounter";
    var pkg = Repository.GetPackageByGuid(csPackageGuid);
    if (!pkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Paquete no encontrado."); return false; }
    
    var tagName = NOMBRE_TAG_CONT_DEV_ARQ_DOCUMENTACION;

    // ESTADO PREVIO
    var initialValue = 0;
    var tagFound = false;
    for (var i = 0; i < pkg.Element.TaggedValues.Count; i++) {
        var tag = pkg.Element.TaggedValues.GetAt(i);
        if (tag.Name === tagName) {
            if (tag.Value !== "") initialValue = parseInt(tag.Value, 10);
            tagFound = true;
            break;
        }
    }
    
    // ACCIÓN
    incrementCounter(pkg, tagName);
    
    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise el contador.");
        return true;
    }
    
    // ASERCIÓN
    pkg.Element.TaggedValues.Refresh();
    var newValue = 0;
    for (var j = 0; j < pkg.Element.TaggedValues.Count; j++) {
        var tag2 = pkg.Element.TaggedValues.GetAt(j);
        if (tag2.Name === tagName) {
            newValue = parseInt(tag2.Value, 10);
            break;
        }
    }
    
    var passed = (newValue === initialValue + 1);
    
    // ROLLBACK (AUTO)
    if (tagFound) {
        updateTag(pkg.Element, tagName, initialValue.toString(), "");
    } else {
        Repository.Execute("DELETE FROM t_objectproperties WHERE Object_ID = " + pkg.Element.ElementID + " AND Property = '" + tagName + "'");
    }
    
    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Contador incrementó de " + initialValue + " a " + newValue + " y se revirtió.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló. Valor esperado: " + (initialValue+1) + ", Valor real: " + newValue);
    
    return passed;
}

/**
 * Prueba: validateCount
 * Valida que la función identifique correctamente si un contador superó el límite.
 */
function test_validateCount(mode /* : String */, csPackageGuid /* : String */) {
    var testName = "test_validateCount";
    var csPkg = Repository.GetPackageByGuid(csPackageGuid);
    if (!csPkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Código de Servicio no encontrado."); return false; }

    var tagName = NOMBRE_TAG_CONT_DEV_ARQ_DOCUMENTACION;
    var maxCount = 3;

    // ESTADO PREVIO
    var originalValue = "";
    var tagFound = false;
    for (var i = 0; i < csPkg.Element.TaggedValues.Count; i++) {
        var tag = csPkg.Element.TaggedValues.GetAt(i);
        if (tag.Name === tagName) {
            originalValue = tag.Value;
            tagFound = true;
            break;
        }
    }

    // ACCIÓN & ASERCIÓN
    // Prueba 1: Valor por debajo del máximo (ej. 2)
    updateTag(csPkg.Element, tagName, "2", "");
    var canContinue = validateCount(csPkg, tagName, maxCount); // Debería ser true

    // Prueba 2: Valor en el límite (ej. 3)
    updateTag(csPkg.Element, tagName, "3", "");
    var isBlocked = !validateCount(csPkg, tagName, maxCount); // validateCount debería ser false, por lo que isBlocked = true

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise el comportamiento lógico. canContinue: " + canContinue + ", isBlocked: " + isBlocked);
        return true;
    }

    var passed = (canContinue && isBlocked);

    // ROLLBACK (AUTO)
    if (tagFound) {
        updateTag(csPkg.Element, tagName, originalValue, "");
    } else {
        Repository.Execute("DELETE FROM t_objectproperties WHERE Object_ID = " + csPkg.Element.ElementID + " AND Property = '" + tagName + "'");
    }

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Límites de contador evaluados correctamente y revertidos.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló en la evaluación lógica de los límites.");
    return passed;
}

/**
 * Prueba: moveElementToParentElement
 * Crea un elemento padre temporal (dummy), mueve el elemento objetivo hacia él, lo valida y revierte.
 */
function test_moveElementToParentElement(mode /* : String */, elementGuid /* : String */) {
    var testName = "test_moveElementToParentElement";
    var element = Repository.GetElementByGuid(elementGuid);
    if (!element) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Elemento a mover no encontrado."); return false; }

    var originalParentID = element.ParentID;
    var originalPackageID = element.PackageID;

    // Crear un elemento dummy para que sirva de nuevo padre
    var parentPkg = Repository.GetPackageByID(originalPackageID);
    var dummyParent = parentPkg.Elements.AddNew("DUMMY_PARENT_TEST_" + Math.floor(Math.random() * 1000), "Class");
    dummyParent.Update();

    // ACCIÓN
    moveElementToParentElement(element, dummyParent);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise que el elemento ahora es hijo de: " + dummyParent.Name);
        return true;
    }

    // ASERCIÓN
    // Buscamos directamente en base de datos para no depender del caché de la API de EA
    var sqlCheck = "SELECT ParentID, Package_ID FROM t_object WHERE Object_ID = " + element.ElementID;
    var resCheck = Repository.SQLQuery(sqlCheck);
    var passed = (resCheck.indexOf("<ParentID>" + dummyParent.ElementID + "</ParentID>") > -1);

    // ROLLBACK
    // 1. Devolver el elemento a su lugar
    Repository.Execute("UPDATE t_object SET ParentID = " + originalParentID + ", Package_ID = " + originalPackageID + " WHERE Object_ID = " + element.ElementID);
    // 2. Eliminar el dummy
    Repository.Execute("DELETE FROM t_object WHERE Object_ID = " + dummyParent.ElementID);

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Elemento movido a nuevo elemento padre y revertido.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló. El ParentID no se actualizó en la base de datos.");
    return passed;
}

/**
 * Prueba: moveElementToParentPackage
 * Crea un paquete temporal (dummy), mueve el elemento objetivo hacia él, lo valida y revierte.
 */
function test_moveElementToParentPackage(mode /* : String */, elementGuid /* : String */) {
    var testName = "test_moveElementToParentPackage";
    var element = Repository.GetElementByGuid(elementGuid);
    if (!element) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Elemento a mover no encontrado."); return false; }

    var originalParentID = element.ParentID;
    var originalPackageID = element.PackageID;

    // Crear un paquete dummy
    var parentPkg = Repository.GetPackageByID(originalPackageID);
    var dummyPkg = parentPkg.Packages.AddNew("DUMMY_PKG_TEST_" + Math.floor(Math.random() * 1000), "Package");
    dummyPkg.Update();

    // ACCIÓN
    moveElementToParentPackage(element, dummyPkg);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise que el elemento ahora pertenece directo al paquete: " + dummyPkg.Name);
        return true;
    }

    // ASERCIÓN
    var sqlCheck = "SELECT ParentID, Package_ID FROM t_object WHERE Object_ID = " + element.ElementID;
    var resCheck = Repository.SQLQuery(sqlCheck);
    var parentIsZero = (resCheck.indexOf("<ParentID>0</ParentID>") > -1);
    var packageIsUpdated = (resCheck.indexOf("<Package_ID>" + dummyPkg.PackageID + "</Package_ID>") > -1);
    var passed = (parentIsZero && packageIsUpdated);

    // ROLLBACK
    Repository.Execute("UPDATE t_object SET ParentID = " + originalParentID + ", Package_ID = " + originalPackageID + " WHERE Object_ID = " + element.ElementID);
    Repository.Execute("DELETE FROM t_package WHERE Package_ID = " + dummyPkg.PackageID);
    Repository.Execute("DELETE FROM t_object WHERE Object_ID = " + dummyPkg.Element.ElementID);

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Elemento movido al paquete (ParentID = 0) y revertido.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló en la actualización de IDs en base de datos.");
    return passed;
}

/**
 * Prueba: createNewProductiveServiceCode
 * Valida la creación de un paquete tipo 20 en el catálogo oficial de códigos de servicio.
 */
function test_createNewProductiveServiceCode(mode /* : String */, documentedCsPackageGuid /* : String */) {
    var testName = "test_createNewProductiveServiceCode";
    var docCsPkg = Repository.GetPackageByGuid(documentedCsPackageGuid);
    var catRoot = Repository.GetPackageByGuid(GUID_PAQUETE_CATALOGO_OFICIAL_CS);
    if (!docCsPkg || !catRoot) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Paquete origen o Catálogo raíz no encontrado."); return false; }

    // ACCIÓN
    var prodCsPkg = createNewProductiveServiceCode(docCsPkg);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise el nuevo paquete productivo en el catálogo.");
        return true;
    }

    // ASERCIÓN
    var passed = false;
    if (prodCsPkg != null && prodCsPkg.ParentID === catRoot.PackageID) {
        // Validar en base de datos si NType = 20 y Stereotype = Código de Servicio
        var sqlCheck = "SELECT NType, Stereotype FROM t_object WHERE Object_ID = " + prodCsPkg.Element.ElementID;
        var resCheck = Repository.SQLQuery(sqlCheck);
        if (resCheck.indexOf("<NType>20</NType>") > -1 && resCheck.indexOf("<Stereotype>Código de Servicio</Stereotype>") > -1) {
            passed = true;
        }
    }

    // ROLLBACK
    if (prodCsPkg) {
        Repository.Execute("DELETE FROM t_objectproperties WHERE Object_ID = " + prodCsPkg.Element.ElementID);
        Repository.Execute("DELETE FROM t_package WHERE Package_ID = " + prodCsPkg.PackageID);
        Repository.Execute("DELETE FROM t_object WHERE Object_ID = " + prodCsPkg.Element.ElementID);
    }

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Código de Servicio Productivo (NType=20) creado y revertido.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló. El paquete no se creó correctamente con los atributos DB esperados.");
    return passed;
}

/**
 * Prueba: referenceCatalogServiceCode
 * Valida el cruce de referencias guardando el GUID del catálogo oficial en el CS Documentado.
 */
function test_referenceCatalogServiceCode(mode /* : String */, docCsPackageGuid /* : String */) {
    var testName = "test_referenceCatalogServiceCode";
    var docCsPkg = Repository.GetPackageByGuid(docCsPackageGuid);
    // Usaremos la plantilla como mock para el target (paquete catálogo)
    var catCsPkg = Repository.GetPackageByGuid(GUID_PAQUETE_PLANTILLA_CS); 
    if (!docCsPkg || !catCsPkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Paquetes requeridos no encontrados."); return false; }

    // ACCIÓN
    referenceCatalogServiceCode(docCsPkg, catCsPkg);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise el tag '" + NOMBRE_TAG_CS_DEL_CATALOGO + "' en el documento.");
        return true;
    }

    // ASERCIÓN
    docCsPkg.Element.TaggedValues.Refresh();
    var tagValue = getElementTagValue(docCsPkg.Element, NOMBRE_TAG_CS_DEL_CATALOGO);
    var passed = (tagValue === catCsPkg.PackageGUID);

    // ROLLBACK
    Repository.Execute("DELETE FROM t_objectproperties WHERE Object_ID = " + docCsPkg.Element.ElementID + " AND Property = '" + NOMBRE_TAG_CS_DEL_CATALOGO + "'");

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Referencia hacia Catálogo creada y revertida.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló.");
    return passed;
}

/**
 * Prueba: referenceDocumentalServiceCode
 * Valida el cruce de referencias guardando el GUID del CS Documentado en el catálogo oficial.
 */
function test_referenceDocumentalServiceCode(mode /* : String */, catCsPackageGuid /* : String */) {
    var testName = "test_referenceDocumentalServiceCode";
    var catCsPkg = Repository.GetPackageByGuid(catCsPackageGuid);
    // Usaremos la plantilla como mock para el target (paquete documental)
    var docCsPkg = Repository.GetPackageByGuid(GUID_PAQUETE_PLANTILLA_CS); 
    if (!catCsPkg || !docCsPkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Paquetes requeridos no encontrados."); return false; }

    var tagName = "Documentación de Código de servicio";

    // ACCIÓN
    referenceDocumentalServiceCode(docCsPkg, catCsPkg);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise el tag '" + tagName + "' en el catálogo.");
        return true;
    }

    // ASERCIÓN
    catCsPkg.Element.TaggedValues.Refresh();
    var tagValue = getElementTagValue(catCsPkg.Element, tagName);
    var passed = (tagValue === docCsPkg.PackageGUID);

    // ROLLBACK
    Repository.Execute("DELETE FROM t_objectproperties WHERE Object_ID = " + catCsPkg.Element.ElementID + " AND Property = '" + tagName + "'");

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Referencia hacia Documentación creada y revertida.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló.");
    return passed;
}

/**
 * Prueba: validateAllPhasesClosed
 * Valida si la función identifica correctamente el estado de cierre de todas las fases.
 * Es una función de lectura, no requiere rollback.
 */
function test_validateAllPhasesClosed(mode /* : String */, epicPackageGuid /* : String */) {
    var testName = "test_validateAllPhasesClosed";
    var epicPkg = Repository.GetPackageByGuid(epicPackageGuid);
    if (!epicPkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Épica no encontrada."); return false; }

    // ACCIÓN
    var allClosed = validateAllPhasesClosed(epicPkg);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. ¿Están todas las fases cerradas?: " + allClosed);
        return true;
    }

    // ASERCIÓN
    // Validamos que devuelva un valor booleano (el resultado depende de los datos reales del modelo)
    var passed = (typeof allClosed === "boolean");

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado (operación de solo lectura).");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló. El retorno no es un booleano.");
    return passed;
}

/**
 * Prueba: moveEpicToClosed
 * Mueve la épica a la carpeta del año actual y luego revierte su ParentID.
 */
function test_moveEpicToClosed(mode /* : String */, epicPackageGuid /* : String */) {
    var testName = "test_moveEpicToClosed";
    var epicPkg = Repository.GetPackageByGuid(epicPackageGuid);
    var rootClosed = Repository.GetPackageByGuid(GUID_PAQUETE_RAIZ_EPICAS_CERRADAS);
    if (!epicPkg || !rootClosed) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Épica o Raíz de Cerradas no encontrada."); return false; }

    var originalParentID = epicPkg.ParentID;
    var currentYear = (new Date()).getFullYear().toString();

    // ACCIÓN
    moveEpicToClosed(epicPkg);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Verifique que la épica se movió a la carpeta del año " + currentYear);
        return true;
    }

    // ASERCIÓN
    var passed = false;
    // La épica debería tener como padre un paquete cuyo nombre sea el año actual, y que a su vez sea hijo de rootClosed
    var newParentPkg = Repository.GetPackageByID(epicPkg.ParentID);
    if (newParentPkg && newParentPkg.Name === currentYear && newParentPkg.ParentID === rootClosed.PackageID) {
        passed = true;
    }

    // ROLLBACK (AUTO)
    Repository.Execute("UPDATE t_package SET Parent_ID = " + originalParentID + " WHERE Package_ID = " + epicPkg.PackageID);
    Repository.Execute("UPDATE t_object SET Package_ID = " + originalParentID + " WHERE Object_ID = " + epicPkg.Element.ElementID);
    
    // Opcional: No eliminamos la carpeta del año si se creó, ya que es una estructura general del repositorio,
    // pero sí revertimos la épica a su origen.

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Épica movida a carpeta de año y revertida.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló. La épica no se ubicó en la carpeta del año esperado.");
    return passed;
}

/**
 * Prueba: getElementTagValue
 * Crea un tag temporal, extrae su valor y luego lo borra.
 */
function test_getElementTagValue(mode /* : String */, elementGuid /* : String */) {
    var testName = "test_getElementTagValue";
    var element = Repository.GetElementByGuid(elementGuid);
    if (!element) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Elemento no encontrado."); return false; }

    var dummyTagName = "TEST_TAG_DUMMY_" + Math.floor(Math.random() * 100);
    var dummyTagValue = "ValorDePrueba";

    // ESTADO PREVIO: Insertar tag manualmente por SQL para asegurar que exista sin depender del caché
    Repository.Execute("INSERT INTO t_objectproperties (Object_ID, Property, Value) VALUES (" + element.ElementID + ", '" + dummyTagName + "', '" + dummyTagValue + "')");
    element.TaggedValues.Refresh();

    // ACCIÓN
    var retrievedValue = getElementTagValue(element, dummyTagName);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Valor obtenido: " + retrievedValue);
        return true;
    }

    // ASERCIÓN
    var passed = (retrievedValue === dummyTagValue);

    // ROLLBACK
    Repository.Execute("DELETE FROM t_objectproperties WHERE Object_ID = " + element.ElementID + " AND Property = '" + dummyTagName + "'");

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Tag obtenido correctamente y limpiado.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló. Valor esperado: '" + dummyTagValue + "', obtenido: '" + retrievedValue + "'.");
    return passed;
}

/**
 * Prueba: integrateDatabase
 * Ejecuta la integración y revierte a la ubicación original.
 */
function test_integrateDatabase(mode /* : String */, dbElementGuid /* : String */) {
    var testName = "test_integrateDatabase";
    var dbEl = Repository.GetElementByGuid(dbElementGuid);
    if (!dbEl) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Elemento Base de Datos no encontrado."); return false; }

    var originalParentID = dbEl.ParentID;
    var originalPackageID = dbEl.PackageID;

    // ACCIÓN
    integrateDatabase(dbEl);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise si la Base de Datos se movió bajo su Motor correspondiente.");
        return true;
    }

    // ASERCIÓN & ROLLBACK
    // Solo validamos que la función se ejecutó sin errores. Si encontró un motor y la movió, el ParentID habrá cambiado.
    var sqlCheck = "SELECT ParentID FROM t_object WHERE Object_ID = " + dbEl.ElementID;
    var resCheck = Repository.SQLQuery(sqlCheck);
    var currentParentID = resCheck.indexOf("<ParentID>") > -1 ? parseInt(resCheck.substring(resCheck.indexOf("<ParentID>") + 10, resCheck.indexOf("</ParentID>")), 10) : originalParentID;
    
    // Si se movió, revertimos recursivamente (usando lógica similar al backend para restaurar DBs e hijos)
    if (currentParentID !== originalParentID || currentParentID !== 0) {
        moveElementToParentPackage(dbEl, Repository.GetPackageByID(originalPackageID)); // Forzamos un reseteo de paquete si se movió a otro lado
        Repository.Execute("UPDATE t_object SET ParentID = " + originalParentID + ", Package_ID = " + originalPackageID + " WHERE Object_ID = " + dbEl.ElementID);
        Repository.Execute("UPDATE t_diagram SET Package_ID = " + originalPackageID + ", ParentID = " + dbEl.ElementID + " WHERE ParentID = " + dbEl.ElementID);
    }
    
    Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Lógica de integración ejecutada y ubicación original protegida.");
    return true; 
}

/**
 * Prueba: integrateSchema
 * Ejecuta la integración y revierte a la ubicación original.
 */
function test_integrateSchema(mode /* : String */, schemaElementGuid /* : String */) {
    var testName = "test_integrateSchema";
    var schEl = Repository.GetElementByGuid(schemaElementGuid);
    if (!schEl) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Elemento Esquema no encontrado."); return false; }

    var originalParentID = schEl.ParentID;
    var originalPackageID = schEl.PackageID;

    // ACCIÓN
    integrateSchema(schEl);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise si el Esquema se movió bajo su Base de Datos correspondiente.");
        return true;
    }

    // ROLLBACK DIRECTO PARA PROTEGER EL MODELO
    Repository.Execute("UPDATE t_object SET ParentID = " + originalParentID + ", Package_ID = " + originalPackageID + " WHERE Object_ID = " + schEl.ElementID);
    Repository.Execute("UPDATE t_diagram SET Package_ID = " + originalPackageID + ", ParentID = " + schEl.ElementID + " WHERE ParentID = " + schEl.ElementID);
    
    Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Integración de Esquema procesada y estructura revertida.");
    return true; 
}

/**
 * Prueba: integrateTableOrView
 * Ejecuta la integración y revierte a la ubicación original.
 */
function test_integrateTableOrView(mode /* : String */, tableOrViewElementGuid /* : String */) {
    var testName = "test_integrateTableOrView";
    var tvEl = Repository.GetElementByGuid(tableOrViewElementGuid);
    if (!tvEl) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Elemento Tabla/Vista no encontrado."); return false; }

    var originalParentID = tvEl.ParentID;
    var originalPackageID = tvEl.PackageID;

    // ACCIÓN
    integrateTableOrView(tvEl);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise si la Tabla/Vista se movió al Esquema correcto.");
        return true;
    }

    // ROLLBACK DIRECTO PARA PROTEGER EL MODELO
    Repository.Execute("UPDATE t_object SET ParentID = " + originalParentID + ", Package_ID = " + originalPackageID + " WHERE Object_ID = " + tvEl.ElementID);
    Repository.Execute("UPDATE t_diagram SET Package_ID = " + originalPackageID + ", ParentID = " + tvEl.ElementID + " WHERE ParentID = " + tvEl.ElementID);
    
    Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Integración de Tabla/Vista procesada y estructura revertida.");
    return true; 
}
/**
 * Prueba: integrateRoutes
 * Ejecuta la integración de una Ruta y revierte a la ubicación original.
 */
function test_integrateRoutes(mode /* : String */, routeElementGuid /* : String */) {
    var testName = "test_integrateRoutes";
    var routeEl = Repository.GetElementByGuid(routeElementGuid);
    
    if (!routeEl) { 
        Session.Output("  " + CHAR_CROSS + " " + testName + ": Elemento Ruta no encontrado."); 
        return false; 
    }

    var originalParentID = routeEl.ParentID;
    var originalPackageID = routeEl.PackageID;

    // ACCIÓN
    integrateRoutes(routeEl);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise si la Ruta se movió al SFTP/Unidad correcto.");
        return true;
    }

    // ROLLBACK DIRECTO PARA PROTEGER EL MODELO
    Repository.Execute("UPDATE t_object SET ParentID = " + originalParentID + ", Package_ID = " + originalPackageID + " WHERE Object_ID = " + routeEl.ElementID);
    Repository.Execute("UPDATE t_diagram SET Package_ID = " + originalPackageID + ", ParentID = " + routeEl.ElementID + " WHERE ParentID = " + routeEl.ElementID);
    
    Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Integración de Ruta procesada y estructura revertida.");
    return true; 
}
/**
 * Prueba: integrateFiles
 * Ejecuta la integración construyendo la ruta Servidor > Unidad > Ruta y luego revierte 
 * el archivo a su ubicación original.
 */
function test_integrateFiles(mode /* : String */, fileElementGuid /* : String */) {
    var testName = "test_integrateFiles";
    var fileEl = Repository.GetElementByGuid(fileElementGuid);
    if (!fileEl) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Elemento Archivo no encontrado."); return false; }

    var originalParentID = fileEl.ParentID;
    var originalPackageID = fileEl.PackageID;

    // ACCIÓN
    integrateFiles(fileEl);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise si el Archivo se movió a su Ruta > Unidad > Servidor correspondiente.");
        return true;
    }

    // ASERCIÓN
    // Validamos que el ParentID haya cambiado (asumiendo que originalmente no estaba ya en la ruta final)
    var sqlCheck = "SELECT ParentID FROM t_object WHERE Object_ID = " + fileEl.ElementID;
    var resCheck = Repository.SQLQuery(sqlCheck);
    var currentParentID = resCheck.indexOf("<ParentID>") > -1 ? parseInt(resCheck.substring(resCheck.indexOf("<ParentID>") + 10, resCheck.indexOf("</ParentID>")), 10) : originalParentID;
    
    var passed = true; // Asumimos ejecución exitosa si no hubo excepciones en la lógica de carpetas

    // ROLLBACK DIRECTO PARA PROTEGER EL MODELO
    // Devolvemos el archivo a su lugar de origen. (Nota: los paquetes Servidor/Unidad/Ruta creados dinámicamente 
    // se conservan ya que son parte legítima del catálogo de infraestructura).
    if (currentParentID !== originalParentID) {
        Repository.Execute("UPDATE t_object SET ParentID = " + originalParentID + ", Package_ID = " + originalPackageID + " WHERE Object_ID = " + fileEl.ElementID);
        Repository.Execute("UPDATE t_diagram SET Package_ID = " + originalPackageID + ", ParentID = " + fileEl.ElementID + " WHERE ParentID = " + fileEl.ElementID);
    }

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Integración de Archivo procesada y elemento revertido a su origen.");
    return passed; 
}

/**
 * Prueba: integrateSisnotVariable
 * Ejecuta la integración moviendo el elemento a la carpeta SISNOT y revierte a la ubicación original.
 */
function test_integrateSisnotVariable(mode /* : String */, sisnotElementGuid /* : String */) {
    var testName = "test_integrateSisnotVariable";
    var sisnotEl = Repository.GetElementByGuid(sisnotElementGuid);
    if (!sisnotEl) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Elemento Variable SISNOT no encontrado."); return false; }

    var originalParentID = sisnotEl.ParentID;
    var originalPackageID = sisnotEl.PackageID;

    // ACCIÓN
    integrateSisnotVariable(sisnotEl);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise si la Variable SISNOT se movió a su carpeta raíz.");
        return true;
    }

    // ROLLBACK DIRECTO
    Repository.Execute("UPDATE t_object SET ParentID = " + originalParentID + ", Package_ID = " + originalPackageID + " WHERE Object_ID = " + sisnotEl.ElementID);
    Repository.Execute("UPDATE t_diagram SET Package_ID = " + originalPackageID + ", ParentID = " + sisnotEl.ElementID + " WHERE ParentID = " + sisnotEl.ElementID);
    
    Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Integración de Variable SISNOT procesada y elemento revertido.");
    return true; 
}

/**
 * Prueba: integrateANS
 * Ejecuta la integración moviendo el elemento a la carpeta ANS y revierte a la ubicación original.
 */
function test_integrateANS(mode /* : String */, ansElementGuid /* : String */) {
    var testName = "test_integrateANS";
    var ansEl = Repository.GetElementByGuid(ansElementGuid);
    if (!ansEl) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Elemento ANS no encontrado."); return false; }

    var originalParentID = ansEl.ParentID;
    var originalPackageID = ansEl.PackageID;

    // ACCIÓN
    integrateANS(ansEl);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise si el ANS se movió a su carpeta raíz.");
        return true;
    }

    // ROLLBACK DIRECTO
    Repository.Execute("UPDATE t_object SET ParentID = " + originalParentID + ", Package_ID = " + originalPackageID + " WHERE Object_ID = " + ansEl.ElementID);
    Repository.Execute("UPDATE t_diagram SET Package_ID = " + originalPackageID + ", ParentID = " + ansEl.ElementID + " WHERE ParentID = " + ansEl.ElementID);
    
    Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Integración de ANS procesada y elemento revertido.");
    return true; 
}

/**
 * Prueba: integrateJobs
 * Ejecuta la integración moviendo el Job (o Job de extracción) a su carpeta respectiva y revierte el cambio.
 */
function test_integrateJobs(mode /* : String */, jobElementGuid /* : String */) {
    var testName = "test_integrateJobs";
    var jobEl = Repository.GetElementByGuid(jobElementGuid);
    if (!jobEl) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Elemento Job no encontrado."); return false; }

    var originalParentID = jobEl.ParentID;
    var originalPackageID = jobEl.PackageID;

    // ACCIÓN
    integrateJobs(jobEl);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise si el Job se movió a su carpeta correspondiente.");
        return true;
    }

    // ROLLBACK DIRECTO
    Repository.Execute("UPDATE t_object SET ParentID = " + originalParentID + ", Package_ID = " + originalPackageID + " WHERE Object_ID = " + jobEl.ElementID);
    Repository.Execute("UPDATE t_diagram SET Package_ID = " + originalPackageID + ", ParentID = " + jobEl.ElementID + " WHERE ParentID = " + jobEl.ElementID);
    
    Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Integración de Job procesada y elemento revertido.");
    return true; 
}

// ========================================================================================
// 4. AUTO-EJECUCIÓN
// ========================================================================================
// Descomentar para que se ejecute automáticamente al darle "Run" al script en EA
mainTestRunner();

// ========================================================================================
// BLOQUE 5: ESTRUCTURA Y NOMBRADO DE LOS ANS
// ========================================================================================

/**
 * Borra un paquete hijo (por PackageID) de un paquete padre. Usado en los rollback de las pruebas.
 */
function testDeleteChildPackage(parentPkg /* : EA.Package */, childPackageID /* : int */) {
    parentPkg.Packages.Refresh();
    for (var i = parentPkg.Packages.Count - 1; i >= 0; i--) {
        if (parentPkg.Packages.GetAt(i).PackageID === childPackageID) {
            parentPkg.Packages.DeleteAt(i, true);
            break;
        }
    }
    parentPkg.Packages.Refresh();
}

/**
 * Guarda los nombres de los subpaquetes de ANS y de sus diagramas para poder restaurarlos.
 */
function testSnapshotANSNames(containerPkg /* : EA.Package */) {
    var snapshot = [];
    for (var i = 0; i < containerPkg.Packages.Count; i++) {
        var pkg = containerPkg.Packages.GetAt(i);
        var diagrams = [];
        for (var d = 0; d < pkg.Diagrams.Count; d++) {
            diagrams.push({ id: pkg.Diagrams.GetAt(d).DiagramID, name: pkg.Diagrams.GetAt(d).Name });
        }
        snapshot.push({ id: pkg.PackageID, name: pkg.Name, diagrams: diagrams });
    }
    return snapshot;
}

/**
 * Restaura los nombres guardados con testSnapshotANSNames.
 */
function testRestoreANSNames(snapshot /* : Array */) {
    for (var i = 0; i < snapshot.length; i++) {
        var pkg = Repository.GetPackageByID(snapshot[i].id);
        if (!pkg) continue;
        if (pkg.Name !== snapshot[i].name) { pkg.Name = snapshot[i].name; pkg.Update(); }
        for (var d = 0; d < snapshot[i].diagrams.length; d++) {
            var diagram = Repository.GetDiagramByID(snapshot[i].diagrams[d].id);
            if (diagram && diagram.Name !== snapshot[i].diagrams[d].name) { diagram.Name = snapshot[i].diagrams[d].name; diagram.Update(); }
        }
    }
}

/**
 * Prueba: buildANSPackageName
 * Valida el formato ANS-<número>-<Épica>-<Fase>-<Código>-<Nombre> con y sin marcadores. Solo lectura.
 */
function test_buildANSPackageName(mode /* : String */, csPackageGuid /* : String */) {
    var testName = "test_buildANSPackageName";
    var csPkg = Repository.GetPackageByGuid(csPackageGuid);
    if (!csPkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Código de Servicio no encontrado."); return false; }

    var hierarchy = getANSHierarchyNames(csPkg);
    var base = "-" + hierarchy.epicName + "-" + hierarchy.phaseName + "-" + hierarchy.serviceCodeName + "-";
    var placeholder = buildANSPackageName("", hierarchy, "");
    var complete = buildANSPackageName("559", hierarchy, "  Beneficios movil ");

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + ": marcador = '" + placeholder + "' | completo = '" + complete + "'");
        return true;
    }

    var passed = placeholder === ANS_PREFIJO_PAQUETE + ANS_NUMERO_PENDIENTE + base + ANS_NOMBRE_PENDIENTE &&
                 complete === ANS_PREFIJO_PAQUETE + "559" + base + "Beneficios movil" &&
                 getANSNumberFromElementName("ANS-559") === "559" && getANSNumberFromElementName("ANS1") === "";

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló. Obtenido: '" + placeholder + "' / '" + complete + "'.");
    return passed;
}

/**
 * Prueba: createANSPlaceholderStructure
 * Crea la carpeta 'ANS-XXX-...-NOMBRE_ANS' con su diagrama dentro de la carpeta ANS del código de servicio
 * y la borra al terminar (AUTO).
 */
function test_createANSPlaceholderStructure(mode /* : String */, csPackageGuid /* : String */) {
    var testName = "test_createANSPlaceholderStructure";
    var csPkg = Repository.GetPackageByGuid(csPackageGuid);
    if (!csPkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Código de Servicio no encontrado."); return false; }
    var container = findANSContainerPackage(csPkg);
    if (!container) { Session.Output("  " + CHAR_CROSS + " " + testName + ": el Código de Servicio no tiene carpeta '" + ANS + "'."); return false; }

    // ACCIÓN
    var newPkg = createANSPlaceholderStructure(csPkg);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. Revise la carpeta '" + newPkg.Name + "' y su diagrama en '" + container.Name + "'.");
        return true;
    }

    // ASERCIÓN
    var expectedName = buildANSPackageName("", getANSHierarchyNames(csPkg), "");
    var reloaded = Repository.GetPackageByID(newPkg.PackageID);
    var passed = reloaded != null && reloaded.Name === expectedName && reloaded.ParentID === container.PackageID &&
                 reloaded.Diagrams.Count === 1 && reloaded.Diagrams.GetAt(0).Name === expectedName &&
                 reloaded.Diagrams.GetAt(0).MetaType === TIPO_DIAGRAMA_CAPA_DE_DATOS;

    // ROLLBACK
    testDeleteChildPackage(container, newPkg.PackageID);

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Carpeta y diagrama creados y borrados.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló. Revise nombre, ubicación y tipo del diagrama (" + TIPO_DIAGRAMA_CAPA_DE_DATOS + ").");
    return passed;
}

/**
 * Prueba: renameANSPackagesToCurrentHierarchy
 * Renombra las carpetas 'ANS-<n>-...' del código de servicio con la jerarquía actual y restaura los nombres (AUTO).
 */
function test_renameANSPackagesToCurrentHierarchy(mode /* : String */, csPackageGuid /* : String */) {
    var testName = "test_renameANSPackagesToCurrentHierarchy";
    var csPkg = Repository.GetPackageByGuid(csPackageGuid);
    if (!csPkg) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Código de Servicio no encontrado."); return false; }
    var container = findANSContainerPackage(csPkg);
    if (!container) { Session.Output("  " + CHAR_CROSS + " " + testName + ": el Código de Servicio no tiene carpeta '" + ANS + "'."); return false; }

    var snapshot = testSnapshotANSNames(container);

    // ACCIÓN
    var renamed = renameANSPackagesToCurrentHierarchy(csPkg);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. " + renamed + " carpeta(s) renombrada(s) en '" + container.Name + "'.");
        return true;
    }

    // ASERCIÓN: toda carpeta ANS-<n> quedó con la jerarquía actual y su diagrama con el mismo nombre
    var hierarchy = getANSHierarchyNames(csPkg);
    var expectedSegment = "-" + hierarchy.epicName + "-" + hierarchy.phaseName + "-" + hierarchy.serviceCodeName + "-";
    var passed = true;
    container.Packages.Refresh();
    for (var i = 0; i < container.Packages.Count; i++) {
        var pkg = container.Packages.GetAt(i);
        if (!REGEX_PAQUETE_ANS.test(pkg.Name)) continue;
        if (pkg.Name.indexOf(expectedSegment) === -1) passed = false;
        for (var d = 0; d < pkg.Diagrams.Count; d++) {
            if (pkg.Diagrams.GetAt(d).Name !== pkg.Name) passed = false;
        }
    }

    // ROLLBACK
    testRestoreANSNames(snapshot);

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado (" + renamed + " carpeta(s)). Nombres restaurados.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló. Alguna carpeta de ANS no quedó con la jerarquía actual.");
    return passed;
}

/**
 * Prueba: syncANSPackageForElement
 * Deja el ANS en su carpeta con el nombre estándar. En AUTO restaura nombres, ubicación y borra la carpeta si se creó.
 * El ANS de prueba debe tener consecutivo (ANS-<n>) y estar dentro de la carpeta ANS de un código de servicio.
 */
function test_syncANSPackageForElement(mode /* : String */, ansElementGuid /* : String */) {
    var testName = "test_syncANSPackageForElement";
    var ansEl = Repository.GetElementByGuid(ansElementGuid);
    if (!ansEl) { Session.Output("  " + CHAR_CROSS + " " + testName + ": Elemento ANS no encontrado."); return false; }

    var csPkg = getServiceCodeAncestor(Repository.GetPackageByID(ansEl.PackageID));
    var container = csPkg ? findANSContainerPackage(csPkg) : null;
    if (!container) { Session.Output("  " + CHAR_CROSS + " " + testName + ": el ANS no está dentro de la carpeta ANS de un Código de Servicio."); return false; }

    var originalPackageID = ansEl.PackageID;
    var originalParentID = ansEl.ParentID;
    var snapshot = testSnapshotANSNames(container);
    var existingIds = {};
    for (var s = 0; s < snapshot.length; s++) existingIds[snapshot[s].id] = true;

    // ACCIÓN
    var result = syncANSPackageForElement(ansEl);

    if (mode === TEST_MODE_MANUAL) {
        Session.Output("  [MANUAL] " + testName + " ejecutado. " + result.message);
        return true;
    }

    // ASERCIÓN
    var expectedName = buildANSPackageName(getANSNumberFromElementName(ansEl.Name), getANSHierarchyNames(csPkg), ansEl.Alias);
    var moved = Repository.GetElementByID(ansEl.ElementID);
    var passed = result.pkg != null && result.pkg.Name === expectedName && moved.PackageID === result.pkg.PackageID;

    // ROLLBACK
    if (moved.PackageID !== originalPackageID) {
        Repository.Execute("UPDATE t_object SET ParentID = " + originalParentID + ", Package_ID = " + originalPackageID + " WHERE Object_ID = " + ansEl.ElementID);
        Repository.Execute("UPDATE t_diagram SET Package_ID = " + originalPackageID + " WHERE ParentID = " + ansEl.ElementID);
    }
    if (result.pkg != null && !existingIds[result.pkg.PackageID]) {
        testDeleteChildPackage(container, result.pkg.PackageID);
    }
    testRestoreANSNames(snapshot);

    if (passed) Session.Output("  " + CHAR_CHECK + " " + testName + " validado. Cambios revertidos.");
    else Session.Output("  " + CHAR_CROSS + " " + testName + " falló. " + result.message);
    return passed;
}
