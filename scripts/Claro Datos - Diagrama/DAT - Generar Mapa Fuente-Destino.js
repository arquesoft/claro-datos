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

    // Encabezado corporativo elegante Arquesoft
    Session.Output("========================================================");
    Session.Output("                   A R Q U E S O F T                    ");
    Session.Output("      Generador Automático de Mapas Fuente-Destino      ");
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
    
    var safeName = servicePackage.Name.replace(/[<>:"/\\|?*]/g, "_");
    var fullPath = desktopPath + "\\" + safeName + "-Mapa Fuente Destino.xlsx";
    
    // 3. NUEVA VALIDACIÓN: Verificamos el estado del archivo en disco
    if (!validarArchivoDestino(fullPath)) {
        Session.Output("Operación cancelada por el usuario o archivo bloqueado.");
        Session.Output("========================================================");
        return;
    }

    Session.Output("Ruta de destino confirmada: " + fullPath);

    // 4. Inicialización de Excel
    try {
        var excelApp = new ActiveXObject("Excel.Application");
        excelApp.Visible = true;
        excelApp.UserControl = true;
        excelApp.DisplayAlerts = false; 

        var workbook = excelApp.Workbooks.Add();

        Session.Output("Construyendo estructura del libro...");

        // --- HOJA: VERSIONES ---
        var sheetVersiones = agregarHoja(workbook, "VERSIONES");
        var lastVersion = datosSheetVersiones(sheetVersiones, mapPackage);
		///fullPath = fullPath + " v" + lastVersion;
        formatoSheetVersiones(sheetVersiones);

        // --- HOJA: CONTENIDO ---
        var sheetContenido = agregarHoja(workbook, "CONTENIDO");
        datosSheetContenido(sheetContenido, mapPackage);
        formatoSheetContenido(sheetContenido);

        // --- HOJA: RESUMEN FUENTES ---
        var sheetResumen = agregarHoja(workbook, "RESUMEN_FUENTES");
        datosSheetResumenFuentes(sheetResumen, mapPackage);
        formatoSheetResumenFuentes(sheetResumen);

        // Limpieza de las hojas por defecto que crea Excel al inicio
        try { workbook.Worksheets("Hoja1").Delete(); } catch(e) {}
        try { workbook.Worksheets("Sheet1").Delete(); } catch(e) {}

		
        // --- HOJAS DINÁMICAS ---
        procesarHojasDinamicas(workbook, currentDiagram, mapPackage);
		formatoHojasDinamicas(workbook);

        
        workbook.Worksheets("VERSIONES").Activate();

        // Guardado
        workbook.SaveAs(fullPath);
        
        // Mensaje de éxito corporativo
        Session.Output("--------------------------------------------------------");
        Session.Output("Procesamiento completado satisfactoriamente.");
        Session.Output("El artefacto ha sido generado y consolidado en su equipo.");

        excelApp.DisplayAlerts = true;

    } catch (e) {
        Session.Output("ERROR CRÍTICO en la manipulación de Excel: " + e.message);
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
    
    // Formato de min:seg asegurando dos dígitos en los segundos
    var timeStr = mins + ":" + ("0" + secs).slice(-2);

    Session.Output("--------------------------------------------------------");
    Session.Output("Fin de ejecución   : " + endStr);
    Session.Output("Tiempo de ejecución: " + timeStr + " (mm:ss)");
    Session.Output("========================================================");
}
// ---------------------------------------------------------
// Método Auxiliar para crear pestañas ordenadas
// ---------------------------------------------------------
function agregarHoja(workbook, nombreHoja) {
    Session.Output(" -> Creando pestaña: " + nombreHoja);
    var sheet = workbook.Worksheets.Add(null, workbook.Worksheets(workbook.Worksheets.Count));
    sheet.Name = nombreHoja;
    return sheet;
}

// ---------------------------------------------------------
// 1. Método Centralizado de Validaciones
// ---------------------------------------------------------
function ejecutarValidaciones(currentDiagram) {
    Session.Output(" -> Ejecutando validaciones de negocio y jerarquía...");

    // --- Validaciones Base ---
    if (currentDiagram == null) {
        Session.Output("ERROR: Este script debe ejecutarse haciendo clic derecho sobre un diagrama activo.");
        return false;
    }

    var mapPackage = Repository.GetPackageByID(currentDiagram.PackageID);
    if (mapPackage == null || mapPackage.ParentID == 0) {
        Session.Output("ERROR: El diagrama no está en un paquete válido.");
        return false;
    }

    var servicePackage = Repository.GetPackageByID(mapPackage.ParentID);
    if (servicePackage == null) {
        Session.Output("ERROR: No se encontró el paquete abuelo (servicePackage).");
        return false;
    }

    // --- Regla 1: Estereotipo del paquete abuelo ---
    // Usamos indexOf en StereotypeEx por si el paquete tiene múltiples estereotipos asignados
    var isServiceCode = (servicePackage.Stereotype == "Código de Servicio" || servicePackage.StereotypeEx.indexOf("Código de Servicio") > -1);
    if (!isServiceCode) {
        Session.Output("ERROR: El paquete padre del paquete padre ('" + servicePackage.Name + "') NO tiene el estereotipo 'Código de Servicio'.");
        return false;
    }

    // --- Regla 2: Nombre del paquete padre ---
    if (mapPackage.Name.indexOf("Fuente-Destino") == -1) {
        Session.Output("ERROR: El paquete padre del diagrama ('" + mapPackage.Name + "') NO contiene el texto 'Fuente-Destino' en su nombre.");
        return false;
    }

    // --- Regla 3: Validar TODOS los diagramas al mismo nivel (dentro de mapPackage) ---
    var diagramasMismoNivel = mapPackage.Diagrams;
    for (var i = 0; i < diagramasMismoNivel.Count; i++) {
        var diag = diagramasMismoNivel.GetAt(i);
        var tieneElementoValido = false;
        var tieneConectorValido = false;

        // 3.1 Revisar los elementos pintados en el diagrama
        for (var j = 0; j < diag.DiagramObjects.Count; j++) {
            var diagramObject = diag.DiagramObjects.GetAt(j);
            var elemento = Repository.GetElementByID(diagramObject.ElementID);
            var stereo = elemento.Stereotype;
            
            if (stereo == "Tabla" || stereo == "Vista" || stereo == "Archivo" || stereo == "Transformación sin fuente") {
                tieneElementoValido = true;
                break; // Con uno que cumpla, es suficiente
            }
        }

        if (!tieneElementoValido) {
            Session.Output("ERROR: El diagrama '" + diag.Name + "' no contiene al menos un elemento de estereotipo Tabla, Vista, Archivo o Transformación sin fuente.");
            return false;
        }

        // 3.2 Revisar los conectores pintados en el diagrama
        for (var k = 0; k < diag.DiagramLinks.Count; k++) {
            var diagramLink = diag.DiagramLinks.GetAt(k);
            var conector = Repository.GetConnectorByID(diagramLink.ConnectorID);
            
            if (conector.Type == "Dependency" || conector.Stereotype == "Transformación") {
                tieneConectorValido = true;
                break; // Con uno que cumpla, es suficiente
            }
        }

        if (!tieneConectorValido) {
            Session.Output("ERROR: El diagrama '" + diag.Name + "' no contiene al menos un conector de tipo 'Dependency' o estereotipo 'Transformación'.");
            return false;
        }
    }

    // --- Regla 4: Validar el paquete hijo y su diagrama de versiones ---
    var paquetesHijos = mapPackage.Packages;
    if (paquetesHijos.Count != 1) {
        Session.Output("ERROR: El paquete '" + mapPackage.Name + "' debe tener exactamente un (1) paquete hijo. Actualmente tiene " + paquetesHijos.Count + ".");
        return false;
    }

    var versionPackage = paquetesHijos.GetAt(0);
    var versionDiagrams = versionPackage.Diagrams;
    if (versionDiagrams.Count != 1) {
        Session.Output("ERROR: El paquete hijo '" + versionPackage.Name + "' debe tener exactamente un (1) diagrama. Actualmente tiene " + versionDiagrams.Count + ".");
        return false;
    }

    var versionDiagram = versionDiagrams.GetAt(0);
    var objetosVersion = versionDiagram.DiagramObjects;
    
    // Verificamos que al menos haya algo pintado
    if (objetosVersion.Count == 0) {
        Session.Output("ERROR: El diagrama de versiones ('" + versionDiagram.Name + "') está vacío.");
        return false;
    }

    // Verificamos que TODOS los elementos pintados sean del estereotipo correcto
    for (var m = 0; m < objetosVersion.Count; m++) {
        var objVer = objetosVersion.GetAt(m);
        var elVer = Repository.GetElementByID(objVer.ElementID);
        
        if (elVer.Stereotype != "Versión Mapa Fuente-Destino") {
            Session.Output("ERROR: El diagrama de versiones contiene un elemento no permitido ('" + elVer.Name + "' de estereotipo '" + elVer.Stereotype + "'). Solo se admiten elementos 'Versión Mapa Fuente-Destino'.");
            return false;
        }
    }

    // Si sobrevivió a todas las pruebas...
    Session.Output(" -> Validaciones superadas exitosamente.");
    return true;
}

// ---------------------------------------------------------
// Método para validar si el archivo existe y está bloqueado
// ---------------------------------------------------------
function validarArchivoDestino(fullPath) {
    var fso = new ActiveXObject("Scripting.FileSystemObject");
    
    // Si el archivo NO existe, todo está perfecto, podemos continuar
    if (!fso.FileExists(fullPath)) {
        return true; 
    }

    // Si existe, primero verificamos si está abierto/bloqueado
    try {
        // Intentamos abrir el archivo en modo "Appending" (8)
        var fileStream = fso.OpenTextFile(fullPath, 8, false);
        fileStream.Close(); // Si logramos abrirlo, lo cerramos de inmediato
    } catch (e) {
        // Si entra al catch, es porque Windows nos negó el acceso (está abierto)
        Session.Prompt("El archivo ya existe y está ABIERTO en Excel.\nPor favor, ciérrelo antes de generar un nuevo reporte.", promptOK);
        Session.Output("ERROR: Archivo bloqueado por otro proceso.");
        return false;
    }

    // Si llegamos aquí: El archivo existe pero NO está abierto.
    // Le preguntamos al usuario si desea sobreescribirlo.
    var wshShell = new ActiveXObject("WScript.Shell");
    
    // El parámetro (4 + 48) muestra botones de [Sí] / [No] y un ícono de advertencia.
    var respuesta = wshShell.Popup("El archivo ya existe en tu escritorio:\n" + fullPath + "\n\n¿Deseas sobreescribirlo?", 0, "Advertencia de Sobreescritura", 4 + 48);
    
    // El valor 6 corresponde al botón "Sí"
    if (respuesta == 6) {
        Session.Output(" -> El usuario aceptó sobreescribir el archivo existente.");
        return true;
    } else {
        Session.Output(" -> El usuario decidió no sobreescribir el archivo.");
        return false;
    }
}

// =========================================================
// MÉTODOS DE DATOS (Lógica de negocio y consultas)
// =========================================================

// =========================================================
// MÉTODOS DE DATOS: VERSIONES
// =========================================================
function datosSheetVersiones(sheet, mapPackage) {
	Session.Output(" -> Extrayendo datos para la hoja VERSIONES...");
	
	var servicePackage = Repository.GetPackageByID(mapPackage.ParentID);
    if (servicePackage != null) {
        sheet.Cells(8, 2).Value = servicePackage.Name;
    }

    var versionPackage = mapPackage.Packages.GetAt(0);
    var versionDiagram = versionPackage.Diagrams.GetAt(0);
    var objetosVersion = versionDiagram.DiagramObjects;

    var listaVersiones = [];

    // 1. Extraemos los datos
    for (var i = 0; i < objetosVersion.Count; i++) {
        var objVer = objetosVersion.GetAt(i);
        var elemento = Repository.GetElementByID(objVer.ElementID);
        
        var getTagValue = function(el, tagName) {
            for (var t = 0; t < el.TaggedValues.Count; t++) {
                var tag = el.TaggedValues.GetAt(t);
                if (tag.Name == tagName) {
                    return tag.Value;
                }
            }
            return ""; 
        };

        // Guardamos la información pasando los textos por nuestra función de limpieza
        var datosVersion = {
            versionNum: elemento.Name, // Se mantiene el valor original intacto para escribirlo después
            epica: limpiarTextoEA(getTagValue(elemento, "Épica")),
            fase: limpiarTextoEA(getTagValue(elemento, "Fase")),
            fecha: limpiarTextoEA(getTagValue(elemento, "Fecha")),
            elaboro: limpiarTextoEA(getTagValue(elemento, "Elaboró")),
            notas: limpiarTextoEA(elemento.Notes),
            esNuevoModificado: getTagValue(elemento, "Es nuevo o modificado") // Este no se limpia porque es "true/false" lógico
        };
        
        listaVersiones.push(datosVersion);
    }

    // 2. Ordenamos el arreglo numéricamente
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

    // 3. Escribimos los datos desde la fila 13
    var filaActual = 13;
    
    for (var v = 0; v < listaVersiones.length; v++) {
        var item = listaVersiones[v];
        
        // Columna B: Agregamos la comilla simple para que Excel lo tome como texto estricto
        sheet.Cells(filaActual, 2).Value = "'" + item.versionNum;
        sheet.Cells(filaActual, 3).Value = item.epica;
        sheet.Cells(filaActual, 4).Value = item.fase;
        sheet.Cells(filaActual, 5).Value = item.fecha;
        sheet.Cells(filaActual, 6).Value = item.elaboro;
        sheet.Cells(filaActual, 7).Value = item.notas;

        // Definimos el rango de la fila actual que acabamos de llenar
        var rangoFila = sheet.Range(sheet.Cells(filaActual, 2), sheet.Cells(filaActual, 7));

        // Aplicamos borde normal a todas las celdas de la fila (LineStyle = 1 es xlContinuous)
        rangoFila.Borders.LineStyle = 1;

        // Regla de color
        if (item.esNuevoModificado.toLowerCase().replace(/^\s+|\s+$/g, '') == "true") {
            rangoFila.Font.Color = 255; // Rojo
        } else {
            rangoFila.Font.Color = 0;   // Negro
        }

        filaActual++;
    }

    Session.Output(" -> " + listaVersiones.length + " versiones procesadas, limpiadas y escritas.");
	// 4. Retornamos la última versión (la mayor, gracias al sort)
    if (listaVersiones.length > 0) {
        return listaVersiones[listaVersiones.length - 1].versionNum.toString();
    }
    
    return ""; // Retorna vacío si no encontró versiones
}

// =========================================================
// MÉTODOS DE DATOS: CONTENIDO
// =========================================================
function datosSheetContenido(sheet, mapPackage) {
    Session.Output(" -> Extrayendo datos para la hoja CONTENIDO...");

    var diagramas = mapPackage.Diagrams;
    var elementosValidos = {}; // Usamos un objeto como diccionario para evitar duplicados
    var listaContenido = [];

    // Función auxiliar para leer Tag Values
    var getTagValue = function(el, tagName) {
        for (var t = 0; t < el.TaggedValues.Count; t++) {
            var tag = el.TaggedValues.GetAt(t);
            if (tag.Name == tagName) {
                return tag.Value;
            }
        }
        return ""; 
    };
		
	var getTagNotes = function(el, tagName) {
        for (var t = 0; t < el.TaggedValues.Count; t++) {
            var tag = el.TaggedValues.GetAt(t);
            if (tag.Name == tagName) {
                return tag.Notes; // Aquí pedimos explícitamente las notas del tag
            }
        }
        return ""; 
    };

    // 1. Recorremos todos los diagramas del mapPackage
    for (var d = 0; d < diagramas.Count; d++) {
        var diag = diagramas.GetAt(d);
        
        // 1.1 Identificar qué elementos son "Destino" (Supplier) de los conectores válidos en el diagrama
        var destinosValidos = {}; 
        for (var k = 0; k < diag.DiagramLinks.Count; k++) {
            var dLink = diag.DiagramLinks.GetAt(k);
            var conn = Repository.GetConnectorByID(dLink.ConnectorID);
            
            if (conn.Type == "Dependency" || conn.Stereotype == "Transformación") {
                // SupplierID es el ID del elemento hacia donde apunta la flecha (el que "recibe" o entra)
                destinosValidos[conn.SupplierID] = true;
            }
        }

        // 1.2 Evaluar los elementos pintados en el diagrama
        for (var j = 0; j < diag.DiagramObjects.Count; j++) {
            var dObj = diag.DiagramObjects.GetAt(j);
            var elID = dObj.ElementID;
            
            // Si el elemento ya fue procesado en otro diagrama, lo saltamos (evita duplicados)
            if (elementosValidos[elID]) { continue; }

            // Si el elemento recibe un conector válido en este diagrama
            if (destinosValidos[elID]) {
                var el = Repository.GetElementByID(elID);
                var stereo = el.Stereotype;
                
                if (stereo == "Tabla" || stereo == "Vista" || stereo == "Archivo") {
                    // Lo marcamos como procesado
                    elementosValidos[elID] = true;
                    
                    // --- Lógica de Base de Datos y Esquema ---
                    var baseDatos = "";
                    var esquema = "";

                    if (stereo == "Archivo") {
                        baseDatos = "-";
                        esquema = "-";
                    } else { // Tabla o Vista
                        var parentElem = null;
                        if (el.ParentID > 0) {
                            parentElem = Repository.GetElementByID(el.ParentID);
                        }

                        if (parentElem != null && parentElem.Stereotype == "Base de Datos") {
                            baseDatos = parentElem.Name;
                            esquema = parentElem.Name;
                        } 
                        else if (parentElem != null && parentElem.Stereotype == "Esquema") {
                            esquema = parentElem.Name;
                            
                            var grandParentElem = null;
                            if (parentElem.ParentID > 0) {
                                grandParentElem = Repository.GetElementByID(parentElem.ParentID);
                            }
                            
                            if (grandParentElem != null && grandParentElem.Stereotype == "Base de Datos") {
                                baseDatos = grandParentElem.Name;
                            } else {
                                baseDatos = getTagValue(el, "Base de datos");
                            }
                        } 
                        else {
                            baseDatos = getTagValue(el, "Base de datos");
                            esquema = getTagValue(el, "Esquema");
                        }
                    }

                    // --- Lógica del Criterio Histórico ---
                    var critHistRaw = getTagValue(el, "Criterio Histórico").toLowerCase().replace(/^\s+|\s+$/g, '');
                    var critHistExcel = "";
                    if (critHistRaw == "true") { critHistExcel = "SÍ"; } 
                    else if (critHistRaw == "false") { critHistExcel = "N/A"; }
                    else { critHistExcel = getTagValue(el, "Criterio Histórico"); } // Por si tiene otro texto raro

                    // Guardamos el objeto extraído
                    listaContenido.push({
                        baseDatos: baseDatos,
                        esquema: esquema,
                        nombre: el.Name,
                        notas: limpiarTextoEA(el.Notes),
                        campoDistribucion: getTagValue(el, "Campo de distribución"),
                        tipoEntidad: getTagValue(el, "Tipo entidad"),
                        periodicidad: getTagValue(el, "Periodicidad"),
                        cargaInicial: getTagValue(el, "Carga inicial (registros)"),
                        cargaIncremental: getTagValue(el, "Carga incremental (registros)"),
                        criterioHistorico: critHistExcel,
                        observaciones: getTagNotes(el, "Observaciones"), // Texto plano, sin limpiarTextoEA
                        esNuevoModificado: getTagValue(el, "Es nuevo o modificado")
                    });
                }
            }
        }
    }

    // 2. Ordenamos el arreglo: Base de Datos -> Esquema -> Nombre
    listaContenido.sort(function(a, b) {
        var bdA = a.baseDatos.toUpperCase();
        var bdB = b.baseDatos.toUpperCase();
        if (bdA < bdB) return -1;
        if (bdA > bdB) return 1;

        var esqA = a.esquema.toUpperCase();
        var esqB = b.esquema.toUpperCase();
        if (esqA < esqB) return -1;
        if (esqA > esqB) return 1;

        var nomA = a.nombre.toUpperCase();
        var nomB = b.nombre.toUpperCase();
        if (nomA < nomB) return -1;
        if (nomA > nomB) return 1;

        return 0;
    });

    // 3. Escribir los datos en Excel a partir de la fila 2
    var filaActual = 2;
    var iterador = 1;

    for (var i = 0; i < listaContenido.length; i++) {
        var item = listaContenido[i];

        sheet.Cells(filaActual, 1).Value = iterador;
        sheet.Cells(filaActual, 2).Value = item.baseDatos;
        sheet.Cells(filaActual, 3).Value = item.esquema;
        sheet.Cells(filaActual, 4).Value = item.nombre;
        sheet.Cells(filaActual, 5).Value = item.notas;
        sheet.Cells(filaActual, 6).Value = item.campoDistribucion;
        sheet.Cells(filaActual, 7).Value = item.tipoEntidad;
        sheet.Cells(filaActual, 8).Value = item.periodicidad;
        sheet.Cells(filaActual, 9).Value = item.cargaInicial;
        sheet.Cells(filaActual, 10).Value = item.cargaIncremental;
        sheet.Cells(filaActual, 11).Value = item.criterioHistorico;
        sheet.Cells(filaActual, 12).Value = item.observaciones;

        // Formato de bordes para las 12 columnas (A a L)
        var rangoFila = sheet.Range(sheet.Cells(filaActual, 1), sheet.Cells(filaActual, 12));
        rangoFila.Borders.LineStyle = 1; // xlContinuous

        // Regla de color
        if (item.esNuevoModificado.toLowerCase().replace(/^\s+|\s+$/g, '') != "false") {
            rangoFila.Font.Color = 255; // Rojo
        } else {
            rangoFila.Font.Color = 0;   // Negro
        }

        filaActual++;
        iterador++;
    }

    Session.Output(" -> " + listaContenido.length + " elementos únicos procesados y escritos en CONTENIDO.");
}

// =========================================================
// MÉTODOS DE DATOS: RESUMEN_FUENTES
// =========================================================
// =========================================================
// MÉTODOS DE DATOS: RESUMEN_FUENTES
// =========================================================
function datosSheetResumenFuentes(sheet, mapPackage) {
    Session.Output(" -> Extrayendo datos para la hoja RESUMEN_FUENTES...");

    var diagramas = mapPackage.Diagrams;
    var mapaDestinos = {};

    var getTagValue = function(el, tagName) {
        for (var t = 0; t < el.TaggedValues.Count; t++) {
            var tag = el.TaggedValues.GetAt(t);
            if (tag.Name == tagName) return tag.Value;
        }
        return ""; 
    };

    // Filtros separados para Destinos y Fuentes
    var esEstereotipoValidoDestino = function(stereo) {
        return (stereo == "Tabla" || stereo == "Vista" || stereo == "Archivo");
    };
    var esEstereotipoValidoFuente = function(stereo) {
        return (stereo == "Tabla" || stereo == "Vista" || stereo == "Archivo" || stereo == "Transformación sin fuente");
    };

    // 1. Recorrer todos los diagramas para mapear las relaciones
    for (var d = 0; d < diagramas.Count; d++) {
        var diag = diagramas.GetAt(d);
        
        for (var k = 0; k < diag.DiagramLinks.Count; k++) {
            var dLink = diag.DiagramLinks.GetAt(k);
            var conn = Repository.GetConnectorByID(dLink.ConnectorID);
            
            if (conn.Type == "Dependency" || conn.Stereotype == "Transformación") {
                var elDestino = Repository.GetElementByID(conn.SupplierID);
                var elFuente = Repository.GetElementByID(conn.ClientID);

                if (esEstereotipoValidoDestino(elDestino.Stereotype) && esEstereotipoValidoFuente(elFuente.Stereotype)) {
                    var idDestino = elDestino.ElementID;
                    var idFuente = elFuente.ElementID;

                    if (!mapaDestinos[idDestino]) {
                        mapaDestinos[idDestino] = {
                            elemento: elDestino,
                            fuentes: {} 
                        };
                    }
                    mapaDestinos[idDestino].fuentes[idFuente] = elFuente;
                }
            }
        }
    }

    // 2. Transformar el diccionario en arreglo aplicando la regla de "Transformación sin fuente"
    var listaDestinos = [];
    for (var keyDestino in mapaDestinos) {
        var objDestino = mapaDestinos[keyDestino];
        var arrayFuentes = [];
        var tieneFuentesNormales = false;

        // Fase 2.1: Verificar si existe alguna fuente que NO sea "Transformación sin fuente"
        for (var keyFuente in objDestino.fuentes) {
            if (objDestino.fuentes[keyFuente].Stereotype != "Transformación sin fuente") {
                tieneFuentesNormales = true;
                break;
            }
        }
        
        // Fase 2.2: Construir el arreglo final de fuentes para este destino
        for (var keyFuente in objDestino.fuentes) {
            var fuenteEval = objDestino.fuentes[keyFuente];
            
            // Si es Transformación sin fuente y existen otras fuentes normales, se ignora por completo
            if (fuenteEval.Stereotype == "Transformación sin fuente" && tieneFuentesNormales) {
                continue; 
            }
            arrayFuentes.push(fuenteEval);
        }
        
        if (arrayFuentes.length > 0) {
            listaDestinos.push({
                elemento: objDestino.elemento,
                fuentes: arrayFuentes
            });
        }
    }

    // Ordenar destinos alfabéticamente
    listaDestinos.sort(function(a, b) {
        return a.elemento.Name.toUpperCase().localeCompare(b.elemento.Name.toUpperCase());
    });

    // 3. Escribir en Excel
    var filaActual = 3;
    var iteradorDestino = 1;

    for (var i = 0; i < listaDestinos.length; i++) {
        var destino = listaDestinos[i];
        var numFuentes = destino.fuentes.length;
        var filaInicioMerge = filaActual;
        var filaFinMerge = filaActual + numFuentes - 1;

        // --- DATOS DEL DESTINO (Columnas A y B) ---
        sheet.Cells(filaInicioMerge, 1).Value = iteradorDestino;
        sheet.Cells(filaInicioMerge, 2).Value = destino.elemento.Name;

        if (numFuentes > 1) {
            sheet.Range(sheet.Cells(filaInicioMerge, 1), sheet.Cells(filaFinMerge, 1)).Merge();
            sheet.Range(sheet.Cells(filaInicioMerge, 2), sheet.Cells(filaFinMerge, 2)).Merge();
        }

        sheet.Range(sheet.Cells(filaInicioMerge, 1), sheet.Cells(filaFinMerge, 2)).VerticalAlignment = -4108;

        var modDestino = getTagValue(destino.elemento, "Es nuevo o modificado").toLowerCase().replace(/^\s+|\s+$/g, '');
        if (modDestino !== "" && modDestino !== "false") {
            sheet.Range(sheet.Cells(filaInicioMerge, 1), sheet.Cells(filaFinMerge, 2)).Font.Color = 255;
        }

        // --- DATOS DE LAS FUENTES (Columnas C a J) ---
        var iteradorFuente = 1;
        destino.fuentes.sort(function(a, b) { return a.Name.toUpperCase().localeCompare(b.Name.toUpperCase()); });

        for (var j = 0; j < numFuentes; j++) {
            var fuente = destino.fuentes[j];
            var fStereo = fuente.Stereotype;

            // Aplicar bordes de la fila
            var rangoFila = sheet.Range(sheet.Cells(filaActual, 1), sheet.Cells(filaActual, 10));
            rangoFila.Borders.LineStyle = 1;

            if (fStereo == "Transformación sin fuente") {
                // REGLA: Columnas C a I vacías, Columna J = "Llenado manual"
                sheet.Cells(filaActual, 3).Value = ""; 
                sheet.Cells(filaActual, 4).Value = ""; 
                sheet.Cells(filaActual, 5).Value = ""; 
                sheet.Cells(filaActual, 6).Value = ""; 
                sheet.Cells(filaActual, 7).Value = ""; 
                sheet.Cells(filaActual, 8).Value = ""; 
                sheet.Cells(filaActual, 9).Value = ""; 
                sheet.Cells(filaActual, 10).Value = "Llenado manual";
                
            } else {
                var valTipo = "";
                var valMotor = "-";
                var valBd = "";
                var valEsq = "";
                var valRuta = "";

                if (fStereo == "Archivo") {
                    valTipo = "Archivo";
                    valBd = "-";
                    valEsq = "-";
                    valRuta = getTagValue(fuente, "Ruta servidor");
                } else { // Tabla o Vista
                    valTipo = "Base de Datos";
                    
                    var nodoActual = fuente;
                    var elemEsquema = null;
                    var elemBD = null;
                    var elemMotor = null;

                    // Linaje de 3 niveles
                    for (var lvl = 0; lvl < 3; lvl++) {
                        if (nodoActual.ParentID > 0) {
                            nodoActual = Repository.GetElementByID(nodoActual.ParentID);
                            if (nodoActual.Type == "Package") break; 
                            
                            if (nodoActual.Stereotype == "Esquema" && elemEsquema == null) elemEsquema = nodoActual;
                            if (nodoActual.Stereotype == "Base de Datos" && elemBD == null) elemBD = nodoActual;
                            if (nodoActual.Stereotype == "Motor base de datos" && elemMotor == null) elemMotor = nodoActual;
                        } else {
                            break; 
                        }
                    }

                    if (elemMotor != null) valMotor = getTagValue(elemMotor, "Tipo motor base de datos");
                    else valMotor = ""; 

                    if (elemBD != null) valBd = elemBD.Name;
                    else valBd = getTagValue(fuente, "Base de datos");

                    if (elemEsquema != null) valEsq = elemEsquema.Name;
                    else if (elemBD != null) valEsq = elemBD.Name; 
                    else valEsq = getTagValue(fuente, "Esquema");
                }

                sheet.Cells(filaActual, 3).Value = iteradorDestino + "." + iteradorFuente;
                sheet.Cells(filaActual, 4).Value = valTipo;
                sheet.Cells(filaActual, 5).Value = valMotor;
                sheet.Cells(filaActual, 6).Value = valBd;
                sheet.Cells(filaActual, 7).Value = valEsq;
                sheet.Cells(filaActual, 8).Value = fuente.Name;
                sheet.Cells(filaActual, 9).Value = valRuta;
                sheet.Cells(filaActual, 10).Value = limpiarTextoEA(fuente.Notes);

                iteradorFuente++;
            }

            // Color de la Fuente
            var modFuente = getTagValue(fuente, "Es nuevo o modificado").toLowerCase().replace(/^\s+|\s+$/g, '');
            if (modFuente !== "" && modFuente !== "false") {
                sheet.Range(sheet.Cells(filaActual, 3), sheet.Cells(filaActual, 10)).Font.Color = 255;
            } else {
                sheet.Range(sheet.Cells(filaActual, 3), sheet.Cells(filaActual, 10)).Font.Color = 0;
            }

            filaActual++;
        }
        iteradorDestino++;
    }

    Session.Output(" -> Resumen completado: " + listaDestinos.length + " Destinos procesados con sus Fuentes.");
}

// =========================================================
// MÉTODOS DE DATOS: HOJAS DINÁMICAS (MAPAS DE DESTINO)
// =========================================================
function procesarHojasDinamicas(workbook, currentDiagram, mapPackage) {
    Session.Output(" -> Procesando hojas dinámicas para los Destinos...");

    var sheetContenido = workbook.Worksheets("CONTENIDO");
    var diagramas = mapPackage.Diagrams;
    var mapaDestinos = {};

    var getTagValue = function(el, tagName) {
        for (var t = 0; t < el.TaggedValues.Count; t++) {
            var tag = el.TaggedValues.GetAt(t);
            if (tag.Name == tagName) return tag.Value;
        }
        return ""; 
    };

    var getConnTagValue = function(conn, tagName) {
        for (var t = 0; t < conn.TaggedValues.Count; t++) {
            var tag = conn.TaggedValues.GetAt(t);
            if (tag.Name == tagName) return tag.Value;
        }
        return ""; 
    };

    var getConnTagNotes = function(conn, tagName) {
        for (var t = 0; t < conn.TaggedValues.Count; t++) {
            var tag = conn.TaggedValues.GetAt(t);
            if (tag.Name == tagName) return tag.Notes;
        }
        return ""; 
    };

    // CORRECCIÓN CLAVE: EA guarda los atributos origen y destino como LFSP y LFEP
    var getFeatureGuid = function(styleEx, isSource) {
        if (!styleEx) return "";
        var search = isSource ? "LFSP=" : "LFEP=";
        var idx = styleEx.indexOf(search);
        if (idx !== -1) {
            // Un GUID completo de EA (incluyendo las llaves {}) tiene 38 caracteres
            return styleEx.substring(idx + 5, idx + 43);
        }
        return "";
    };

    var esEstereotipoDestinoValido = function(stereo) {
        return (stereo == "Tabla" || stereo == "Vista" || stereo == "Archivo");
    };

    // 1. Recopilar Destinos y sus Conectores
    for (var d = 0; d < diagramas.Count; d++) {
        var diag = diagramas.GetAt(d);
        
        for (var k = 0; k < diag.DiagramLinks.Count; k++) {
            var dLink = diag.DiagramLinks.GetAt(k);
            var conn = Repository.GetConnectorByID(dLink.ConnectorID);
            
            if (conn.Type == "Dependency" || conn.Stereotype == "Transformación") {
                var elDestino = Repository.GetElementByID(conn.SupplierID);
                
                if (esEstereotipoDestinoValido(elDestino.Stereotype)) {
                    // Ahora registramos el destino independientemente de si el conector está bien dibujado
                    if (!mapaDestinos[elDestino.ElementID]) {
                        mapaDestinos[elDestino.ElementID] = {
                            elemento: elDestino,
                            conectores: []
                        };
                    }
                    
                    var yaExiste = false;
                    for (var c = 0; c < mapaDestinos[elDestino.ElementID].conectores.length; c++) {
                        if (mapaDestinos[elDestino.ElementID].conectores[c].ConnectorID == conn.ConnectorID) {
                            yaExiste = true; break;
                        }
                    }
                    if (!yaExiste) {
                        mapaDestinos[elDestino.ElementID].conectores.push(conn);
                    }
                }
            }
        }
    }

    // 2. Procesar cada Destino y crear su hoja
    for (var keyDestino in mapaDestinos) {
        var destinoObj = mapaDestinos[keyDestino];
        var elDestino = destinoObj.elemento;
        var nombreDestinoOriginal = elDestino.Name;
        
        // Máximo 31 caracteres para evitar error de Excel
        var nombreHoja = nombreDestinoOriginal.replace(/[\[\]:*?/\\]/g, "").substring(0, 31);

        var sheetDinamica = workbook.Worksheets.Add(null, workbook.Worksheets(workbook.Worksheets.Count));
        sheetDinamica.Name = nombreHoja;

        var modDestino = getTagValue(elDestino, "Es nuevo o modificado").toLowerCase().replace(/^\s+|\s+$/g, '');
        if (modDestino !== "" && modDestino !== "false") {
            sheetDinamica.Tab.Color = 255; 
        }

        // --- HIPERVÍNCULOS ---
        sheetDinamica.Hyperlinks.Add(sheetDinamica.Range("A1"), "", "'CONTENIDO'!A1", "Ir al Índice", "Índice");

        // Bucle seguro para encontrar el Destino en CONTENIDO y crear el hipervínculo de ida
        var maxFilasSeguridad = 5000;
        for (var f = 2; f < maxFilasSeguridad; f++) {
            var celdaObj = sheetContenido.Cells(f, 4).Value;
            if (celdaObj == null || celdaObj === undefined) break; // Fin de datos
            
            if (celdaObj.toString() == nombreDestinoOriginal) {
                sheetContenido.Hyperlinks.Add(
                    sheetContenido.Cells(f, 4), 
                    "", 
                    "'" + nombreHoja + "'!A1", 
                    "Ir a detalle", 
                    nombreDestinoOriginal
                );
                // No usamos break aquí por si el destino aparece en múltiples filas por algún motivo
            }
        }

        // --- ENCABEZADOS ---
        sheetDinamica.Range("B2:C2").Merge();
        sheetDinamica.Cells(2, 2).Value = nombreDestinoOriginal;
        sheetDinamica.Range("B2:C2").HorizontalAlignment = -4108; // xlCenter

        // --- PROCESAR CONECTORES Y ATRIBUTOS ---
        var filaActual = 6;

        for (var i = 0; i < destinoObj.conectores.length; i++) {
            var conn = destinoObj.conectores[i];
            
            var guidDestino = getFeatureGuid(conn.StyleEx, false);
            var attrDestino = guidDestino !== "" ? Repository.GetAttributeByGuid(guidDestino) : null;
            
            var elFuente = Repository.GetElementByID(conn.ClientID);
            
            var guidFuente = getFeatureGuid(conn.StyleEx, true);
            var attrFuente = guidFuente !== "" ? Repository.GetAttributeByGuid(guidFuente) : null;

            // Datos Destino (con mensaje de advertencia si no mapearon el atributo)
            var nombreAttrDestino = attrDestino != null ? attrDestino.Name : "N/A (Sin atributo)";
            var tipoAttrDestino = "";
			if (attrDestino != null) {
				tipoAttrDestino = attrDestino.Type;
				if (tipoAttrDestino.toLowerCase() == "varchar" && attrDestino.Length != "") {
					tipoAttrDestino += "(" + attrDestino.Length + ")";
				}
			}
            var notasAttrDestino = attrDestino != null ? limpiarTextoEA(attrDestino.Notes) : "";

            // Linaje Fuente
            var fStereo = elFuente.Stereotype;
            var valBdFuente = "";
            var valEsqFuente = "";
            var nombreAttrFuente = "";

            if (fStereo == "Archivo" || fStereo == "Transformación sin fuente") {
                valBdFuente = "";
                valEsqFuente = "";
                if (fStereo == "Archivo" && attrFuente != null) {
                    nombreAttrFuente = attrFuente.Name;
                } 
            } else {
                var nodoActual = elFuente;
                var elemEsquema = null;
                var elemBD = null;

                for (var lvl = 0; lvl < 3; lvl++) {
                    if (nodoActual.ParentID > 0) {
                        nodoActual = Repository.GetElementByID(nodoActual.ParentID);
                        if (nodoActual.Type == "Package") break; 
                        
                        if (nodoActual.Stereotype == "Esquema" && elemEsquema == null) elemEsquema = nodoActual;
                        if (nodoActual.Stereotype == "Base de Datos" && elemBD == null) elemBD = nodoActual;
                    } else {
                        break;
                    }
                }

                if (elemBD != null) valBdFuente = elemBD.Name;
                else valBdFuente = getTagValue(elFuente, "Base de datos");

                if (elemEsquema != null) valEsqFuente = elemEsquema.Name;
                else valEsqFuente = getTagValue(elFuente, "Esquema");

                if (attrFuente != null) {
                    nombreAttrFuente = attrFuente.Name;
                } else {
                    nombreAttrFuente = "N/A";
                }
            }

            // Escritura en Excel
            sheetDinamica.Cells(filaActual, 1).Value = nombreAttrDestino;     // A6
            sheetDinamica.Cells(filaActual, 2).Value = tipoAttrDestino;       // B6
            sheetDinamica.Cells(filaActual, 3).Value = notasAttrDestino;      // C6
            sheetDinamica.Cells(filaActual, 4).Value = "";                    // D6 (Vacío)
            sheetDinamica.Cells(filaActual, 5).Value = valBdFuente;                    // E6 (Vacío)
            sheetDinamica.Cells(filaActual, 6).Value = valEsqFuente;           // F6
            sheetDinamica.Cells(filaActual, 7).Value = (fStereo == "Transformación sin fuente") ? "" : elFuente.Name; // G6
            sheetDinamica.Cells(filaActual, 8).Value = nombreAttrFuente;      // H6
            sheetDinamica.Cells(filaActual, 9).Value = "";                    // I6 (Vacío)

            // Bordes hasta la L (12 columnas)
            var rangoFila = sheetDinamica.Range(sheetDinamica.Cells(filaActual, 1), sheetDinamica.Cells(filaActual, 12));
            rangoFila.Borders.LineStyle = 1;
			sheetDinamica.Cells(filaActual, 4).Borders.LineStyle = -4142; // -4142 es xlNone en Excel
			sheetDinamica.Cells(filaActual, 9).Borders.LineStyle = -4142;

            if (conn.Stereotype == "Transformación") {
                sheetDinamica.Cells(filaActual, 10).Value = limpiarTextoEA(conn.Notes);           // J6
                sheetDinamica.Cells(filaActual, 11).Value = getConnTagNotes(conn, "Filtros");       // K6
                sheetDinamica.Cells(filaActual, 12).Value = getConnTagNotes(conn, "Observaciones"); // L6

                var modConn = getConnTagValue(conn, "Es nuevo o modificado").toLowerCase().replace(/^\s+|\s+$/g, '');
                if (modConn !== "" && modConn !== "false") {
                    rangoFila.Font.Color = 255;
                } else {
                    rangoFila.Font.Color = 0;
                }
            } else {
                sheetDinamica.Cells(filaActual, 10).Value = "";
                sheetDinamica.Cells(filaActual, 11).Value = "";
                sheetDinamica.Cells(filaActual, 12).Value = "";
                rangoFila.Font.Color = 0;
            }

            filaActual++;
        }
    }

    Session.Output(" -> Procesamiento de Hojas Dinámicas finalizado exitosamente.");
}

// =========================================================
// MÉTODOS DE FORMATO (Apariencia, colores, anchos de columna)
// =========================================================

// =========================================================
// MÉTODOS DE FORMATO: VERSIONES
// =========================================================
function formatoSheetVersiones(sheet, ultimaVersion) {
    Session.Output(" -> Aplicando formato corporativo a la hoja VERSIONES...");

    // Constantes de Excel
    var xlCenter = -4108;
    var xlLeft = -4131;
    var xlContinuous = 1;

    // Función auxiliar para generar colores RGB en formato Excel
    var RGB = function(r, g, b) {
        return r + (g * 256) + (b * 65536);
    };

    // 1. Quitar líneas de cuadrícula de toda la hoja
    sheet.Activate();
    sheet.Application.ActiveWindow.DisplayGridlines = false;

    // 2. Ajustar anchos de columnas
    sheet.Columns("A").ColumnWidth = 10.71;
    sheet.Columns("B").ColumnWidth = 28.57;
    sheet.Columns("C").ColumnWidth = 13.00;
    sheet.Columns("D").ColumnWidth = 13.00;
    sheet.Columns("E").ColumnWidth = 35.57;
    sheet.Columns("F").ColumnWidth = 26.57;
    sheet.Columns("G").ColumnWidth = 64.85;

    // 3. Insertar Imagen (Logo) desde Internet
    try {
        var urlImagen = "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Logo_de_Claro.svg/330px-Logo_de_Claro.svg.png";
        // Insertamos la imagen manteniendo su tamaño original
        var pic = sheet.Pictures().Insert(urlImagen);
		pic.Width = pic.Width * 0.7;
        pic.Height = pic.Height * 0.7;
        
        // Posicionamiento de la imagen con los offsets que pediste (en puntos de Excel)
        pic.Left = sheet.Range("B1").Left + 97;
        pic.Top = sheet.Range("B1").Top + 3;
		
    } catch(e) {
        Session.Output("   [!] Nota: No se pudo cargar el logo de internet. Verifique conexión/firewall.");
    }

    // 4. Merge (Combinación) de celdas
    sheet.Range("B1:D4").Merge();
    sheet.Range("E1:F4").Merge();
    sheet.Range("G1:G2").Merge();
    sheet.Range("B10:G10").Merge();

    // 5. Textos Estáticos, Fuentes y Alineaciones del Encabezado
    
    // --- E1: MAPA FUENTE DESTINO ---
    var celdaE1 = sheet.Range("E1");
    celdaE1.Value = "MAPA FUENTE DESTINO";
    celdaE1.Font.Name = "Calibri Light";
	celdaE1.Font.Bold = true;
    celdaE1.Font.Size = 20;
    celdaE1.HorizontalAlignment = xlCenter;
    celdaE1.VerticalAlignment = xlCenter;

    // --- G1: Gerencia ---
    var celdaG1 = sheet.Range("G1");
    celdaG1.Value = "Gerencia Arquitectura e Ingeniería de Datos";
    celdaG1.Font.Name = "Calibri Light";
    celdaG1.Font.Size = 11;
    celdaG1.HorizontalAlignment = xlCenter;
    celdaG1.VerticalAlignment = xlCenter;

    // --- G3: Versión inicial ---
    var celdaG3 = sheet.Range("G3");
    celdaG3.Value = "Versión inicial:";
    celdaG3.Font.Name = "Calibri Light";
    celdaG3.Font.Size = 11;
    celdaG3.HorizontalAlignment = xlCenter;
    celdaG3.VerticalAlignment = xlCenter;

    // --- G4: Versión dinámica ---
    
    var celdaG4 = sheet.Range("G4");
    celdaG4.Value = "Versión 4.1 05/11/2025 ";
    celdaG4.Font.Name = "Calibri Light";
    celdaG4.Font.Size = 11;
    celdaG4.HorizontalAlignment = xlCenter;
    celdaG4.VerticalAlignment = xlCenter;

    // Bordes negros de B1 a G4
    sheet.Range("B1:G4").Borders.LineStyle = xlContinuous;

    // --- B7: CÓDIGO DE SERVICIO ---
    var celdaB7 = sheet.Range("B7");
    celdaB7.Value = "CÓDIGO DE SERVICIO";
    celdaB7.Font.Name = "Calibri";
    celdaB7.Font.Size = 11;
    celdaB7.Font.Bold = true;
    celdaB7.Font.Color = RGB(255, 255, 255); // Letra blanca
    celdaB7.Interior.Color = RGB(192, 0, 0); // Fondo Dark Red
    celdaB7.HorizontalAlignment = xlCenter;
    celdaB7.VerticalAlignment = xlCenter;

    // --- B8: Estilos para el dato existente ---
    var celdaB8 = sheet.Range("B8");
    celdaB8.Font.Name = "Calibri";
    celdaB8.Font.Size = 10;
    celdaB8.Font.Color = RGB(0, 0, 255); // Letra azul
    celdaB8.Interior.Color = RGB(221, 235, 247); // Fondo azul claro
    celdaB8.HorizontalAlignment = xlCenter;
    celdaB8.VerticalAlignment = xlCenter;

    // Bordes B7 a B8
    sheet.Range("B7:B8").Borders.LineStyle = xlContinuous;

    // --- B10: HISTORIAL DE VERSIONES ---
    var celdaB10 = sheet.Range("B10");
    celdaB10.Value = "HISTORIAL DE VERSIONES";
    celdaB10.Font.Name = "Arial";
    celdaB10.Font.Size = 10;
    celdaB10.Font.Bold = true;
    celdaB10.Font.Color = RGB(255, 255, 255);
    celdaB10.Interior.Color = RGB(192, 0, 0); // Dark Red
    celdaB10.HorizontalAlignment = xlCenter;
    celdaB10.VerticalAlignment = xlCenter;

    // --- B12 a G12: Títulos de la tabla ---
    var titulos = ["VERSIÓN", "N EPICA", "N FASE", "FECHA", "ELABORÓ", "COMENTARIOS DE LA VERSIÓN"];
    for (var c = 0; c < 6; c++) {
        sheet.Cells(12, 2 + c).Value = titulos[c];
    }
    
    var rangoTitulos = sheet.Range("B12:G12");
    rangoTitulos.Font.Name = "Arial";
    rangoTitulos.Font.Size = 9;
    rangoTitulos.Font.Bold = true;
    rangoTitulos.Interior.Color = RGB(191, 191, 191); // Gris claro
    rangoTitulos.HorizontalAlignment = xlCenter;
    rangoTitulos.VerticalAlignment = xlCenter;
    rangoTitulos.Borders.LineStyle = xlContinuous;

    // Activar filtros en la cabecera (Usamos Try-Catch porque JScript y COM a veces chocan con argumentos opcionales)
    try { rangoTitulos.AutoFilter(); } catch(e) { }

    // 6. Formato de la tabla de datos dinámicos (B13 en adelante)
    
    // Buscar la última fila con datos basándonos en la columna B (Versión)
    var lastRow = 12;
    while (sheet.Cells(lastRow + 1, 2).Value != null && sheet.Cells(lastRow + 1, 2).Value !== "") {
        lastRow++;
    }

    if (lastRow >= 13) {
        var rangoDatos = sheet.Range("B13:G" + lastRow);
        
        // Estilo general de los datos
        rangoDatos.Font.Name = "Arial";
        rangoDatos.Font.Size = 9;
        rangoDatos.Borders.LineStyle = xlContinuous;
        rangoDatos.VerticalAlignment = xlCenter; // Centrado vertical para todo

        // Negrita solo a la columna B
        sheet.Range("B13:B" + lastRow).Font.Bold = true;

        // Alineación Horizontal
        sheet.Range("B13:E" + lastRow).HorizontalAlignment = xlCenter;
        sheet.Range("F13:G" + lastRow).HorizontalAlignment = xlLeft;

        // Wrap Text (Ajustar texto) solo a la columna G
        sheet.Range("G13:G" + lastRow).WrapText = true;
    }

    Session.Output(" -> Formato de VERSIONES completado.");
}

// =========================================================
// MÉTODOS DE FORMATO: CONTENIDO
// =========================================================
function formatoSheetContenido(sheet) {
    Session.Output(" -> Aplicando formato corporativo a la hoja CONTENIDO...");

    // Constantes de Excel
    var xlCenter = -4108;
    var xlLeft = -4131;
    var xlContinuous = 1;

    // Función auxiliar para colores
    var RGB = function(r, g, b) {
        return r + (g * 256) + (b * 65536);
    };

    // 1. Quitar líneas de cuadrícula y fuente base para TODA la hoja
    sheet.Activate();
    sheet.Application.ActiveWindow.DisplayGridlines = false;
    sheet.Cells.Font.Name = "Arial";
    sheet.Cells.Font.Size = 8;

    // 2. Anchos de columnas
    sheet.Columns("A").ColumnWidth = 2.30;
    sheet.Columns("B").ColumnWidth = 17.30;
    sheet.Columns("C").ColumnWidth = 7.70;
    sheet.Columns("D").ColumnWidth = 38.70;
    sheet.Columns("E").ColumnWidth = 50.30;
    sheet.Columns("F").ColumnWidth = 19.60;
    sheet.Columns("G").ColumnWidth = 13.60;
    sheet.Columns("H").ColumnWidth = 9.70;
    sheet.Columns("I").ColumnWidth = 11.90;
    sheet.Columns("J").ColumnWidth = 11.10;
    sheet.Columns("K").ColumnWidth = 10.90;
    sheet.Columns("L").ColumnWidth = 13.10;

    // 3. Escribir Títulos en la fila 1
    // (Agregué VOLUMETRÍA CARGA INCREMENTAL en la posición J para cubrir las 12 columnas extraídas)
    var titulos = [
        "N°", "BASE DE DATOS", "ESQUEMA", "NOMBRE TABLA/VISTA", 
        "DESCRIPCIÓN", "CAMPO DE DISTRIBUCIÓN", "TIPO ENTIDAD", 
        "FRECUENCIA CARGA", "VOLUMETRÍA CARGA INICIAL", 
        "VOLUMETRÍA CARGA INCREMENTAL", "CRITERIO PARA PASO A HISTÓRICO", "OBSERVACIONES"
    ];

    for (var c = 0; c < 12; c++) {
        sheet.Cells(1, c + 1).Value = titulos[c];
    }

    // 4. Formato de la Fila 1 (Encabezados)
    var rangoEncabezado = sheet.Range("A1:L1");
    rangoEncabezado.Font.Bold = true;
    rangoEncabezado.Font.Color = RGB(255, 255, 255); // Letra blanca
    rangoEncabezado.Interior.Color = RGB(192, 0, 0); // Fondo Dark Red
    rangoEncabezado.HorizontalAlignment = xlCenter;
    rangoEncabezado.VerticalAlignment = xlCenter;
    rangoEncabezado.WrapText = true;
    rangoEncabezado.Borders.LineStyle = xlContinuous; // Le ponemos borde para que no flote

    // 5. Formato del contenido (Fila 2 en adelante)
    // Buscamos la última fila con datos basándonos en la columna A (Iterador)
    var lastRow = 1;
    while (sheet.Cells(lastRow + 1, 1).Value != null && sheet.Cells(lastRow + 1, 1).Value !== "") {
        lastRow++;
    }

    if (lastRow >= 2) {
        // Alineación vertical centrada para que se vea ordenado si alguna celda crece
        sheet.Range("A2:L" + lastRow).VerticalAlignment = -4160;;

        // Alineación a la izquierda para A-H
        sheet.Range("A2:H" + lastRow).HorizontalAlignment = xlLeft;
        
        // Formato de número entero (con separador de miles) para I y J
        // El formato "#,##0" garantiza que se vea como 1.500 en lugar de 1500, sin decimales.
        sheet.Range("I2:J" + lastRow).NumberFormat = "#,##0";
        
        // Alineación a la izquierda para K-L
        sheet.Range("K2:L" + lastRow).HorizontalAlignment = xlLeft;

        // Opcional: Wrap text en la descripción y observaciones para que el texto no se corte
        sheet.Range("E2:E" + lastRow).WrapText = false;
        sheet.Range("A2:A" + lastRow).EntireRow.RowHeight = 15;
    }

    Session.Output(" -> Formato de CONTENIDO completado.");
}

// =========================================================
// MÉTODOS DE FORMATO: RESUMEN_FUENTES
// =========================================================
function formatoSheetResumenFuentes(sheet) {
    Session.Output(" -> Aplicando formato corporativo a la hoja RESUMEN_FUENTES...");

    // Constantes de Excel
    var xlCenter = -4108;
    var xlContinuous = 1;

    // Función auxiliar para colores
    var RGB = function(r, g, b) {
        return r + (g * 256) + (b * 65536);
    };

    // 1. Quitar líneas de cuadrícula y fuente base para TODA la hoja
    sheet.Activate();
    sheet.Application.ActiveWindow.DisplayGridlines = false;
	sheet.Application.ActiveWindow.SplitRow = 2;
    sheet.Application.ActiveWindow.FreezePanes = true;
    sheet.Cells.Font.Name = "Arial";
    sheet.Cells.Font.Size = 8;

    // 2. Anchos de columnas
    sheet.Columns("A").ColumnWidth = 2.00;
    sheet.Columns("B").ColumnWidth = 37.80;
    sheet.Columns("C").ColumnWidth = 3.40;
    sheet.Columns("D").ColumnWidth = 10.90;
    sheet.Columns("E").ColumnWidth = 10.90;
    sheet.Columns("F").ColumnWidth = 21.60;
    sheet.Columns("G").ColumnWidth = 13.57;
    sheet.Columns("H").ColumnWidth = 40.60;
    sheet.Columns("I").ColumnWidth = 41.90;
    sheet.Columns("J").ColumnWidth = 71.00;

    // 3. Escribir Títulos en las celdas
    sheet.Range("A1").Value = "N°";
    sheet.Range("B1").Value = "NOMBRE ENTIDAD";
    sheet.Range("C1").Value = "FUENTES";
    
    sheet.Range("C2").Value = "#";
    sheet.Range("D2").Value = "TIPO FUENTE";
    sheet.Range("E2").Value = "MOTOR BD";
    sheet.Range("F2").Value = "BASE DE DATOS";
    sheet.Range("G2").Value = "ESQUEMA";
    sheet.Range("H2").Value = "TABLA";
    sheet.Range("I2").Value = "RUTA";
    sheet.Range("J2").Value = "OBSERVACIONES";

    // 4. Combinar celdas (Merge) de los encabezados
    sheet.Range("A1:A2").Merge();
    sheet.Range("B1:B2").Merge();
    sheet.Range("C1:J1").Merge();

    // 5. Formato de la Fila 1 y 2 (Encabezados)
    var rangoEncabezado = sheet.Range("A1:J2");
    rangoEncabezado.Font.Bold = true;
    rangoEncabezado.Font.Color = RGB(255, 255, 255);       // Letra blanca, tal como lo solicitaste
    rangoEncabezado.Interior.Color = RGB(192, 0, 0); // Fondo Dark Red
    rangoEncabezado.HorizontalAlignment = xlCenter;
    rangoEncabezado.VerticalAlignment = xlCenter;    // (Alineamiento vertical SÍ se aplica a títulos por estética)
    rangoEncabezado.Borders.LineStyle = xlContinuous;

    // 6. Activar filtros de Excel específicamente de C2 a J2
    try { 
        sheet.Range("A2:J2").AutoFilter(); 
    } catch(e) { }

    // 7. Formato del contenido de datos (Fila 3 en adelante)
    var lastRow = 2;
    // Buscamos la última fila iterando por la columna C o B (ya que tienen merge o datos)
    while (sheet.Cells(lastRow + 1, 3).Value != null || sheet.Cells(lastRow + 1, 2).Value != null) {
        lastRow++;
    }

    if (lastRow >= 3) {
        // Envolver texto solo para la columna de observaciones (J)
        sheet.Range("J3:J" + lastRow).WrapText = true;

        // Primero le decimos a Excel que autoajuste la altura para que los textos largos se vean completos
        sheet.Range("A3:A" + lastRow).EntireRow.AutoFit();

        // Luego garantizamos que ninguna fila quede con una altura menor a 15 (altura por defecto)
        for (var r = 3; r <= lastRow; r++) {
            if (sheet.Rows(r).RowHeight < 15) {
                sheet.Rows(r).RowHeight = 15;
            }
        }
    }

    Session.Output(" -> Formato de RESUMEN_FUENTES completado.");
}

// =========================================================
// MÉTODOS DE FORMATO: HOJAS DINÁMICAS (MAPAS)
// =========================================================
function formatoHojasDinamicas(workbook) {
    Session.Output(" -> Aplicando formato corporativo a las hojas dinámicas...");

    var xlCenter = -4108;
    var xlContinuous = 1;

    var RGB = function(r, g, b) {
        return r + (g * 256) + (b * 65536);
    };

    // Iteramos desde la hoja 4 hasta la última que exista en el libro
    for (var s = 4; s <= workbook.Worksheets.Count; s++) {
        var sheet = workbook.Worksheets(s);
        
        // 1. Configuración global de la hoja
        sheet.Activate();
        sheet.Application.ActiveWindow.DisplayGridlines = false;
		// 1.5 Ajustar anchos de columnas
        sheet.Columns("A").ColumnWidth = 16.60;
        sheet.Columns("B").ColumnWidth = 10.00;
        sheet.Columns("C").ColumnWidth = 34.30;
        sheet.Columns("D").ColumnWidth = 1.80;
        sheet.Columns("E").ColumnWidth = 11.40;
        sheet.Columns("F").ColumnWidth = 7.60;
        sheet.Columns("G").ColumnWidth = 30;
        sheet.Columns("H").ColumnWidth = 30;
        sheet.Columns("I").ColumnWidth = 1.70;
        sheet.Columns("J").ColumnWidth = 15.60;
        sheet.Columns("K").ColumnWidth = 15.60;
        sheet.Columns("L").ColumnWidth = 15.60;
        
        // Inmovilizar de la fila 1 a la 5
        sheet.Application.ActiveWindow.SplitRow = 5;
        sheet.Application.ActiveWindow.FreezePanes = true;

        sheet.Cells.Font.Name = "Arial";
        sheet.Cells.Font.Size = 8;

        // 2. Formato A1 (Índice)
        var celdaA1 = sheet.Range("A1");
        celdaA1.Font.Name = "Calibri";
        celdaA1.Font.Size = 11;
        celdaA1.Borders.LineStyle = -4142; // xlNone (Sin borde)

        // 3. Formato A2 y Bordes
        var celdaA2 = sheet.Range("A2");
        celdaA2.Value = "NOMBRE ENTIDAD";
        celdaA2.Interior.Color = RGB(139, 0, 0); // Rojo oscuro
        celdaA2.Font.Color = RGB(255, 255, 255); // Blanca
        celdaA2.Font.Bold = true;
		sheet.Range("A2").Borders.LineStyle = xlContinuous;
        sheet.Range("B2").Borders.LineStyle = xlContinuous;
        sheet.Range("C2").Borders.LineStyle = xlContinuous;
        
        // Borde de A2 a C2 
        // (Nota: En los datos el nombre se fusionó de B2 a D2, si ves que el borde 
        // queda cortado en la D, puedes cambiar este rango a "A2:D2" sin problema)
        //sheet.Range("A2:C2").Borders.LineStyle = xlContinuous;

        // 4. Combinaciones de Celdas (Merges) fila 4
        sheet.Range("A4:C4").Merge();
        sheet.Range("E4:H4").Merge();
        sheet.Range("J4:L4").Merge();

        // 5. Encabezados de Categoría (Fila 4)
        var celdaDestino = sheet.Range("A4");
        celdaDestino.Value = "DESTINO";
        celdaDestino.Interior.Color = RGB(197, 90, 17); // Naranja
        celdaDestino.Font.Color = RGB(255, 255, 255);
        celdaDestino.Font.Bold = true;
        celdaDestino.HorizontalAlignment = xlCenter;

        var celdaFuente = sheet.Range("E4");
        celdaFuente.Value = "FUENTE";
        celdaFuente.Interior.Color = RGB(84, 129, 53); // Verde oscuro
        celdaFuente.Font.Color = RGB(255, 255, 255);
        celdaFuente.Font.Bold = true;
        celdaFuente.HorizontalAlignment = xlCenter;

        var celdaTransf = sheet.Range("J4");
        celdaTransf.Value = "TRANSFORMACIÓN";
        celdaTransf.Interior.Color = RGB(197, 90, 17); // Naranja
        celdaTransf.Font.Color = RGB(255, 255, 255);
        celdaTransf.Font.Bold = true;
        celdaTransf.HorizontalAlignment = xlCenter;

        // 6. Encabezados de Columnas (Fila 5)
        
        // Bloque Destino (A5:C5)
        sheet.Range("A5").Value = "Nombre del campo";
        sheet.Range("B5").Value = "Tipo de dato";
        sheet.Range("C5").Value = "Descripción del campo";
        var rangoA5C5 = sheet.Range("A5:C5");
        rangoA5C5.Interior.Color = RGB(247, 202, 172); // Naranja claro
        rangoA5C5.Font.Color = RGB(0, 0, 0); // Negro
        rangoA5C5.Font.Bold = true;
        rangoA5C5.HorizontalAlignment = xlCenter;
        rangoA5C5.Borders.LineStyle = xlContinuous;

        // Bloque Fuente (E5:H5)
        sheet.Range("E5").Value = "Base de datos";
        sheet.Range("F5").Value = "Esquema";
        sheet.Range("G5").Value = "Nombre Tabla";
        sheet.Range("H5").Value = "Nombre Campo";
        var rangoE5H5 = sheet.Range("E5:H5");
        rangoE5H5.Interior.Color = RGB(168, 208, 141); // Verde claro
        rangoE5H5.Font.Color = RGB(0, 0, 0); // Negro
        rangoE5H5.Font.Bold = true;
        rangoE5H5.HorizontalAlignment = xlCenter;
        rangoE5H5.Borders.LineStyle = xlContinuous;

        // Bloque Transformación (J5:L5)
        sheet.Range("J5").Value = "Regla de negocio";
        sheet.Range("K5").Value = "Filtros";
        sheet.Range("L5").Value = "Observaciones";
        var rangoJ5L5 = sheet.Range("J5:L5");
        rangoJ5L5.Interior.Color = RGB(247, 202, 172); // Naranja claro
        rangoJ5L5.Font.Color = RGB(0, 0, 0); // Negro
        rangoJ5L5.Font.Bold = true;
        rangoJ5L5.HorizontalAlignment = xlCenter;
        rangoJ5L5.Borders.LineStyle = xlContinuous;

        // 7. Formato de datos dinámicos (Fila 6 hacia abajo)
        var lastRow = 5;
        // Buscamos hasta la última fila que tenga el Nombre del Campo destino (Col A)
        while (sheet.Cells(lastRow + 1, 1).Value != null && sheet.Cells(lastRow + 1, 1).Value !== "") {
            lastRow++;
        }

        if (lastRow >= 6) {
            // Fijar altura de fila a 22
            sheet.Range("A6:A" + lastRow).EntireRow.RowHeight = 22;
            
            // Wrap text (Ajustar texto) solo para la columna L (Observaciones)
            sheet.Range("L6:L" + lastRow).WrapText = true;
        }
    }

    Session.Output(" -> Formato dinámico aplicado a " + (workbook.Worksheets.Count - 3) + " hojas de destino.");
}

// ---------------------------------------------------------
// Método Auxiliar: Limpiar textos de Enterprise Architect
// ---------------------------------------------------------
function limpiarTextoEA(texto) {
    if (!texto) return "";
    
    // 1. Eliminar etiquetas HTML (ej: <font color="#ff0000">, <b>, <br>)
    var textoLimpio = texto.replace(/<[^>]*>?/gm, '');
    
    // 2. Decodificar entidades numéricas decimales de EA (ej: &#243; -> ó)
    textoLimpio = textoLimpio.replace(/&#(\d+);/g, function(match, dec) {
        return String.fromCharCode(dec);
    });

    // 3. Decodificar entidades HTML comunes (por precaución)
    textoLimpio = textoLimpio.replace(/&aacute;/g, 'á')
                             .replace(/&eacute;/g, 'é')
                             .replace(/&iacute;/g, 'í')
                             .replace(/&oacute;/g, 'ó')
                             .replace(/&uacute;/g, 'ú')
                             .replace(/&Aacute;/g, 'Á')
                             .replace(/&Eacute;/g, 'É')
                             .replace(/&Iacute;/g, 'Í')
                             .replace(/&Oacute;/g, 'Ó')
                             .replace(/&Uacute;/g, 'Ú')
                             .replace(/&ntilde;/g, 'ñ')
                             .replace(/&Ntilde;/g, 'Ñ')
                             .replace(/&nbsp;/g, ' ')
                             .replace(/&amp;/g, '&')
                             .replace(/&lt;/g, '<')
                             .replace(/&gt;/g, '>')
                             .replace(/&quot;/g, '"');

    return textoLimpio;
}

// Ejecutar el script
main();