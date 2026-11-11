/*
 * Script Name: Reparador de Propiedades de Tablas
 * Author: Experto en EA
 * Purpose: Buscar recursivamente elementos tipo "Tabla", validar/actualizar su motor en PDATA2 y asegurar la existencia de sus propiedades extendidas (t_xref).
 * 
 * --- PROCESOS FUNDAMENTALES ---
 * 1. Búsqueda Recursiva Multicanal: Inicia desde un Paquete o un Elemento (Base de Datos/Esquema) y navega por toda su descendencia buscando tablas.
 * 2. Validación de Optimización: Consulta directamente la base de datos (t_object) para ver si PDATA2 ya tiene el valor correcto, ahorrando transacciones innecesarias.
 * 3. Actualización de Motor: Si el PDATA2 difiere o está vacío, inyecta el valor de 'Gentype' usando Repository.Execute.
 * 4. Inyección de Metadatos (t_xref): Verifica la existencia del registro "CustomProperties" y, de no existir, lo crea generando un nuevo GUID compatible.
 * 
 * --- PRERREQUISITOS ---
 * 1. Seleccionar en el "Project Browser" cualquier nodo padre de la jerarquía (Paquete general, Elemento Base de Datos o Elemento Esquema).
 * 2. Permisos de lectura/escritura sobre el repositorio de base de datos de EA.
 * 3. Configurar el script dentro de un grupo de tipo "Project Browser".
 * 4. El entorno debe contar con la librería 'Arquesoft.Arquesoft-Lib'.
 */

!INC Arquesoft.Arquesoft-Lib

// Variables globales para auditoría
var tablasActualizadas = 0;
var tablasOmitidas = 0; 
var xrefCreados = 0;

// Generador de GUID compatible con ECMAScript 3
function generateGUID() {
    var typeLib = new ActiveXObject("Scriptlet.TypeLib");
    return typeLib.Guid.substring(0, 38);
}

// Función para verificar la existencia del registro en t_xref
function checkXrefExists(clientGuid) {
    var sql = "SELECT XrefID FROM t_xref WHERE Name = 'CustomProperties' AND Client = '" + clientGuid + "'";
    var xmlResult = Repository.SQLQuery(sql);
    
    if (xmlResult.indexOf("<XrefID>") > -1) {
        return true; 
    }
    return false; 
}

// Función recursiva para procesar elementos y sus hijos (Base de Datos -> Esquema -> Tabla)
function processElement(element) {
    if (element === null) return;
    
    var stereotype = "";
    if (element.Stereotype) {
        stereotype = element.Stereotype.toLowerCase();
    }
    
    // Validar si el elemento actual es una tabla
    if (stereotype === "tabla" || stereotype === "table") {
        var gentype = element.Gentype;
        var elemId = element.ElementID;
        var elemGuid = element.ElementGUID;
        
        if (gentype !== null && gentype !== "") {
            var checkPdataSql = "SELECT PDATA2 FROM t_object WHERE Object_ID = " + elemId;
            var xmlPdataResult = Repository.SQLQuery(checkPdataSql);
            var targetNode = "<PDATA2>" + gentype + "</PDATA2>";
            
            if (xmlPdataResult.indexOf(targetNode) > -1) {
                tablasOmitidas++;
            } else {
                var updatePdataSql = "UPDATE t_object SET PDATA2 = '" + gentype + "' WHERE Object_ID = " + elemId;
                Repository.Execute(updatePdataSql);
                tablasActualizadas++;
                Session.Output("Tabla Actualizada (PDATA2): " + element.Name);
            }
            
            if (!checkXrefExists(elemGuid)) {
                var xrefGuid = generateGUID();
                var xrefDescription = "@PROP=@NAME=_tagGroupings@ENDNAME;@TYPE=string@ENDTYPE;@VALU=Base de datos=Integración;Esquema=Integración;Volumetría origen (GB)=Volumetría;Volumetría destino (GB)=Volumetría;Volumetría origen (registros)=Volumetría;Volumetría destino (registros)=Volumetría;Carga inicial (registros)=Volumetría;Carga incremental (registros)=Volumetría;Carga incremental (unidad tiempo)=Volumetría;Carga incremental (tiempo)=Volumetría;Persistencia (GB)=Persistencia;Persistencia (unidad tiempo)=Persistencia;Persistencia (tiempo)=Persistencia;Periodicidad=General;Campo de distribución=General;Granularidad=General;Observaciones=General;Tipo entidad=General;Criterio Histórico=General;@ENDVALU;@PRMT=@ENDPRMT;@ENDPROP;@PROP=@NAME=_tagGroups@ENDNAME;@TYPE=string@ENDTYPE;@VALU=Integración,Volumetría,Persistencia,General@ENDVALU;@PRMT=@ENDPRMT;@ENDPROP;";
                
                var insertXrefSql = "INSERT INTO t_xref (XrefID, Name, Type, Visibility, Partition, Description, Client, Supplier) ";
                insertXrefSql += "VALUES ('" + xrefGuid + "', 'CustomProperties', 'element property', 'Public', '0', '" + xrefDescription + "', '" + elemGuid + "', '<none>')";
                
                Repository.Execute(insertXrefSql);
                xrefCreados++;
				Session.Output("Elemento xrefCorregido numero: " + xrefCreados);
            }
        }
    }
    
    // Búsqueda recursiva en sub-elementos sin importar si el actual es tabla o no
    var childElements = element.Elements;
    for (var i = 0; i < childElements.Count; i++) {
        var child = childElements.GetAt(i);
        processElement(child);
    }
}

// Función recursiva para procesar paquetes (ya que pueden haber subpaquetes)
function processPackage(pkg) {
    if (pkg === null) return;
    
    var elements = pkg.Elements;
    for (var i = 0; i < elements.Count; i++) {
        var element = elements.GetAt(i);
        processElement(element);
    }
    
    var packages = pkg.Packages;
    for (var j = 0; j < packages.Count; j++) {
        var subPkg = packages.GetAt(j);
        processPackage(subPkg);
    }
}

function OnProjectBrowserScript() {
    startScript("'Reparador de Propiedades de Tablas'");
    
    // Enterprise Architect ObjectTypes: 4 = otElement, 5 = otPackage
    var treeSelectedType = Repository.GetTreeSelectedItemType();
    
    if (treeSelectedType === 5) { 
        var selectedPackage = Repository.GetTreeSelectedPackage();
        Session.Output("Análisis iniciado en el Paquete: " + selectedPackage.Name);
        processPackage(selectedPackage);
        
    } else if (treeSelectedType === 4 || treeSelectedType === 8) { 
        // Aceptamos 4 (Elemento) u 8 por compatibilidad con versiones antiguas
        var selectedElement = Repository.GetTreeSelectedObject();
        Session.Output("Análisis iniciado desde el Elemento jerárquico: " + selectedElement.Name);
        processElement(selectedElement);
        
    } else {
        Session.Output("ADVERTENCIA: Por favor, selecciona un Paquete o Elemento (Ej: Base de Datos o Esquema) en el Project Browser.");
    }
    
    Session.Output("---------------------------------------");
    Session.Output("=== RESUMEN DE EJECUCIÓN ===");
    Session.Output("- Tablas OMITIDAS (ya estaban correctas): " + tablasOmitidas);
    Session.Output("- Tablas ACTUALIZADAS (PDATA2 reparado): " + tablasActualizadas);
    Session.Output("- Metadatos CREADOS (t_xref agregado):   " + xrefCreados);
    Session.Output("---------------------------------------");
    
    endScript();
}

OnProjectBrowserScript();