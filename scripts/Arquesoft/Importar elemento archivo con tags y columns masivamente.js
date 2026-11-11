!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib

/*
 * ==============================================================================
 * Script Name: ImportarArchivosYColumnas_UpdateTags
 * Author: Experto en EA
 * Purpose: Cargar elementos "Archivo" y sus Columnas. Actualiza Tagged Values 
 * existentes e ignora celdas vacías del Excel.
 *
 * Procesos Fundamentales del Script:
 * 1. Inicialización: Valida el paquete destino mediante Project Browser.
 * 2. Lectura Excel COM: Abre el libro en background para lectura.
 * 3. Fase 1 (Elementos y Tags): Lee cada fila. La columna "Nombre de archivo" 
 * es obligatoria. Servidor, Unidad y Ruta son opcionales y formarán la llave
 * compuesta. Solo actualiza/crea los Tagged Values si la celda de Excel 
 * tiene información.
 * 4. Fase 2 (Columnas): Usa la llave compuesta (incluso si tiene campos vacíos)
 * para encontrar al padre y le añade los atributos.
 * 5. Limpieza: Cierra Excel liberando la memoria.
 *
 * Prerrequisitos antes de ejecutar:
 * - Seleccionar un Paquete (Package) válido en el Project Browser.
 * - Excel cerrado y ruta del archivo actualizada en el código.
 * ==============================================================================
 */

function main() {

    startScript('Importar Archivos y Columnas (Update Tags)');
  
    var filePath = "D:\\Proyectos\\Trabajo-Arquesoft\\Claro\\BDs-datos\\Teradata\\Formato_Carga_Bases_EA_Metadata_Archivos - Copy.xlsx";
    var nombreHojaElementos = "Metadata"; // Nombre exacto de la pestaña sin brackets
    var nombreHojaColumnas = "Columns";   // Nombre exacto de la pestaña sin brackets

    var selectedPackage = Repository.GetTreeSelectedPackage();
    if (selectedPackage == null) {
        Session.Prompt("Selecciona un paquete en el Project Browser.", promptOK);
        endScript();
        return;
    }

    Session.Output("Iniciando carga en: " + selectedPackage.Name);

    var cacheElementos = new ActiveXObject("Scripting.Dictionary");
    var excelApp = null;
    var wb = null;

    try {
        excelApp = new ActiveXObject("Excel.Application");
        excelApp.Visible = false;
        excelApp.DisplayAlerts = false;

        wb = excelApp.Workbooks.Open(filePath, 0, true);
        
        // ==========================================
        // FASE 1: ELEMENTOS Y ACTUALIZACIÓN DE TAGS
        // ==========================================
        Session.Output("--> Fase 1: Creando elementos y actualizando Tags...");
        var wsElementos = wb.Sheets(nombreHojaElementos);
        var row = 2; // Asumiendo encabezados en fila 1
        
        while (true) {
            // Lectura de campos de la llave (Nombre de archivo es obligatorio)
            var nombreArchivo = getCellValue(wsElementos, row, 4);
            if (nombreArchivo === "") {
                // Si la columna obligatoria está vacía, asumimos fin de los datos
                break; 
            }

            var servidor = getCellValue(wsElementos, row, 1);
            var unidad = getCellValue(wsElementos, row, 2);
            var ruta = getCellValue(wsElementos, row, 3);
            
            var llaveCompuesta = servidor + "|" + unidad + "|" + ruta + "|" + nombreArchivo;
			Session.Output("llaveCompuesta: " + llaveCompuesta);
            var nuevoElemento = selectedPackage.Elements.AddNew(nombreArchivo, "Class");
            nuevoElemento.Stereotype = "Archivo";
            nuevoElemento.Update();           

			// Agregar Tagged Values (Columnas de la 5 a la 15)
            addTaggedValue(nuevoElemento, "Servidor destino", servidor);
            addTaggedValue(nuevoElemento, "Unidad servidor", unidad);
            addTaggedValue(nuevoElemento, "Ruta servidor", ruta);
            addTaggedValue(nuevoElemento, "Extensión archivo", getCellValue(wsElementos, row, 5));
            addTaggedValue(nuevoElemento, "Delimitador fila", getCellValue(wsElementos, row, 6));
            addTaggedValue(nuevoElemento, "Delimitador columna", getCellValue(wsElementos, row, 7));
            addTaggedValue(nuevoElemento, "Codificación archivo", getCellValue(wsElementos, row, 8));
            addTaggedValue(nuevoElemento, "Encabezado", getCellValue(wsElementos, row, 9));
            addTaggedValue(nuevoElemento, "Peso típico archivo (MB)", getCellValue(wsElementos, row, 10));
            addTaggedValue(nuevoElemento, "Periodicidad", getCellValue(wsElementos, row, 11));
            addTaggedValue(nuevoElemento, "Número de registros archivo", getCellValue(wsElementos, row, 12));
            addTaggedValue(nuevoElemento, "Ruta portal web", getCellValue(wsElementos, row, 13));
            addTaggedValue(nuevoElemento, "Protocolo de carga archivo", getCellValue(wsElementos, row, 14));
            addTaggedValue(nuevoElemento, "Codigo de servicio asociado", getCellValue(wsElementos, row, 15));
			
            cacheElementos.Add(llaveCompuesta, nuevoElemento.ElementID);
            row++;
			Session.Output((row-2) + ".Elemento con estereotipo Archivo creado");
        }

        // ==========================================
        // FASE 2: CARGA DE COLUMNAS (ATRIBUTOS)
        // ==========================================
        Session.Output("--> Fase 2: Procesando Columnas...");
        var wsColumnas = wb.Sheets(nombreHojaColumnas);
        row = 2; 
        
        while (true) {
            var colNombreArchivo = getCellValue(wsColumnas, row, 4);
            var nombreColumna = getCellValue(wsColumnas, row, 5);
            
            // Fin de la lectura en esta pestaña
            if (colNombreArchivo === "" && nombreColumna === "") break; 

            var colServidor = getCellValue(wsColumnas, row, 1);
            var colUnidad = getCellValue(wsColumnas, row, 2);
            var colRuta = getCellValue(wsColumnas, row, 3);
            
            var llaveBusqueda = colServidor + "|" + colUnidad + "|" + colRuta + "|" + colNombreArchivo;
			Session.Output("llaveBusqueda: " + llaveBusqueda);
			
            if (cacheElementos.Exists(llaveBusqueda)) {
                var parentID = cacheElementos.Item(llaveBusqueda);
                var parentElement = Repository.GetElementByID(parentID);

                if (nombreColumna === "") nombreColumna = "ColumnaSinNombre";
                var descripcion = getCellValue(wsColumnas, row, 6);
                var tipoDato = getCellValue(wsColumnas, row, 7);
                if (tipoDato === "") tipoDato = "String";

                var nuevoAtributo = parentElement.Attributes.AddNew(nombreColumna, tipoDato);
                nuevoAtributo.Notes = descripcion;
                nuevoAtributo.Update();
            } else {
                Session.Output("Advertencia: No se encontró padre (Fila " + row + ") para la columna: " + nombreColumna);
            }
            row++;
        }
        
        selectedPackage.Elements.Refresh();
        Session.Output("Carga completada con éxito.");

    } catch (e) {
        Session.Output("ERROR: " + e.message);
    } finally {
        if (wb != null) wb.Close(false); 
        if (excelApp != null) excelApp.Quit();
        wb = null;
        excelApp = null;
    }

    endScript();
}

