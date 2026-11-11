!INC Local Scripts.EAConstants-JScript

/**
 * Script Name: Reorganizar y Aplicar Perfil Claro Datos
 * Type: Project Browser Script
 * Language: JScript
 */

function OnProjectBrowserScript()
{
    // Asegurarnos de que el usuario ha seleccionado un paquete
    var treeSelectedType = Repository.GetTreeSelectedItemType();
    if (treeSelectedType == otPackage)
    {
        var thePackage = Repository.GetTreeSelectedPackage();
        Session.Output("=======================================");
        Session.Output("Iniciando procesamiento en: " + thePackage.Name);
        ProcessPackage(thePackage);
    }
    else
    {
        Session.Prompt("Por favor, selecciona un Paquete en el Project Browser antes de ejecutar el script.", promptOK);
    }
}

function ProcessPackage(pkg)
{
    // 1. Recolectar elementos para evitar modificar la colección de EA mientras la iteramos
    var elementsToProcess = [];
    
    for (var i = 0; i < pkg.Elements.Count; i++)
    {
        var el = pkg.Elements.GetAt(i);
        var stereo = el.Stereotype.toLowerCase();
        
        if (stereo == "table" || stereo == "view" || stereo == "dbsequence" || stereo == "function")
        {
            elementsToProcess.push(el);
        }
    }
    
    Session.Output("Se encontraron " + elementsToProcess.length + " elementos válidos para procesar.");

    // 2. Definir el caché para los Esquemas (Diccionario JScript)
    var schemaCache = {};
    
    var tablesCount = 0;
    var viewsCount = 0;

    // 3. Procesar cada elemento recolectado
    for (var j = 0; j < elementsToProcess.length; j++)
    {
        var currentEl = elementsToProcess[j];
        var currentStereo = currentEl.Stereotype.toLowerCase();

        // --- A: Aplicar estereotipos del perfil Claro Datos ---
        if (currentStereo == "table")
        {
            // Usamos StereotypeEx para asegurar la asignación correcta desde un Perfil
            currentEl.StereotypeEx = "Claro Datos::Tabla";
            tablesCount++;
        }
        else if (currentStereo == "view")
        {
            currentEl.StereotypeEx = "Claro Datos::Vista";
            viewsCount++;
        }

        // --- B: Procesar la propiedad Owner y agrupar ---
        var ownerName = GetOwner(currentEl);

        if (ownerName != null && ownerName !== "")
        {
            var schemaEl = null;

            // Verificar si ya tenemos el esquema en caché
            if (schemaCache[ownerName] !== undefined)
            {
                schemaEl = schemaCache[ownerName];
            }
            else
            {
                // No existe en caché, creamos el Esquema.
                // Usamos tipo "Class" base para que permita tener elementos hijos dentro del árbol.
                schemaEl = pkg.Elements.AddNew(ownerName, "Class");
                
                // Si tu esquema también hace parte del perfil Claro Datos, cambiar a "Claro Datos::Esquema"
                schemaEl.StereotypeEx = "Esquema"; 
                schemaEl.Update();
                
                // Guardarlo en el caché
                schemaCache[ownerName] = schemaEl;
                Session.Output("  -> Creado nuevo esquema: " + ownerName);
            }

            // Mover el elemento (tabla, vista, etc.) para que sea hijo del Esquema
            // En EA, cambiar el ParentID es lo que lo anida dentro de otro Elemento
            currentEl.ParentID = schemaEl.ElementID;
        }

        // Guardar todos los cambios realizados en el elemento iterado
        currentEl.Update();
    }

    // 4. Refrescar el árbol de EA para reflejar la nueva jerarquía
    //Repository.RefreshModelView(pkg.PackageID);
    
    Session.Output("Procesamiento finalizado.");
    Session.Output("Tablas actualizadas: " + tablesCount);
    Session.Output("Vistas actualizadas: " + viewsCount);
    Session.Output("Esquemas consolidados: " + Object.keys(schemaCache).length);
    Session.Output("=======================================");
}

/**
 * Función auxiliar para obtener el campo 'Owner'.
 * Nota: Aunque en la interfaz de Base de Datos de EA se ve como un campo nativo, 
 * por debajo de la API, EA almacena el Owner de la BD como un Tagged Value.
 */
function GetOwner(element)
{
    for (var i = 0; i < element.TaggedValues.Count; i++)
    {
        var tv = element.TaggedValues.GetAt(i);
        if (tv.Name.toLowerCase() == "owner")
        {
            return tv.Value;
        }
    }
    return ""; // Retorna vacío si no tiene owner asignado
}

// Ejecutar el script
OnProjectBrowserScript();