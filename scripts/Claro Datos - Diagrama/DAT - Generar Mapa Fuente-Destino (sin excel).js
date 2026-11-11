!INC Local Scripts.EAConstants-JScript

function main() {
    // Aseguramos la ventana y limpiamos ejecuciones previas
    Repository.EnsureOutputVisible("Script");
    Repository.ClearOutput("Script"); 

    // Captura de tiempo de inicio
    var startTime = new Date();
    var startStr = startTime.getDate() + "/" + (startTime.getMonth() + 1) + "/" + startTime.getFullYear() + " " + 
                   ("0" + startTime.getHours()).slice(-2) + ":" + 
                   ("0" + startTime.getMinutes()).slice(-2) + ":" + 
                   ("0" + startTime.getSeconds()).slice(-2);

    // Encabezado corporativo
    Session.Output("========================================================");
    Session.Output("                   A R Q U E S O F T                    ");
    Session.Output("   Generador Automático de Mapas (Versión Standalone)   ");
    Session.Output("========================================================");
    Session.Output("Inicio de ejecución: " + startStr);
    Session.Output("--------------------------------------------------------");

    var currentDiagram = Repository.GetCurrentDiagram();

    // 1. Validaciones del entorno EA
    if (!ejecutarValidaciones(currentDiagram)) {
        Session.Output("Operación cancelada por fallos en la validación de negocio.");
        Session.Output("========================================================");
        return; 
    }

    // Recuperamos los paquetes 
    var mapPackage = Repository.GetPackageByID(currentDiagram.PackageID);
    var servicePackage = Repository.GetPackageByID(mapPackage.ParentID);

    // 2. Definición de ruta y nombre del archivo
    var wshShell = new ActiveXObject("WScript.Shell");
    var desktopPath = wshShell.SpecialFolders("Desktop");
    
	// "Texto código": nombre del código de servicio sin sus primeros 4 dígitos
	// ni el "_" que va inmediatamente después.
	var serviceCodeName = servicePackage.Name;
	var textoCodigo = serviceCodeName.substring(4);
	if (textoCodigo.charAt(0) === "_") {
		textoCodigo = textoCodigo.substring(1);
	}

	var rawFileName = serviceCodeName + "-Mapa Fuente Destino-" + textoCodigo + " v" + servicePackage.Version;
	var safeName = rawFileName.replace(/[<>:"/\\|?*]/g, "_");
	var fullPath = desktopPath + "\\" + safeName + ".xml"; // AHORA ES .XML
    
    // 3. NUEVA VALIDACIÓN: Verificamos el estado del archivo en disco
    if (!validarArchivoDestino(fullPath)) {
        Session.Output("Operación cancelada por el usuario o archivo bloqueado.");
        Session.Output("========================================================");
        return;
    }

    Session.Output("Ruta de destino confirmada: " + fullPath);
    Session.Output("Construyendo binario del libro (Sin dependencias de Excel)...");

    try {
        var xmlOutput = []; // Usamos array para concatenación masiva rápida
        
        // --- 1. CABECERAS Y ESTILOS ---
        xmlOutput.push(buildXMLHeader());

        // --- 2. HOJA: VERSIONES ---
        xmlOutput.push(buildSheetVersiones(mapPackage, servicePackage));

        // --- 3. HOJA: CONTENIDO ---
        xmlOutput.push(buildSheetContenido(mapPackage));

        // --- 4. HOJA: RESUMEN FUENTES ---
        xmlOutput.push(buildSheetResumenFuentes(mapPackage));

        // --- 5. HOJAS DINÁMICAS ---
        xmlOutput.push(buildHojasDinamicas(mapPackage));

        // --- 6. CIERRE DEL LIBRO ---
        xmlOutput.push('</Workbook>');

        Session.Output(" -> Guardando archivo en disco (UTF-8)...");

        // Guardado físico en disco soportando UTF-8 (Tildes, eñes)
        var stream = new ActiveXObject("ADODB.Stream");
        stream.Type = 2; // adTypeText
        stream.Charset = "utf-8";
        stream.Open();
        stream.WriteText(xmlOutput.join("\n"));
        stream.SaveToFile(fullPath, 2); // 2 = Crear o Sobreescribir
        stream.Close();

        // Mensaje de éxito corporativo
        Session.Output("--------------------------------------------------------");
        Session.Output("Procesamiento completado satisfactoriamente.");
        Session.Output("El artefacto XML Spreadsheet ha sido generado en su escritorio.");
        Session.Output("El usuario puede enviarlo o abrirlo directamente con Excel.");

    } catch (e) {
        Session.Output("ERROR CRÍTICO en la construcción del archivo: " + e.message);
    }
    
    // Captura de tiempo final y cálculo de duración
    var endTime = new Date();
    var endStr = endTime.getDate() + "/" + (endTime.getMonth() + 1) + "/" + endTime.getFullYear() + " " + 
                 ("0" + endTime.getHours()).slice(-2) + ":" + 
                 ("0" + endTime.getMinutes()).slice(-2) + ":" + 
                 ("0" + endTime.getSeconds()).slice(-2);

    var diffMs = endTime - startTime;
    var diffSec = Math.floor(diffMs / 1000);
    var mins = Math.floor(diffSec / 60);
    var secs = diffSec % 60;
    
    var timeStr = mins + ":" + ("0" + secs).slice(-2);

    Session.Output("--------------------------------------------------------");
    Session.Output("Fin de ejecución   : " + endStr);
    Session.Output("Tiempo de ejecución: " + timeStr + " (mm:ss)");
    Session.Output("========================================================");
}


// =========================================================
// MÉTODOS DE CONSTRUCCIÓN XML SPREADSHEET 2003
// =========================================================

function buildXMLHeader() {
    var xml = [];
    xml.push('<?xml version="1.0" encoding="utf-8"?>');
    xml.push('<?mso-application progid="Excel.Sheet"?>');
    xml.push('<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"');
    xml.push(' xmlns:o="urn:schemas-microsoft-com:office:office"');
    xml.push(' xmlns:x="urn:schemas-microsoft-com:office:excel"');
    xml.push(' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">');
    
    // -- DEFINICIÓN DE ESTILOS GLOBALES --
    xml.push('<Styles>');
    // Estilo Base
    xml.push('  <Style ss:ID="Default" ss:Name="Normal"><Alignment ss:Vertical="Bottom"/><Font ss:FontName="Arial" ss:Size="8"/></Style>');
    
    // Títulos de versión
    xml.push('  <Style ss:ID="sTitle"><Alignment ss:Horizontal="Center" ss:Vertical="Center"/><Font ss:FontName="Calibri Light" ss:Size="20" ss:Bold="1"/></Style>');
    xml.push('  <Style ss:ID="sSubTitle"><Alignment ss:Horizontal="Center" ss:Vertical="Center"/><Font ss:FontName="Calibri Light" ss:Size="11"/></Style>');
    
    // Cajas Rojas (Código servicio y tablas)
    xml.push('  <Style ss:ID="sRedBox"><Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#C00000" ss:Pattern="Solid"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders></Style>');
    xml.push('  <Style ss:ID="sRedTableHead"><Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/><Font ss:FontName="Arial" ss:Size="8" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#C00000" ss:Pattern="Solid"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders></Style>');
    xml.push('  <Style ss:ID="sGrayTableHead"><Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/><Font ss:FontName="Arial" ss:Size="9" ss:Bold="1" ss:Color="#000000"/><Interior ss:Color="#BFBFBF" ss:Pattern="Solid"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders></Style>');
    
    // Cajas dinámicas
    xml.push('  <Style ss:ID="sOrangeHead"><Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/><Font ss:FontName="Arial" ss:Size="8" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#C55A11" ss:Pattern="Solid"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders></Style>');
    xml.push('  <Style ss:ID="sGreenHead"><Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/><Font ss:FontName="Arial" ss:Size="8" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#548135" ss:Pattern="Solid"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders></Style>');
    xml.push('  <Style ss:ID="sLightOrangeHead"><Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/><Font ss:FontName="Arial" ss:Size="8" ss:Bold="1" ss:Color="#000000"/><Interior ss:Color="#F7CAAC" ss:Pattern="Solid"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders></Style>');
    xml.push('  <Style ss:ID="sLightGreenHead"><Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/><Font ss:FontName="Arial" ss:Size="8" ss:Bold="1" ss:Color="#000000"/><Interior ss:Color="#A8D08D" ss:Pattern="Solid"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders></Style>');
    
    // Cajas Azules
    xml.push('  <Style ss:ID="sBlueBox"><Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/><Font ss:FontName="Calibri" ss:Size="10" ss:Color="#0000FF"/><Interior ss:Color="#DDEBF7" ss:Pattern="Solid"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders></Style>');
    
    // Bordes y Textos Genéricos
    xml.push('  <Style ss:ID="sBorder"><Alignment ss:Vertical="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders></Style>');
    xml.push('  <Style ss:ID="sBorderCenter"><Alignment ss:Horizontal="Center" ss:Vertical="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders></Style>');
    xml.push('  <Style ss:ID="sBorderRedText"><Alignment ss:Vertical="Center"/><Font ss:FontName="Arial" ss:Size="8" ss:Color="#FF0000"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders></Style>');
    xml.push('  <Style ss:ID="sBorderRedTextCenter"><Alignment ss:Horizontal="Center" ss:Vertical="Center"/><Font ss:FontName="Arial" ss:Size="8" ss:Color="#FF0000"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders></Style>');
    xml.push('  <Style ss:ID="sBorderWrap"><Alignment ss:Vertical="Center" ss:WrapText="1"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders></Style>');
    xml.push('  <Style ss:ID="sBorderWrapRed"><Alignment ss:Vertical="Center" ss:WrapText="1"/><Font ss:FontName="Arial" ss:Size="8" ss:Color="#FF0000"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders></Style>');
    xml.push('  <Style ss:ID="sNumberFmt"><Alignment ss:Vertical="Center"/><NumberFormat ss:Format="#,##0"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders></Style>');
    xml.push('  <Style ss:ID="sNumberFmtRed"><Alignment ss:Vertical="Center"/><Font ss:Color="#FF0000"/><NumberFormat ss:Format="#,##0"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders></Style>');
    
    // Estilos especiales
    xml.push('  <Style ss:ID="sBold"><Font ss:Bold="1"/></Style>');
    xml.push('  <Style ss:ID="sHyperlink"><Font ss:Color="#0000FF" ss:Underline="Single"/></Style>');
    xml.push('  <Style ss:ID="sH1"><Alignment ss:Horizontal="Center" ss:Vertical="Center"/><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#8B0000" ss:Pattern="Solid"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders></Style>');
    
    xml.push('</Styles>');
    return xml.join("\n");
}


// --- HOJA 1: VERSIONES ---
function buildSheetVersiones(mapPackage, servicePackage) {
    Session.Output(" -> Escribiendo XML para hoja VERSIONES...");
    var xml = [];
    xml.push('<Worksheet ss:Name="VERSIONES"><Table>');
    
    // Anchos de columnas en puntos (1 unidad Excel = ~5.25 puntos)
    xml.push('<Column ss:Width="70"/>'); // A
    xml.push('<Column ss:Width="200"/>'); // B
    xml.push('<Column ss:Width="90"/>'); // C
    xml.push('<Column ss:Width="90"/>'); // D
    xml.push('<Column ss:Width="250"/>'); // E
    xml.push('<Column ss:Width="180"/>'); // F
    xml.push('<Column ss:Width="450"/>'); // G

    // Datos extraídos de EA
    var versionPackage = mapPackage.Packages.GetAt(0);
    var versionDiagram = versionPackage.Diagrams.GetAt(0);
    var objetosVersion = versionDiagram.DiagramObjects;
    var listaVersiones = [];

    for (var i = 0; i < objetosVersion.Count; i++) {
        var objVer = objetosVersion.GetAt(i);
        var elemento = Repository.GetElementByID(objVer.ElementID);
        var getTagValue = function(el, tagName) {
            for (var t = 0; t < el.TaggedValues.Count; t++) {
                var tag = el.TaggedValues.GetAt(t);
                if (tag.Name == tagName) return tag.Value;
            }
            return ""; 
        };
        listaVersiones.push({
            versionNum: elemento.Name,
            epica: limpiarTextoEA(getTagValue(elemento, "Épica")),
            fase: limpiarTextoEA(getTagValue(elemento, "Fase")),
            fecha: limpiarTextoEA(getTagValue(elemento, "Fecha")),
            elaboro: limpiarTextoEA(getTagValue(elemento, "Elaboró")),
            notas: limpiarTextoEA(elemento.Notes),
            esNuevoModificado: getTagValue(elemento, "Es nuevo o modificado")
        });
    }

    listaVersiones.sort(function(a, b) {
        var partesA = a.versionNum.split('.');
        var partesB = b.versionNum.split('.');
        var longitud = Math.max(partesA.length, partesB.length);
        for (var k = 0; k < longitud; k++) {
            var numA = parseInt(partesA[k]) || 0;
            var numB = parseInt(partesB[k]) || 0;
            if (numA > numB) return 1;
            if (numA < numB) return -1;
        }
        return 0; 
    });
    var lastVerStr = listaVersiones.length > 0 ? listaVersiones[listaVersiones.length - 1].versionNum : "0.0";

    // Fila 1 a 4 (Encabezado)
    xml.push('<Row ss:Height="25">');
    xml.push('  <Cell ss:Index="2" ss:MergeAcross="2" ss:MergeDown="3"><Data ss:Type="String"></Data></Cell>'); // B1:D4 Placeholder Logo
    xml.push('  <Cell ss:Index="5" ss:MergeAcross="1" ss:MergeDown="3" ss:StyleID="sTitle"><Data ss:Type="String">MAPA FUENTE DESTINO</Data></Cell>'); // E1:F4
    xml.push('  <Cell ss:Index="7" ss:MergeDown="1" ss:StyleID="sSubTitle"><Data ss:Type="String">Gerencia Arquitectura e Ingeniería de Datos</Data></Cell>'); // G1:G2
    xml.push('</Row>');
    xml.push('<Row ss:Height="20"></Row>');
    xml.push('<Row ss:Height="20"><Cell ss:Index="7" ss:StyleID="sSubTitle"><Data ss:Type="String">Versión inicial:</Data></Cell></Row>');
    xml.push('<Row ss:Height="20"><Cell ss:Index="7" ss:StyleID="sSubTitle"><Data ss:Type="String">Versión ' + escapeXML(lastVerStr) + '</Data></Cell></Row>');
    
    xml.push('<Row ss:Index="7">');
    xml.push('  <Cell ss:Index="2" ss:StyleID="sRedBox"><Data ss:Type="String">CÓDIGO DE SERVICIO</Data></Cell>');
    xml.push('</Row>');
    xml.push('<Row>');
    xml.push('  <Cell ss:Index="2" ss:StyleID="sBlueBox"><Data ss:Type="String">' + escapeXML(servicePackage != null ? servicePackage.Name : "") + '</Data></Cell>');
    xml.push('</Row>');

    xml.push('<Row ss:Index="10">');
    xml.push('  <Cell ss:Index="2" ss:MergeAcross="5" ss:StyleID="sRedBox"><Data ss:Type="String">HISTORIAL DE VERSIONES</Data></Cell>');
    xml.push('</Row>');

    // Títulos de tabla
    xml.push('<Row ss:Index="12">');
    var titsVer = ["VERSIÓN", "N EPICA", "N FASE", "FECHA", "ELABORÓ", "COMENTARIOS DE LA VERSIÓN"];
    for (var c = 0; c < 6; c++) {
        xml.push('  <Cell ss:Index="' + (c+2) + '" ss:StyleID="sGrayTableHead"><Data ss:Type="String">' + titsVer[c] + '</Data></Cell>');
    }
    xml.push('</Row>');

    // Datos tabla
    for (var v = 0; v < listaVersiones.length; v++) {
        var item = listaVersiones[v];
        var isMod = item.esNuevoModificado.toLowerCase().replace(/^\s+|\s+$/g, '') == "true";
        var stCen = isMod ? "sBorderRedTextCenter" : "sBorderCenter";
        var stLeft = isMod ? "sBorderRedText" : "sBorder";
        var stWrap = isMod ? "sBorderWrapRed" : "sBorderWrap";
        
        xml.push('<Row>');
        xml.push('  <Cell ss:Index="2" ss:StyleID="' + stCen + '"><Data ss:Type="String">' + escapeXML("'" + item.versionNum) + '</Data></Cell>');
        xml.push('  <Cell ss:Index="3" ss:StyleID="' + stCen + '"><Data ss:Type="String">' + escapeXML(item.epica) + '</Data></Cell>');
        xml.push('  <Cell ss:Index="4" ss:StyleID="' + stCen + '"><Data ss:Type="String">' + escapeXML(item.fase) + '</Data></Cell>');
        xml.push('  <Cell ss:Index="5" ss:StyleID="' + stCen + '"><Data ss:Type="String">' + escapeXML(item.fecha) + '</Data></Cell>');
        xml.push('  <Cell ss:Index="6" ss:StyleID="' + stLeft + '"><Data ss:Type="String">' + escapeXML(item.elaboro) + '</Data></Cell>');
        xml.push('  <Cell ss:Index="7" ss:StyleID="' + stWrap + '"><Data ss:Type="String">' + escapeXML(item.notas) + '</Data></Cell>');
        xml.push('</Row>');
    }

    xml.push('</Table>');
    xml.push('<WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel"><DisplayGridlines>False</DisplayGridlines></WorksheetOptions>');
    xml.push('</Worksheet>');
    return xml.join("\n");
}


// --- HOJA 2: CONTENIDO ---
function buildSheetContenido(mapPackage) {
    Session.Output(" -> Escribiendo XML para hoja CONTENIDO...");
    var xml = [];
    xml.push('<Worksheet ss:Name="CONTENIDO"><Table>');

    // Anchos
    var anchos = [25, 110, 60, 250, 320, 130, 130, 90, 60, 80, 80, 80, 100];
    for (var a = 0; a < anchos.length; a++) xml.push('<Column ss:Width="' + anchos[a] + '"/>');

    var getTagValue = function(el, tagName) {
        for (var t = 0; t < el.TaggedValues.Count; t++) {
            var tag = el.TaggedValues.GetAt(t);
            if (tag.Name == tagName) return tag.Value;
        }
        return ""; 
    };
    var getTagNotes = function(el, tagName) {
        for (var t = 0; t < el.TaggedValues.Count; t++) {
            var tag = el.TaggedValues.GetAt(t);
            if (tag.Name == tagName) return tag.Notes;
        }
        return ""; 
    };

    var diagramas = mapPackage.Diagrams;
    var elementosValidos = {}; 
    var listaContenido = [];

    for (var d = 0; d < diagramas.Count; d++) {
        var diag = diagramas.GetAt(d);
        var destinosValidos = {}; 
        for (var k = 0; k < diag.DiagramLinks.Count; k++) {
            var conn = Repository.GetConnectorByID(diag.DiagramLinks.GetAt(k).ConnectorID);
            if (conn.Type == "Dependency" || conn.Stereotype == "Transformación") destinosValidos[conn.SupplierID] = true;
        }
        for (var j = 0; j < diag.DiagramObjects.Count; j++) {
            var elID = diag.DiagramObjects.GetAt(j).ElementID;
            if (elementosValidos[elID]) continue;
            if (destinosValidos[elID]) {
                var el = Repository.GetElementByID(elID);
                var stereo = el.Stereotype;
                if (stereo == "Tabla" || stereo == "Vista" || stereo == "Archivo") {
                    elementosValidos[elID] = true;
                    var baseDatos = "", esquema = "";
                    if (stereo == "Archivo") {
                        baseDatos = "-"; esquema = "-";
                    } else { 
                        var parentElem = el.ParentID > 0 ? Repository.GetElementByID(el.ParentID) : null;
                        if (parentElem != null && parentElem.Stereotype == "Base de Datos") {
                            baseDatos = parentElem.Name; esquema = parentElem.Name;
                        } else if (parentElem != null && parentElem.Stereotype == "Esquema") {
                            esquema = parentElem.Name;
                            var grandParentElem = parentElem.ParentID > 0 ? Repository.GetElementByID(parentElem.ParentID) : null;
                            if (grandParentElem != null && grandParentElem.Stereotype == "Base de Datos") baseDatos = grandParentElem.Name;
                            else baseDatos = getTagValue(el, "Base de datos");
                        } else {
                            baseDatos = getTagValue(el, "Base de datos"); esquema = getTagValue(el, "Esquema");
                        }
                    }

                    var critHistRaw = getTagValue(el, "Criterio Histórico").toLowerCase().replace(/^\s+|\s+$/g, '');
                    var critHistExcel = critHistRaw == "true" ? "Sí" : (critHistRaw == "false" ? "N/A" : getTagValue(el, "Criterio Histórico"));
                    var nomLimpio = el.Name.replace(/[\[\]:*?/\\]/g, "").substring(0, 31); // Nombre seguro para Hyperlink
                    
                    listaContenido.push({
                        baseDatos: baseDatos, esquema: esquema, nombre: el.Name, link: nomLimpio,
                        notas: limpiarTextoEA(el.Notes), granularidad: getTagValue(el, "Granularidad"), campoDistribucion: getTagValue(el, "Campo de distribución"),
                        tipoEntidad: getTagValue(el, "Tipo entidad"), periodicidad: getTagValue(el, "Periodicidad"),
                        cargaInicial: getTagValue(el, "Carga inicial (registros)"), cargaIncremental: getTagValue(el, "Carga incremental (registros)"),
                        criterioHistorico: critHistExcel, observaciones: getTagNotes(el, "Observaciones"),
                        esNuevoModificado: getTagValue(el, "Es nuevo o modificado")
                    });
                }
            }
        }
    }

    listaContenido.sort(function(a, b) {
        if (a.baseDatos.toUpperCase() !== b.baseDatos.toUpperCase()) return a.baseDatos.toUpperCase() < b.baseDatos.toUpperCase() ? -1 : 1;
        if (a.esquema.toUpperCase() !== b.esquema.toUpperCase()) return a.esquema.toUpperCase() < b.esquema.toUpperCase() ? -1 : 1;
        return a.nombre.toUpperCase() < b.nombre.toUpperCase() ? -1 : (a.nombre.toUpperCase() > b.nombre.toUpperCase() ? 1 : 0);
    });

    var titulos = ["N°", "BASE DE DATOS", "ESQUEMA", "NOMBRE TABLA/VISTA", "DESCRIPCIÓN", "GRANULARIDAD", "CAMPO DE DISTRIBUCIÓN", "TIPO ENTIDAD", "FRECUENCIA CARGA", "VOLUMETRÍA CARGA INICIAL", "VOLUMETRÍA CARGA INCREMENTAL", "CRITERIO PARA PASO A HISTÓRICO", "OBSERVACIONES"];
    
    xml.push('<Row>');
    for (var c = 0; c < 13; c++) xml.push('  <Cell ss:Index="'+(c+1)+'" ss:StyleID="sRedTableHead"><Data ss:Type="String">' + titulos[c] + '</Data></Cell>');
    xml.push('</Row>');

    for (var i = 0; i < listaContenido.length; i++) {
        var item = listaContenido[i];
        var isMod = item.esNuevoModificado.toLowerCase().replace(/^\s+|\s+$/g, '') != "false";
        var stNorm = isMod ? "sBorderRedText" : "sBorder";
        var stNum = isMod ? "sNumberFmtRed" : "sNumberFmt";

        var cIni = parseFloat(item.cargaInicial) || item.cargaInicial;
        var cInc = parseFloat(item.cargaIncremental) || item.cargaIncremental;
        var tIni = isNaN(cIni) || cIni === "" ? 'String' : 'Number';
        var tInc = isNaN(cInc) || cInc === "" ? 'String' : 'Number';
        
        xml.push('<Row>');
        xml.push('  <Cell ss:Index="1" ss:StyleID="' + stNorm + '"><Data ss:Type="Number">' + (i + 1) + '</Data></Cell>');
        xml.push('  <Cell ss:Index="2" ss:StyleID="' + stNorm + '"><Data ss:Type="String">' + escapeXML(item.baseDatos) + '</Data></Cell>');
        xml.push('  <Cell ss:Index="3" ss:StyleID="' + stNorm + '"><Data ss:Type="String">' + escapeXML(item.esquema) + '</Data></Cell>');
        // Hipervínculo a la hoja dinámica
        xml.push('  <Cell ss:Index="4" ss:StyleID="' + stNorm + '" ss:HRef="#\'' + escapeXML(item.link) + '\'!A1"><Data ss:Type="String">' + escapeXML(item.nombre) + '</Data></Cell>');
        xml.push('  <Cell ss:Index="5" ss:StyleID="' + stNorm + '"><Data ss:Type="String">' + escapeXML(item.notas) + '</Data></Cell>');
        xml.push('  <Cell ss:Index="6" ss:StyleID="' + stNorm + '"><Data ss:Type="String">' + escapeXML(item.granularidad) + '</Data></Cell>');
        xml.push('  <Cell ss:Index="7" ss:StyleID="' + stNorm + '"><Data ss:Type="String">' + escapeXML(item.campoDistribucion) + '</Data></Cell>');
        xml.push('  <Cell ss:Index="8" ss:StyleID="' + stNorm + '"><Data ss:Type="String">' + escapeXML(item.tipoEntidad) + '</Data></Cell>');
        xml.push('  <Cell ss:Index="9" ss:StyleID="' + stNorm + '"><Data ss:Type="String">' + escapeXML(item.periodicidad) + '</Data></Cell>');
        xml.push('  <Cell ss:Index="10" ss:StyleID="' + stNum + '"><Data ss:Type="' + tIni + '">' + escapeXML(cIni) + '</Data></Cell>');
        xml.push('  <Cell ss:Index="11" ss:StyleID="' + stNum + '"><Data ss:Type="' + tInc + '">' + escapeXML(cInc) + '</Data></Cell>');
        xml.push('  <Cell ss:Index="12" ss:StyleID="' + stNorm + '"><Data ss:Type="String">' + escapeXML(item.criterioHistorico) + '</Data></Cell>');
        xml.push('  <Cell ss:Index="13" ss:StyleID="' + stNorm + '"><Data ss:Type="String">' + escapeXML(item.observaciones) + '</Data></Cell>');
        xml.push('</Row>');
    }

    xml.push('</Table>');
    xml.push('<WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel"><DisplayGridlines>False</DisplayGridlines></WorksheetOptions>');
    xml.push('</Worksheet>');
    return xml.join("\n");
}


// --- HOJA 3: RESUMEN_FUENTES ---
function buildSheetResumenFuentes(mapPackage) {
    Session.Output(" -> Escribiendo XML para hoja RESUMEN_FUENTES...");
    var xml = [];
    xml.push('<Worksheet ss:Name="RESUMEN_FUENTES"><Table>');

    // Anchos
    var anchos = [25, 230, 30, 80, 80, 140, 90, 250, 260, 430];
    for (var a = 0; a < anchos.length; a++) xml.push('<Column ss:Width="' + anchos[a] + '"/>');

    var getTagValue = function(el, tagName) {
        for (var t = 0; t < el.TaggedValues.Count; t++) {
            var tag = el.TaggedValues.GetAt(t);
            if (tag.Name == tagName) return tag.Value;
        }
        return ""; 
    };

    var diagramas = mapPackage.Diagrams;
    var mapaDestinos = {};
    for (var d = 0; d < diagramas.Count; d++) {
        var diag = diagramas.GetAt(d);
        for (var k = 0; k < diag.DiagramLinks.Count; k++) {
            var conn = Repository.GetConnectorByID(diag.DiagramLinks.GetAt(k).ConnectorID);
            if (conn.Type == "Dependency" || conn.Stereotype == "Transformación") {
                var elDestino = Repository.GetElementByID(conn.SupplierID);
                var elFuente = Repository.GetElementByID(conn.ClientID);
                var sDes = elDestino.Stereotype, sFue = elFuente.Stereotype;
                if ((sDes=="Tabla"||sDes=="Vista"||sDes=="Archivo") && (sFue=="Tabla"||sFue=="Vista"||sFue=="Archivo"||sFue=="Transformación sin fuente")) {
                    if (!mapaDestinos[elDestino.ElementID]) mapaDestinos[elDestino.ElementID] = { elemento: elDestino, fuentes: {} };
                    mapaDestinos[elDestino.ElementID].fuentes[elFuente.ElementID] = elFuente;
                }
            }
        }
    }

    var listaDestinos = [];
    for (var keyDestino in mapaDestinos) {
        var objDestino = mapaDestinos[keyDestino];
        var arrayFuentes = [], tieneFuentesNormales = false;
        for (var kF in objDestino.fuentes) if (objDestino.fuentes[kF].Stereotype != "Transformación sin fuente") tieneFuentesNormales = true;
        for (var kF in objDestino.fuentes) {
            if (objDestino.fuentes[kF].Stereotype == "Transformación sin fuente" && tieneFuentesNormales) continue; 
            arrayFuentes.push(objDestino.fuentes[kF]);
        }
        if (arrayFuentes.length > 0) listaDestinos.push({ elemento: objDestino.elemento, fuentes: arrayFuentes });
    }
    listaDestinos.sort(function(a, b) { return a.elemento.Name.toUpperCase().localeCompare(b.elemento.Name.toUpperCase()); });

    // Cabeceras combinadas
    xml.push('<Row>');
    xml.push('  <Cell ss:Index="1" ss:MergeDown="1" ss:StyleID="sRedTableHead"><Data ss:Type="String">N°</Data></Cell>');
    xml.push('  <Cell ss:Index="2" ss:MergeDown="1" ss:StyleID="sRedTableHead"><Data ss:Type="String">NOMBRE ENTIDAD</Data></Cell>');
    xml.push('  <Cell ss:Index="3" ss:MergeAcross="7" ss:StyleID="sRedTableHead"><Data ss:Type="String">FUENTES</Data></Cell>');
    xml.push('</Row>');
    xml.push('<Row>');
    var subTits = ["#", "TIPO FUENTE", "MOTOR BD", "BASE DE DATOS", "ESQUEMA", "TABLA", "RUTA", "OBSERVACIONES"];
    for (var c = 0; c < 8; c++) xml.push('  <Cell ss:Index="'+(c+3)+'" ss:StyleID="sRedTableHead"><Data ss:Type="String">' + subTits[c] + '</Data></Cell>');
    xml.push('</Row>');

    var iteradorDestino = 1;
    for (var i = 0; i < listaDestinos.length; i++) {
        var destino = listaDestinos[i];
        var numFuentes = destino.fuentes.length;
        var modDestino = getTagValue(destino.elemento, "Es nuevo o modificado").toLowerCase().replace(/^\s+|\s+$/g, '') !== "false";
        var stDestino = modDestino ? "sBorderRedTextCenter" : "sBorderCenter";

        destino.fuentes.sort(function(a, b) { return a.Name.toUpperCase().localeCompare(b.Name.toUpperCase()); });

        for (var j = 0; j < numFuentes; j++) {
            var fuente = destino.fuentes[j];
            var modFuente = getTagValue(fuente, "Es nuevo o modificado").toLowerCase().replace(/^\s+|\s+$/g, '') !== "false";
            var stFuente = modFuente ? "sBorderWrapRed" : "sBorderWrap";
            var stFuenteC = modFuente ? "sBorderRedTextCenter" : "sBorderCenter";

            xml.push('<Row>');
            if (j == 0) { // Solo en la primera fuente se escribe la celda del Destino (con Merge si aplica)
                var mergeD = numFuentes > 1 ? ' ss:MergeDown="'+(numFuentes-1)+'"' : '';
                xml.push('  <Cell ss:Index="1"' + mergeD + ' ss:StyleID="' + stDestino + '"><Data ss:Type="Number">' + iteradorDestino + '</Data></Cell>');
                xml.push('  <Cell ss:Index="2"' + mergeD + ' ss:StyleID="' + stDestino + '"><Data ss:Type="String">' + escapeXML(destino.elemento.Name) + '</Data></Cell>');
            }

            if (fuente.Stereotype == "Transformación sin fuente") {
                xml.push('  <Cell ss:Index="3" ss:StyleID="' + stFuenteC + '"><Data ss:Type="String"></Data></Cell>');
                for(var bl=4; bl<=9; bl++) xml.push('  <Cell ss:Index="'+bl+'" ss:StyleID="' + stFuente + '"><Data ss:Type="String"></Data></Cell>');
                xml.push('  <Cell ss:Index="10" ss:StyleID="' + stFuente + '"><Data ss:Type="String">Llenado manual</Data></Cell>');
            } else {
                var valTipo = fuente.Stereotype == "Archivo" ? "Archivo plano" : "Base de Datos";
                var valMotor = "-", valBd = "-", valEsq = "-", valRuta = "";
                
                if (fuente.Stereotype == "Archivo") valRuta = getTagValue(fuente, "Ruta servidor");
                else {
                    var nodo = fuente, eEsq = null, eBD = null, eMot = null;
                    for (var lvl = 0; lvl < 3; lvl++) {
                        if (nodo.ParentID > 0) {
                            nodo = Repository.GetElementByID(nodo.ParentID);
                            if (nodo.Type == "Package") break; 
                            if (nodo.Stereotype == "Esquema" && !eEsq) eEsq = nodo;
                            if (nodo.Stereotype == "Base de Datos" && !eBD) eBD = nodo;
                            if (nodo.Stereotype == "Motor base de datos" && !eMot) eMot = nodo;
                        } else break; 
                    }
                    valMotor = eMot ? getTagValue(eMot, "Tipo motor base de datos") : "";
                    valBd = eBD ? eBD.Name : getTagValue(fuente, "Base de datos");
                    valEsq = eEsq ? eEsq.Name : (eBD ? eBD.Name : getTagValue(fuente, "Esquema"));
                }
                
                xml.push('  <Cell ss:Index="3" ss:StyleID="' + stFuenteC + '"><Data ss:Type="String">' + (iteradorDestino + "." + (j+1)) + '</Data></Cell>');
                xml.push('  <Cell ss:Index="4" ss:StyleID="' + stFuente + '"><Data ss:Type="String">' + escapeXML(valTipo) + '</Data></Cell>');
                xml.push('  <Cell ss:Index="5" ss:StyleID="' + stFuente + '"><Data ss:Type="String">' + escapeXML(valMotor) + '</Data></Cell>');
                xml.push('  <Cell ss:Index="6" ss:StyleID="' + stFuente + '"><Data ss:Type="String">' + escapeXML(valBd) + '</Data></Cell>');
                xml.push('  <Cell ss:Index="7" ss:StyleID="' + stFuente + '"><Data ss:Type="String">' + escapeXML(valEsq) + '</Data></Cell>');
                xml.push('  <Cell ss:Index="8" ss:StyleID="' + stFuente + '"><Data ss:Type="String">' + escapeXML(fuente.Name) + '</Data></Cell>');
                xml.push('  <Cell ss:Index="9" ss:StyleID="' + stFuente + '"><Data ss:Type="String">' + escapeXML(valRuta) + '</Data></Cell>');
                xml.push('  <Cell ss:Index="10" ss:StyleID="' + stFuente + '"><Data ss:Type="String">' + escapeXML(limpiarTextoEA(fuente.Notes)) + '</Data></Cell>');
            }
            xml.push('</Row>');
        }
        iteradorDestino++;
    }

    xml.push('</Table>');
    // Inmovilizar fila 2
    xml.push('<WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel">');
    xml.push('  <DisplayGridlines>False</DisplayGridlines>');
    xml.push('  <FreezePanes/>');
    xml.push('  <SplitHorizontal>2</SplitHorizontal><TopRowBottomPane>2</TopRowBottomPane><ActivePane>2</ActivePane>');
    xml.push('</WorksheetOptions>');
    xml.push('</Worksheet>');
    return xml.join("\n");
}


// --- HOJAS 4+: DINÁMICAS ---
function buildHojasDinamicas(mapPackage) {
    Session.Output(" -> Procesando hojas dinámicas para los Destinos...");
    var xmlAll = [];
    var diagramas = mapPackage.Diagrams;
    var mapaDestinos = {};

    var getTagValue = function(el, tagName) { for (var t=0; t<el.TaggedValues.Count; t++) { var tag = el.TaggedValues.GetAt(t); if (tag.Name == tagName) return tag.Value; } return ""; };
    var getConnTagValue = function(conn, tagName) { for (var t=0; t<conn.TaggedValues.Count; t++) { var tag = conn.TaggedValues.GetAt(t); if (tag.Name == tagName) return tag.Value; } return ""; };
    var getConnTagNotes = function(conn, tagName) { for (var t=0; t<conn.TaggedValues.Count; t++) { var tag = conn.TaggedValues.GetAt(t); if (tag.Name == tagName) return tag.Notes; } return ""; };
    var getFeatureGuid = function(styleEx, isSource) {
        if (!styleEx) return ""; var idx = styleEx.indexOf(isSource ? "LFSP=" : "LFEP=");
        return (idx !== -1) ? styleEx.substring(idx + 5, idx + 43) : "";
    };

    for (var d = 0; d < diagramas.Count; d++) {
        var diag = diagramas.GetAt(d);
        for (var k = 0; k < diag.DiagramLinks.Count; k++) {
            var conn = Repository.GetConnectorByID(diag.DiagramLinks.GetAt(k).ConnectorID);
            if (conn.Type == "Dependency" || conn.Stereotype == "Transformación") {
                var elDestino = Repository.GetElementByID(conn.SupplierID);
                var st = elDestino.Stereotype;
                if (st == "Tabla" || st == "Vista" || st == "Archivo") {
                    if (!mapaDestinos[elDestino.ElementID]) mapaDestinos[elDestino.ElementID] = { elemento: elDestino, conectores: [] };
                    var existe = false;
                    for (var c=0; c<mapaDestinos[elDestino.ElementID].conectores.length; c++) if (mapaDestinos[elDestino.ElementID].conectores[c].ConnectorID == conn.ConnectorID) existe = true;
                    if (!existe) mapaDestinos[elDestino.ElementID].conectores.push(conn);
                }
            }
        }
    }

    var anchos = [110, 70, 60, 220, 15, 150, 80, 55, 190, 190, 90, 15, 110, 110, 110];

    for (var keyDestino in mapaDestinos) {
        var destinoObj = mapaDestinos[keyDestino];
        var elDestino = destinoObj.elemento;
        var nomOriginal = elDestino.Name;
        var nomHoja = nomOriginal.replace(/[\[\]:*?/\\]/g, "").substring(0, 31);
        
        var xml = [];
        xml.push('<Worksheet ss:Name="' + escapeXML(nomHoja) + '"><Table>');
        for (var a = 0; a < anchos.length; a++) xml.push('<Column ss:Width="' + anchos[a] + '"/>');

        // Fila 1: Indice Hyperlink
        xml.push('<Row>');
        xml.push('  <Cell ss:Index="1" ss:StyleID="sHyperlink" ss:HRef="#CONTENIDO!A1"><Data ss:Type="String">Ir al Índice</Data></Cell>');
        xml.push('</Row>');

        // Fila 2: Título Entidad
        xml.push('<Row>');
        xml.push('  <Cell ss:Index="1" ss:StyleID="sH1"><Data ss:Type="String">NOMBRE ENTIDAD</Data></Cell>');
        xml.push('  <Cell ss:Index="2" ss:MergeAcross="1" ss:StyleID="sBorderCenter"><Data ss:Type="String">' + escapeXML(nomOriginal) + '</Data></Cell>');
        xml.push('</Row>');
        
        xml.push('<Row></Row>'); // Fila 3 vacía

        // Fila 4: Cabeceras Globales
        xml.push('<Row>');
        xml.push('  <Cell ss:Index="1" ss:MergeAcross="3" ss:StyleID="sOrangeHead"><Data ss:Type="String">DESTINO</Data></Cell>');
        xml.push('  <Cell ss:Index="6" ss:MergeAcross="5" ss:StyleID="sGreenHead"><Data ss:Type="String">FUENTE</Data></Cell>');
        xml.push('  <Cell ss:Index="13" ss:MergeAcross="2" ss:StyleID="sOrangeHead"><Data ss:Type="String">TRANSFORMACIÓN</Data></Cell>');
        xml.push('</Row>');

        // Fila 5: Subcabeceras
        xml.push('<Row>');
        xml.push('  <Cell ss:Index="1" ss:StyleID="sLightOrangeHead"><Data ss:Type="String">Nombre del campo</Data></Cell>');
        xml.push('  <Cell ss:Index="2" ss:StyleID="sLightOrangeHead"><Data ss:Type="String">Tipo de dato</Data></Cell>');
        xml.push('  <Cell ss:Index="3" ss:StyleID="sLightOrangeHead"><Data ss:Type="String">Cambiante</Data></Cell>');
        xml.push('  <Cell ss:Index="4" ss:StyleID="sLightOrangeHead"><Data ss:Type="String">Descripción del campo</Data></Cell>');
        
        xml.push('  <Cell ss:Index="6" ss:StyleID="sLightGreenHead"><Data ss:Type="String">Fuente</Data></Cell>');
        xml.push('  <Cell ss:Index="7" ss:StyleID="sLightGreenHead"><Data ss:Type="String">Base de datos</Data></Cell>');
        xml.push('  <Cell ss:Index="8" ss:StyleID="sLightGreenHead"><Data ss:Type="String">Esquema</Data></Cell>');
        xml.push('  <Cell ss:Index="9" ss:StyleID="sLightGreenHead"><Data ss:Type="String">Nombre Tabla</Data></Cell>');
        xml.push('  <Cell ss:Index="10" ss:StyleID="sLightGreenHead"><Data ss:Type="String">Nombre Campo</Data></Cell>');
        xml.push('  <Cell ss:Index="11" ss:StyleID="sLightGreenHead"><Data ss:Type="String">Tipo Dato</Data></Cell>');
        
        xml.push('  <Cell ss:Index="13" ss:StyleID="sLightOrangeHead"><Data ss:Type="String">Regla de negocio</Data></Cell>');
        xml.push('  <Cell ss:Index="14" ss:StyleID="sLightOrangeHead"><Data ss:Type="String">Filtros</Data></Cell>');
        xml.push('  <Cell ss:Index="15" ss:StyleID="sLightOrangeHead"><Data ss:Type="String">Observaciones</Data></Cell>');
        xml.push('</Row>');

        for (var i = 0; i < destinoObj.conectores.length; i++) {
            var conn = destinoObj.conectores[i];
            
            var guidDes = getFeatureGuid(conn.StyleEx, false);
            var aDes = guidDes !== "" ? Repository.GetAttributeByGuid(guidDes) : null;
            var elFue = Repository.GetElementByID(conn.ClientID);
            var guidFue = getFeatureGuid(conn.StyleEx, true);
            var aFue = guidFue !== "" ? Repository.GetAttributeByGuid(guidFue) : null;

            var nADes = aDes ? aDes.Name : "N/A (Sin atributo)";
            var tADes = "";
			if (aDes) { tADes = aDes.Type; if (tADes.toLowerCase() == "varchar" && aDes.Length != "") tADes += "(" + aDes.Length + ")"; }
            var noADes = aDes ? limpiarTextoEA(aDes.Notes) : "";

            // Regla "Cambiante": según el Initial Value (Default) del atributo destino
            var initValRaw = aDes ? aDes.Default : "";
            var initValNorm = (initValRaw ? initValRaw.toString() : "").toLowerCase().replace(/^\s+|\s+$/g, '');
            var cambiante = (initValNorm == "nuevo" || initValNorm == "nueva" || initValNorm == "modificado" || initValNorm == "modificada") ? "SI" : "N/A";

            var stF = elFue.Stereotype, vBdF = "", vEsqF = "", nAFue = "";
            if (stF == "Archivo" || stF == "Transformación sin fuente") {
                if (stF == "Archivo" && aFue) nAFue = aFue.Name; 
            } else {
                var nodo = elFue, eEsq = null, eBD = null;
                for (var lvl=0; lvl<3; lvl++) {
                    if (nodo.ParentID > 0) { nodo = Repository.GetElementByID(nodo.ParentID);
                        if (nodo.Type == "Package") break; 
                        if (nodo.Stereotype == "Esquema" && !eEsq) eEsq = nodo;
                        if (nodo.Stereotype == "Base de Datos" && !eBD) eBD = nodo;
                    } else break;
                }
                vBdF = eBD ? eBD.Name : getTagValue(elFue, "Base de datos");
                vEsqF = eEsq ? eEsq.Name : getTagValue(elFue, "Esquema");
                nAFue = aFue ? aFue.Name : "N/A";
            }
            
            var nomTbl = (stF == "Transformación sin fuente") ? "" : elFue.Name;
            var regNeg = "", flt = "", obsC = "";
            var modC = false;

            if (conn.Stereotype == "Transformación") {
                regNeg = limpiarTextoEA(conn.Notes);
                flt = getConnTagNotes(conn, "Filtros");
                obsC = getConnTagNotes(conn, "Observaciones");
                modC = getConnTagValue(conn, "Es nuevo o modificado").toLowerCase().replace(/^\s+|\s+$/g, '') !== "false";
            }
            
            var stRow = modC ? "sBorderWrapRed" : "sBorderWrap";

            xml.push('<Row>');
            xml.push('  <Cell ss:Index="1" ss:StyleID="' + stRow + '"><Data ss:Type="String">' + escapeXML(nADes) + '</Data></Cell>');
            xml.push('  <Cell ss:Index="2" ss:StyleID="' + stRow + '"><Data ss:Type="String">' + escapeXML(tADes) + '</Data></Cell>');
            xml.push('  <Cell ss:Index="3" ss:StyleID="' + stRow + '"><Data ss:Type="String">' + escapeXML(cambiante) + '</Data></Cell>');
            xml.push('  <Cell ss:Index="4" ss:StyleID="' + stRow + '"><Data ss:Type="String">' + escapeXML(noADes) + '</Data></Cell>');
            
            xml.push('  <Cell ss:Index="6" ss:StyleID="' + stRow + '"><Data ss:Type="String">' + escapeXML(nomTbl) + '</Data></Cell>');
            xml.push('  <Cell ss:Index="7" ss:StyleID="' + stRow + '"><Data ss:Type="String">' + escapeXML(vBdF) + '</Data></Cell>');
            xml.push('  <Cell ss:Index="8" ss:StyleID="' + stRow + '"><Data ss:Type="String">' + escapeXML(vEsqF) + '</Data></Cell>');
            xml.push('  <Cell ss:Index="9" ss:StyleID="' + stRow + '"><Data ss:Type="String">' + escapeXML(nomTbl) + '</Data></Cell>');
            xml.push('  <Cell ss:Index="10" ss:StyleID="' + stRow + '"><Data ss:Type="String">' + escapeXML(nAFue) + '</Data></Cell>');
            xml.push('  <Cell ss:Index="11" ss:StyleID="' + stRow + '"><Data ss:Type="String"></Data></Cell>');
            
            xml.push('  <Cell ss:Index="13" ss:StyleID="' + stRow + '"><Data ss:Type="String">' + escapeXML(regNeg) + '</Data></Cell>');
            xml.push('  <Cell ss:Index="14" ss:StyleID="' + stRow + '"><Data ss:Type="String">' + escapeXML(flt) + '</Data></Cell>');
            xml.push('  <Cell ss:Index="15" ss:StyleID="' + stRow + '"><Data ss:Type="String">' + escapeXML(obsC) + '</Data></Cell>');
            xml.push('</Row>');
        }

        xml.push('</Table>');
        
        var modDest = getTagValue(elDestino, "Es nuevo o modificado").toLowerCase().replace(/^\s+|\s+$/g, '') !== "false";
        var tabColor = modDest ? '<TabColorIndex>10</TabColorIndex>' : ''; // 10 es Rojo en Excel
        xml.push('<WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel">');
        xml.push('  <DisplayGridlines>False</DisplayGridlines>' + tabColor);
        xml.push('  <FreezePanes/><SplitHorizontal>5</SplitHorizontal><TopRowBottomPane>5</TopRowBottomPane><ActivePane>2</ActivePane>');
        xml.push('</WorksheetOptions>');
        xml.push('</Worksheet>');
        
        xmlAll.push(xml.join("\n"));
    }
    
    return xmlAll.join("\n");
}


// ---------------------------------------------------------
// FUNCIONES AUXILIARES
// ---------------------------------------------------------
function escapeXML(str) {
    if (str == null) return "";
    var res = str.toString();
    res = res.replace(/&/g, "&amp;");
    res = res.replace(/</g, "&lt;");
    res = res.replace(/>/g, "&gt;");
    res = res.replace(/"/g, "&quot;");
    res = res.replace(/'/g, "&apos;");
    return res;
}

function limpiarTextoEA(texto) {
    if (!texto) return "";
    var textoLimpio = texto.replace(/<[^>]*>?/gm, '');
    textoLimpio = textoLimpio.replace(/&#(\d+);/g, function(match, dec) { return String.fromCharCode(dec); });
    textoLimpio = textoLimpio.replace(/&aacute;/g, 'á').replace(/&eacute;/g, 'é').replace(/&iacute;/g, 'í').replace(/&oacute;/g, 'ó').replace(/&uacute;/g, 'ú')
                             .replace(/&Aacute;/g, 'Á').replace(/&Eacute;/g, 'É').replace(/&Iacute;/g, 'Í').replace(/&Oacute;/g, 'Ó').replace(/&Uacute;/g, 'Ú')
                             .replace(/&ntilde;/g, 'ñ').replace(/&Ntilde;/g, 'Ñ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
                             .replace(/&gt;/g, '>').replace(/&quot;/g, '"');
    return textoLimpio;
}

function ejecutarValidaciones(currentDiagram) {
    Session.Output(" -> Ejecutando validaciones de negocio y jerarquía...");
    if (currentDiagram == null) { Session.Output("ERROR: Clic derecho sobre diagrama activo."); return false; }
    var mapPackage = Repository.GetPackageByID(currentDiagram.PackageID);
    if (mapPackage == null || mapPackage.ParentID == 0) { Session.Output("ERROR: Paquete no válido."); return false; }
    var servicePackage = Repository.GetPackageByID(mapPackage.ParentID);
    if (servicePackage == null) { Session.Output("ERROR: No se encontró paquete abuelo."); return false; }

    var isServiceCode = (servicePackage.Stereotype == "Código de Servicio" || servicePackage.StereotypeEx.indexOf("Código de Servicio") > -1);
    if (!isServiceCode) { Session.Output("ERROR: El abuelo NO es 'Código de Servicio'."); return false; }
    if (mapPackage.Name.indexOf("Fuente-Destino") == -1) { Session.Output("ERROR: El paquete padre no contiene 'Fuente-Destino'."); return false; }

    var diagramasMismoNivel = mapPackage.Diagrams;
    for (var i = 0; i < diagramasMismoNivel.Count; i++) {
        var diag = diagramasMismoNivel.GetAt(i), tieneElem = false, tieneConn = false;
        for (var j = 0; j < diag.DiagramObjects.Count; j++) {
            var st = Repository.GetElementByID(diag.DiagramObjects.GetAt(j).ElementID).Stereotype;
            if (st == "Tabla" || st == "Vista" || st == "Archivo" || st == "Transformación sin fuente") { tieneElem = true; break; }
        }
        if (!tieneElem) { Session.Output("ERROR: Diagrama '" + diag.Name + "' sin elementos válidos."); return false; }
        for (var k = 0; k < diag.DiagramLinks.Count; k++) {
            var ct = Repository.GetConnectorByID(diag.DiagramLinks.GetAt(k).ConnectorID);
            if (ct.Type == "Dependency" || ct.Stereotype == "Transformación") { tieneConn = true; break; }
        }
        if (!tieneConn) { Session.Output("ERROR: Diagrama '" + diag.Name + "' sin conectores válidos."); return false; }
    }

    var paquetesHijos = mapPackage.Packages;
    if (paquetesHijos.Count != 1) { Session.Output("ERROR: Paquete debe tener exactamente 1 hijo."); return false; }
    var versionPackage = paquetesHijos.GetAt(0);
    if (versionPackage.Diagrams.Count != 1) { Session.Output("ERROR: Paquete hijo debe tener 1 diagrama."); return false; }
    
    var versionDiagram = versionPackage.Diagrams.GetAt(0), objetosVersion = versionDiagram.DiagramObjects;
    if (objetosVersion.Count == 0) { Session.Output("ERROR: Diagrama de versiones vacío."); return false; }
    for (var m = 0; m < objetosVersion.Count; m++) {
        var elVer = Repository.GetElementByID(objetosVersion.GetAt(m).ElementID);
        if (elVer.Stereotype != "Versión Mapa Fuente-Destino") { Session.Output("ERROR: Elemento no permitido en Versiones."); return false; }
    }
    Session.Output(" -> Validaciones superadas exitosamente.");
    return true;
}

function validarArchivoDestino(fullPath) {
    var fso = new ActiveXObject("Scripting.FileSystemObject");
    if (!fso.FileExists(fullPath)) return true; 
    try {
        var fileStream = fso.OpenTextFile(fullPath, 8, false);
        fileStream.Close();
    } catch (e) {
        Session.Prompt("El archivo ya existe y está ABIERTO en Excel.\nPor favor, ciérrelo.", promptOK);
        return false;
    }
    var wshShell = new ActiveXObject("WScript.Shell");
    if (wshShell.Popup("El archivo ya existe:\n" + fullPath + "\n\n¿Deseas sobreescribirlo?", 0, "Advertencia", 4 + 48) == 6) return true;
    return false;
}

// Iniciar ejecución
main();