// ==========================================
// FUNCIONES AUXILIARES
// ==========================================

function getCellValue(worksheet, rowIndex, colIndex) {
    try {
        var val = worksheet.Cells(rowIndex, colIndex).Value;
        if (val == null) return "";
        
        var str = val.toString();
        
        // 1. Reemplazar Non-breaking spaces (\xA0), saltos de línea (\r, \n) y tabuladores por un espacio normal
        str = str.replace(/[\xA0\r\n\t]/g, ' ');
        
        // 2. Reducir múltiples espacios consecutivos (creados por el paso anterior) a un solo espacio
        str = str.replace(/\s+/g, ' ');
        
        // 3. Eliminar espacios en blanco al inicio y al final (TRIM)
        return str.replace(/^\s+|\s+$/g, '');
        
    } catch(e) {
        return "";
    }
}

// Función optimizada: Actualiza si existe, crea si no existe. 
// Ignora por completo si la celda de Excel viene vacía.
function addTaggedValue(elemento, nombreTag, valorTag) {
    
	if (valorTag === "") return;     
    var tag = null;    
    
    for (var i = 0; i < elemento.TaggedValues.Count; i++) {
        var currentTag = elemento.TaggedValues.GetAt(i);
        if (currentTag.Name === nombreTag) {
            tag = currentTag;
            break;
        }
    }
    
    if (tag == null) {
        tag = elemento.TaggedValues.AddNew(nombreTag, "TaggedValue");
    }    
    
    tag.Value = valorTag; 
    tag.Update();
}

main();