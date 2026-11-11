/**
 * Script Name: Ajustar tipo de diagrama a MDG
 * Author: Experto en EA
 * Purpose: Transformar diagramas a un tipo especifico definido en un MDG.
 * 
 * Descripción de los procesos fundamentales:
 * 1. El script valida que el elemento seleccionado en el Project Browser sea un Paquete.
 * 2. Inicia una navegación recursiva por el paquete seleccionado y sus subpaquetes.
 * 3. Evalúa el estereotipo extendido (StereotypeEx) del paquete; si contiene "master document", 
 *    omite el paquete y detiene la recursividad en sus hijos.
 * 4. Lee el campo StyleEx para ubicar la propiedad "MDGDgm". Si está vacía o tiene un 
 *    valor diferente, la reemplaza en memoria utilizando expresiones regulares. 
 *    Si no existe, la crea.
 * 5. Actualiza directamente la base de datos (tabla t_diagram) mediante SQL (Repository.Execute)
 *    para forzar el cambio tanto del Diagram_Type a 'Logical' como del nuevo StyleEx. 
 *    Esto sortea los bloqueos de solo lectura de la API COM de EA.
 * 
 * Prerrequisitos:
 * - Tener instalada e incluida la librería "!INC Arquesoft.Arquesoft-Lib".
 * - Ejecutar el script haciendo clic derecho sobre un Paquete en el "Project Browser".
 * - Las variables 'perfil' y 'tipoDiagrama' deben coincidir exactamente con el MDG.
 * - Asegurarse de tener los permisos necesarios para ejecutar sentencias SQL de UPDATE 
 *   en el repositorio actual (en caso de usar SQL Server, Oracle, etc.).
 */

!INC Arquesoft.Arquesoft-Lib

function OnProjectBrowserScript()
{
	// 1. Iniciar Script llamando a la librería Arquesoft
	startScript("Ajustar tipo de diagrama a MDG");

	// --- VARIABLES DE ENTRADA ---
	var perfil = "Diagramas Claro";
	var tipoDiagrama = "Diagrama Capa de Datos";
	// ----------------------------
	
	var treeSelectedType = Repository.GetTreeSelectedItemType();
	
	if (treeSelectedType == 5) 
	{
		var selectedPackage = Repository.GetTreeSelectedObject();
		Session.Output("Iniciando transformación desde el paquete: " + selectedPackage.Name);		
		
		procesarPaquete(selectedPackage, perfil, tipoDiagrama);
		
		Session.Output("Proceso finalizado. Por favor, recargue el proyecto o el diagrama para ver los cambios aplicados.");
	}
	else
	{
		Session.Prompt("Este script debe ejecutarse sobre un Paquete. Por favor, seleccione un paquete en el Project Browser.", promptOK);
	}
	
	endScript();
}

/**
 * Función recursiva para recorrer paquetes y procesar todos sus diagramas
 */
function procesarPaquete(thePackage, perfil, tipoDiagrama)
{
	if (thePackage == null)
		return;

	
	var stereotype = "";
	if (thePackage.StereotypeEx != null)
	{
		stereotype = new String(thePackage.StereotypeEx).toLowerCase();
	}

	// Si contiene "master document", se salta este paquete y NO procesa sus hijos
	if (stereotype.indexOf("master document") !== -1)
	{
		Session.Output("Saltando paquete 'master document' y todo su contenido: " + thePackage.Name);
		return; 
	}

	// Procesar todos los diagramas contenidos en el paquete
	var diagrams = thePackage.Diagrams;
	for (var i = 0; i < diagrams.Count; i++)
	{
		var currentDiagram = diagrams.GetAt(i);
		actualizarDiagrama(currentDiagram, perfil, tipoDiagrama);
	}

	// Continuar la recursividad con los subpaquetes
	var packages = thePackage.Packages;
	for (var j = 0; j < packages.Count; j++)
	{
		var currentPackage = packages.GetAt(j);
		procesarPaquete(currentPackage, perfil, tipoDiagrama);
	}
}

/**
 * Función encargada de evaluar y modificar las propiedades del diagrama forzando SQL
 */
function actualizarDiagrama(diagram, perfil, tipoDiagrama)
{
	var isModified = false;
	
	var styleEx = diagram.StyleEx;
	if (styleEx == null)
	{
		styleEx = "";
	}

	var mdgStringDeseado = "MDGDgm=" + perfil + "::" + tipoDiagrama + ";";
	var mdgRegex = /MDGDgm=[^;]*;/;
	var match = styleEx.match(mdgRegex);

	if (match != null)
	{
		var mdgActual = match[0];
		if (mdgActual != mdgStringDeseado)
		{
			// Reemplazamos usando la expresión regular en memoria
			styleEx = styleEx.replace(mdgRegex, mdgStringDeseado);
			isModified = true;
		}
	}
	else
	{
		// Si no existe, lo concatenamos
		if (styleEx.length > 0 && styleEx.charAt(styleEx.length - 1) != ';')
		{
			styleEx += ";";
		}
		styleEx += mdgStringDeseado;
		isModified = true;
	}

	// También marcamos como modificado si el tipo no es 'Logical'
	if (diagram.Type != "Logical")
	{
		isModified = true;
	}

	// Si hubo cualquier cambio, ejecutamos el UPDATE directo por SQL
	if (isModified)
	{
		// Es vital escapar comillas simples en la cadena StyleEx para evitar errores SQL
		var safeStyleEx = styleEx.replace(/'/g, "''");
		
		var sqlUpdate = "UPDATE t_diagram SET Diagram_Type = 'Logical', StyleEx = '" + safeStyleEx + "' WHERE Diagram_ID = " + diagram.DiagramID;
		
		Repository.Execute(sqlUpdate);
		Session.Output("Diagrama redefinido vía SQL: [" + diagram.Name + "] -> " + mdgStringDeseado);
	}
}

// 3. Llamado final a la función principal
OnProjectBrowserScript();