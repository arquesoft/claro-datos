/**
 * Script Name: Generador de Matriz Origen-Destino en Linked Document (Sin dependencia de Word)
 * Author: Mauricio Moya / Arquesoft
 * Description: Analiza las relaciones (connectors) VISIBLES entre los elementos 
 * con estereotipo "Tabla" del diagrama activo y genera una matriz agrupada 
 * en el Linked Document del Paquete seleccionado mediante RTF nativo.
 */

!INC Local Scripts.EAConstants-JScript

// Función auxiliar para escapar texto compatible con la especificación RTF y Unicode
function escapeRtf(text) {
    if (!text) return "";
    var res = "";
    for (var i = 0; i < text.length; i++) {
        var ch = text.charAt(i);
        var code = text.charCodeAt(i);
        if (ch === "\\") {
            res += "\\\\";
        } else if (ch === "{") {
            res += "\\{";
        } else if (ch === "}") {
            res += "\\}";
        } else if (code === 13) {
            continue;
        } else if (code === 10) {
            res += "\\line ";
        } else if (code > 127) {
            // Soporte para tildes y caracteres especiales vía codificación decimal RTF
            var signedCode = code > 32767 ? code - 65536 : code;
            res += "\\u" + signedCode + "?";
        } else {
            res += ch;
        }
    }
    return res;
}

