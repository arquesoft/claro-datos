!INC Local Scripts.EAConstants-JScript

function main()
{
    // Verificar que el elemento seleccionado sea un paquete
    var treeSelectedType = Repository.GetTreeSelectedItemType();
    
    if (treeSelectedType == otPackage)
    {
        var selectedPackage = Repository.GetTreeSelectedObject();
        
        Repository.EnsureOutputVisible("Script");
        Session.Output("=======================================");
        Session.Output("Iniciando búsqueda en jerarquía de paquetes: " + selectedPackage.Name);
        
        // Iniciar el recorrido recursivo exclusivo de paquetes
        var totalUpdated = processPackages(selectedPackage, 0);
        
        Session.Output("Proceso completado. Total de paquetes actualizados: " + totalUpdated);
        Session.Output("=======================================");
    }
    else
    {
        Session.Prompt("Por favor, seleccione un Paquete raíz en el Project Browser (ej. 'ADMINISTRACION' o 'PRODUCTIVO') antes de ejecutar.", promptOK);
    }
}

// Función recursiva para recorrer estrictamente colecciones de Paquetes
function processPackages(currentPackage, count)
{
    var packages = currentPackage.Packages;
    
    for (var i = 0; i < packages.Count; i++)
    {
        var subPackage = packages.GetAt(i);
        
        // En EA, un Package tiene una propiedad 'Element' asociada que 
        // contiene sus TaggedValues, Stereotype, etc.
        var pkgElement = subPackage.Element; 
        
        // Validar si la representación del paquete tiene el estereotipo buscado
        if (pkgElement != null && pkgElement.Stereotype == "Código de Servicio")
        {
            updateTaggedValue(pkgElement);
            count++;
        }
        
        // Recursividad: seguir bajando por la jerarquía de sub-paquetes
        count = processPackages(subPackage, count);
    }
    
    return count;
}

// Función para actualizar o crear el Tagged Value en la representación del Elemento
function updateTaggedValue(el)
{
    var tags = el.TaggedValues;
    var tagFound = false;
    var targetTagName = "Estado Código de Servicio";
    var targetTagValue = "Productivo";
    
    for (var i = 0; i < tags.Count; i++)
    {
        var tag = tags.GetAt(i);
        if (tag.Name == targetTagName)
        {
            tag.Value = targetTagValue;
            tag.Update();
            tagFound = true;
            break;
        }
    }
    
    if (!tagFound)
    {
        // Si no existe, creamos el tag usando AddNew
        var newTag = tags.AddNew(targetTagName, "TaggedValue");
        newTag.Value = targetTagValue;
        newTag.Update();
    }
    
    el.Update();
    Session.Output("  [OK] Actualizado paquete: " + el.Name);
}

// Ejecutar el script
main();