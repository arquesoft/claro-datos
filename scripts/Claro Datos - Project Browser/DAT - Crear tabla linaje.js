/**
 * Script Name: Generador de Matriz Origen-Destino en Linked Document
 * Author: Mauricio Moya
 * Company: Arquesoft
 * Email: mmoya@arquesoft.com
 * Description: Analiza las relaciones (connectors) VISIBLES entre los elementos 
 * con estereotipo "Tabla" del diagrama activo y genera una matriz agrupada 
 * en el Linked Document del Paquete seleccionado, previa confirmación del usuario.
 */

!INC Local Scripts.EAConstants-JScript

function main()
{
    Repository.EnsureOutputVisible("Script");
    Session.Output("======================================================");
    Session.Output("Iniciando Generador de Matriz Origen-Destino v6...");
    Session.Output("Autor: Mauricio Moya (mmoya@arquesoft.com)");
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

    // 2.5 CONFIRMACIÓN DEL USUARIO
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
    
    for (var i = 0; i < diagramLinks.Count; i++) {
        var dLink as EA.DiagramLink;
        dLink = diagramLinks.GetAt(i);
        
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

    // 5. Generar tabla vía MS Word
    Session.Output("Paso 5: Iniciando Microsoft Word en segundo plano...");
    var wordApp;
    try {
        wordApp = new ActiveXObject("Word.Application");
    } catch (e) {
        Session.Output("--> ERROR: Fallo al instanciar Word.Application.");
        Session.Prompt("Error al iniciar Word. Asegúrate de tener MS Word instalado.", promptOK);
        return;
    }

    Session.Output("Paso 6: Construyendo y formateando la tabla (Ajuste a 600 puntos)...");
    wordApp.Visible = false; 
    var doc = wordApp.Documents.Add();
    var table = doc.Tables.Add(doc.Range(), totalDataRows + 1, 5);
    table.Borders.Enable = 1;
    
    // Fuente Arial 10 para toda la tabla
    table.Range.Font.Name = "Arial";
    table.Range.Font.Size = 10;
    
    // --- ANCHO ABSOLUTO AJUSTADO ---
    // Bajamos de 630 a 600 (aprox. 1 cm menos)
    table.PreferredWidthType = 3; // 3 = wdPreferredWidthPoints
    table.PreferredWidth = 530;   
    
    // Encabezados
    table.Cell(1, 1).Range.Text = "Tabla destino";
    table.Cell(1, 2).Range.Text = "Tablas origen";
    table.Cell(1, 3).Range.Text = "Tipo de relación";
    table.Cell(1, 4).Range.Text = "Campos llave";
    table.Cell(1, 5).Range.Text = "Filtros (si Aplica)";
    
    table.Rows(1).Range.Font.Bold = true;
    table.Rows(1).Shading.BackgroundPatternColor = 14737632; 
    table.Rows(1).Range.ParagraphFormat.Alignment = 1; 

    var currentRow = 2; 

    for (var dest in mapping) {
        var origins = mapping[dest];
        var startRow = currentRow;
        
        for (var k = 0; k < origins.length; k++) {
            table.Cell(currentRow, 2).Range.Text = origins[k];
            currentRow++;
        }
        
        table.Cell(startRow, 1).Range.Text = dest;
        if (origins.length > 1) {
            table.Cell(startRow, 1).Merge(table.Cell(currentRow - 1, 1));
        }
    }
    table.Columns(1).Cells.VerticalAlignment = 1; 
    Session.Output("--> OK: Tabla construida y formateada en memoria.");

    // 6. Guardar temporalmente
    Session.Output("Paso 7: Exportando a formato RTF...");
    var fso = new ActiveXObject("Scripting.FileSystemObject");
    var tempFolder = fso.GetSpecialFolder(2); 
    var tempFile = tempFolder + "\\ea_temp_linked_doc_" + new Date().getTime() + ".rtf";
    
    doc.SaveAs2(tempFile, 6); // wdFormatRTF
    doc.Close(false); 
    wordApp.Quit();
    Session.Output("--> OK: Archivo RTF temporal generado.");

    // 7. Cargar en Enterprise Architect
    Session.Output("Paso 8: Inyectando Linked Document en el paquete...");
    var success = targetElement.LoadLinkedDocument(tempFile);
    
    if (success) {
        targetElement.Update();
        Session.Output("--> OK: Linked Document cargado y guardado correctamente.");
    } else {
        Session.Output("--> ERROR: La API de EA devolvió 'false'.");
    }

    // 8. Limpieza
    Session.Output("Paso 9: Limpiando archivos temporales...");
    if (fso.FileExists(tempFile)) {
        fso.DeleteFile(tempFile);
    }

    Session.Output("======================================================");
    if (success) {
        Session.Output("Proceso finalizado CON ÉXITO.");
        Session.Prompt("Linked Document generado exitosamente.", promptOK);
    } else {
        Session.Output("Proceso finalizado CON ERRORES.");
        Session.Prompt("Hubo un problema al inyectar el Linked Document.", promptOK);
    }
}

main();