function main()
{
    Repository.EnsureOutputVisible("Script");
    Session.Output("======================================================");
    Session.Output("Iniciando Generador de Matriz Origen-Destino v7 (RTF nativo, SIN Word/Office)...");
    Session.Output("Filtros: Solo estereotipo 'Tabla' y relaciones visibles.");
    Session.Output("======================================================");

    // 1. Validar diagrama activo
    Session.Output("Paso 1: Validando diagrama activo...");
    var currentDiagram as EA.Diagram;
    currentDiagram = Repository.GetCurrentDiagram();
    if (currentDiagram == null) {
        Session.Output("--> ERROR: No hay diagrama activo. Abortando.");
        Session.Prompt("Por favor, abre un diagrama con las tablas antes de ejecutar el script.", promptOK);
        return;
    }
    Session.Output("--> OK: Diagrama activo '" + currentDiagram.Name + "' detectado.");

    // 2. Validar paquete seleccionado
    Session.Output("Paso 2: Obteniendo paquete objetivo desde el Project Browser...");
    var targetPackage as EA.Package;
    targetPackage = Repository.GetTreeSelectedPackage();
    if (targetPackage == null) {
        Session.Output("--> ERROR: No se detectó un paquete seleccionado. Abortando.");
        Session.Prompt("Por favor, selecciona un paquete en el Project Browser.", promptOK);
        return;
    }
    
    var targetElement as EA.Element;
    targetElement = targetPackage.Element;
    Session.Output("--> OK: Paquete '" + targetPackage.Name + "' seleccionado.");

    // 2.5 Confirmación del usuario
    var confirmMsg = "ADVERTENCIA:\n\nSe va a generar la Matriz Origen-Destino en el paquete '" + targetPackage.Name + "'.\nEsto BORRARÁ y REEMPLAZARÁ cualquier contenido que ya exista en su Linked Document.\n\n¿Deseas continuar?";
    var userChoice = Session.Prompt(confirmMsg, promptYESNO);
    
    if (userChoice != resultYes) {
        Session.Output("--> CANCELADO: El usuario canceló la ejecución para evitar sobreescritura.");
        return; 
    }
    Session.Output("--> OK: El usuario confirmó la sobreescritura del Linked Document.");

    // 3. Mapear elementos del diagrama (Filtrando por estereotipo "Tabla")
    Session.Output("Paso 3: Analizando elementos con estereotipo 'Tabla'...");
    var diagramObjects as EA.Collection;
    diagramObjects = currentDiagram.DiagramObjects;
    var tableElementsInDiagram = new Object();
    var tableCount = 0;
    
    for (var i = 0; i < diagramObjects.Count; i++) {
        var diagObj as EA.DiagramObject;
        diagObj = diagramObjects.GetAt(i);
        
        var el as EA.Element;
        el = Repository.GetElementByID(diagObj.ElementID);
        
        if (el.Stereotype == "Tabla") {
            tableElementsInDiagram[el.ElementID] = el;
            tableCount++;
        }
    }
    Session.Output("--> OK: Se encontraron " + tableCount + " elementos tipo 'Tabla' en el diagrama.");

    // 4. Mapear conexiones a través de DiagramLinks
    Session.Output("Paso 4: Mapeando conectores visibles y calculando agrupamientos...");
    var diagramLinks as EA.Collection;
    diagramLinks = currentDiagram.DiagramLinks;
    var mapping = new Object();
    var totalDataRows = 0;
    
    for (var j = 0; j < diagramLinks.Count; j++) {
        var dLink as EA.DiagramLink;
        dLink = diagramLinks.GetAt(j);
        
        if (dLink.IsHidden) {
            continue; 
        }
        
        var conn as EA.Connector;
        conn = Repository.GetConnectorByID(dLink.ConnectorID);
        
        var supplierID = conn.SupplierID; 
        var clientID = conn.ClientID;     
        
        if (tableElementsInDiagram[supplierID] != undefined && tableElementsInDiagram[clientID] != undefined) {
            var destName = tableElementsInDiagram[supplierID].Name;
            var originName = tableElementsInDiagram[clientID].Name;
            
            if (mapping[destName] == undefined) {
                mapping[destName] = new Array();
            }
            mapping[destName].push(originName);
            totalDataRows++;
        }
    }

    if (totalDataRows == 0) {
        Session.Output("--> ADVERTENCIA: No se detectaron conexiones VISIBLES entre Tablas.");
        Session.Prompt("No se encontraron conectores visibles entre elementos 'Tabla'.", promptOK);
        return;
    }
    Session.Output("--> OK: Mapeo completado. Se generarán " + totalDataRows + " filas de datos.");

    // 5. Construcción directa del RTF en memoria (Sin Word)
    Session.Output("Paso 5: Ensamblando RTF en memoria (no se usa Word)...");
    
    // Ancho total: 530 pt * 20 twips/pt = 10600 twips
    // Distribución por celda acumulada (\cellx):
    // Col 1: 2400 twips (120 pt) -> \cellx2400
    // Col 2: 2400 twips (120 pt) -> \cellx4800
    // Col 3: 1800 twips (90 pt)  -> \cellx6600
    // Col 4: 2000 twips (100 pt) -> \cellx8600
    // Col 5: 2000 twips (100 pt) -> \cellx10600
    
    var bordersCmd = "\\clbrdrt\\brdrs\\brdrw10\\clbrdrl\\brdrs\\brdrw10\\clbrdrb\\brdrs\\brdrw10\\clbrdrr\\brdrs\\brdrw10";
    
    var rtf = "{\\rtf1\\ansi\\ansicpg1252\\deff0\\deflang1033";
    rtf += "{\\fonttbl{\\f0\\fnil\\fcharset0 Arial;}}";
    // Color 1: RGB(224, 224, 224) equivalente al gris de Word (14737632)
    rtf += "{\\colortbl ;\\red224\\green224\\blue224;\\red0\\green0\\blue0;}";
    rtf += "\\viewkind4\\uc1\\pard\\f0\\fs20\r\n";

    // --- Fila 1: Encabezados ---
    rtf += "\\trowd\\trgaph108\\trleft0\\trhdr";
    rtf += "\\clvertalc\\clcbpat1" + bordersCmd + "\\cellx2400";
    rtf += "\\clvertalc\\clcbpat1" + bordersCmd + "\\cellx4800";
    rtf += "\\clvertalc\\clcbpat1" + bordersCmd + "\\cellx6600";
    rtf += "\\clvertalc\\clcbpat1" + bordersCmd + "\\cellx8600";
    rtf += "\\clvertalc\\clcbpat1" + bordersCmd + "\\cellx10600\r\n";

    rtf += "\\pard\\intbl\\qc\\plain\\f0\\fs20\\b " + escapeRtf("Tabla destino") + "\\cell\r\n";
    rtf += "\\pard\\intbl\\qc\\plain\\f0\\fs20\\b " + escapeRtf("Tablas origen") + "\\cell\r\n";
    rtf += "\\pard\\intbl\\qc\\plain\\f0\\fs20\\b " + escapeRtf("Tipo de relación") + "\\cell\r\n";
    rtf += "\\pard\\intbl\\qc\\plain\\f0\\fs20\\b " + escapeRtf("Campos llave") + "\\cell\r\n";
    rtf += "\\pard\\intbl\\qc\\plain\\f0\\fs20\\b " + escapeRtf("Filtros (si Aplica)") + "\\cell\r\n";
    rtf += "\\row\r\n";

    // --- Filas de datos y combinación vertical ---
    for (var dest in mapping) {
        var origins = mapping[dest];
        var isGrouped = origins.length > 1;

        for (var k = 0; k < origins.length; k++) {
            rtf += "\\trowd\\trgaph108\\trleft0";
            
            // Columna 1: Manejo de vertical merge (\clvmgf inicio, \clvmrg siguientes)
            if (isGrouped) {
                if (k === 0) {
                    rtf += "\\clvmgf\\clvertalc" + bordersCmd + "\\cellx2400";
                } else {
                    rtf += "\\clvmrg\\clvertalc" + bordersCmd + "\\cellx2400";
                }
            } else {
                rtf += "\\clvertalc" + bordersCmd + "\\cellx2400";
            }
            
            // Columnas 2 a 5
            rtf += "\\clvertalc" + bordersCmd + "\\cellx4800";
            rtf += "\\clvertalc" + bordersCmd + "\\cellx6600";
            rtf += "\\clvertalc" + bordersCmd + "\\cellx8600";
            rtf += "\\clvertalc" + bordersCmd + "\\cellx10600\r\n";

            // Contenido Columna 1
            if (isGrouped && k > 0) {
                rtf += "\\pard\\intbl\\plain\\f0\\fs20\\cell\r\n";
            } else {
                rtf += "\\pard\\intbl\\ql\\plain\\f0\\fs20 " + escapeRtf(dest) + "\\cell\r\n";
            }

            // Contenido Columna 2
            rtf += "\\pard\\intbl\\ql\\plain\\f0\\fs20 " + escapeRtf(origins[k]) + "\\cell\r\n";

            // Columnas 3, 4 y 5 vacías
            rtf += "\\pard\\intbl\\plain\\f0\\fs20\\cell\r\n";
            rtf += "\\pard\\intbl\\plain\\f0\\fs20\\cell\r\n";
            rtf += "\\pard\\intbl\\plain\\f0\\fs20\\cell\r\n";

            rtf += "\\row\r\n";
        }
    }

    rtf += "\\pard\\par\r\n}";
    Session.Output("--> OK: Estructura RTF completada con éxito.");

    // 6. Escribir archivo temporal con FileSystemObject nativo
    Session.Output("Paso 6: Guardando archivo RTF en disco temporal...");
    var fso, tempFile;
    try {
        fso = new ActiveXObject("Scripting.FileSystemObject");
        var tempFolder = fso.GetSpecialFolder(2); // 2 = Directorio temporal del sistema
        tempFile = tempFolder + "\\ea_temp_linked_doc_" + new Date().getTime() + ".rtf";

        // Todo el contenido es ASCII puro (los acentos van como \\uN?), asi que ANSI es seguro
        var textFile = fso.CreateTextFile(tempFile, true, false);
        textFile.Write(rtf);
        textFile.Close();
    } catch (e) {
        Session.Output("--> ERROR: No se pudo escribir el archivo temporal: " + e.message);
        Session.Prompt("No se pudo escribir el archivo temporal RTF en la carpeta TEMP.\n\n" + e.message, promptOK);
        return;
    }
    Session.Output("--> OK: Archivo generado en: " + tempFile);

    // 7. Cargar en Enterprise Architect
    Session.Output("Paso 7: Inyectando Linked Document en el elemento del paquete...");
    var success = targetElement.LoadLinkedDocument(tempFile);
    
    if (success) {
        targetElement.Update();
        Session.Output("--> OK: Linked Document cargado y guardado correctamente.");
    } else {
        Session.Output("--> ERROR: La API de EA devolvió 'false'.");
    }

    // 8. Limpieza
    Session.Output("Paso 8: Limpiando archivo temporal...");
    if (fso.FileExists(tempFile)) {
        fso.DeleteFile(tempFile);
    }

    Session.Output("======================================================");
    if (success) {
        Session.Output("Proceso finalizado CON ÉXITO.");
        Session.Prompt("Linked Document generado exitosamente (sin Word).", promptOK);
    } else {
        Session.Output("Proceso finalizado CON ERRORES.");
        Session.Prompt("Hubo un problema al inyectar el Linked Document.", promptOK);
    }
}

main();