!INC Local Scripts.EAConstants-JScript

/*
 * Propósito: Recorre un paquete recursivamente en tiempo real.
 * Por cada contenedor (Paquete o Elemento), obtiene el total de elementos directos [m]
 * y muestra el progreso [n] de [m] mientras los evalúa y corrige.
 */

function main()
{
    Repository.EnsureOutputVisible("Script");
    
    var treeSelectedType = Repository.GetTreeSelectedItemType();

    if (treeSelectedType == otPackage)
    {
        var currentPackage /* : EA.Package */ = Repository.GetTreeSelectedObject();
        Session.Output("--- Iniciando revisión directa en: " + currentPackage.Name + " ---");
        
        // Iniciar el procesamiento recursivo
        ProcessPackage(currentPackage);
        
        Session.Output("--- Script completado con éxito ---");
    }
    else
    {
        Session.Prompt("Por favor, seleccione un Paquete en el Project Browser antes de ejecutar el script.", promptOK);
    }
}

// Procesa un paquete: revisa sus elementos directos y luego baja a sus sub-paquetes
function ProcessPackage(pckg /* : EA.Package */)
{
    var elements /* : EA.Collection */ = pckg.Elements;
    var m = elements.Count; // Total de elementos en este paquete
    
    // 1. Procesar elementos del paquete
    for (var i = 0; i < m; i++)
    {
        var elem /* : EA.Element */ = elements.GetAt(i);
        var n = i + 1; // Iterador actual
        
        Session.Output("Revisando elemento " + n + " de " + m + " en el paquete [" + pckg.Name + "]");
        ProcessElement(elem);
    }

    // 2. Procesar sub-paquetes recursivamente
    var packages /* : EA.Collection */ = pckg.Packages;
    for (var j = 0; j < packages.Count; j++)
    {
        var childPackage /* : EA.Package */ = packages.GetAt(j);
        ProcessPackage(childPackage);
    }
}

// Procesa un elemento: revisa sus tags y luego baja a sus elementos anidados
function ProcessElement(elem /* : EA.Element */)
{
    // 1. Corregir el Tagged Value si existe
    var tags /* : EA.Collection */ = elem.TaggedValues;
    for (var i = 0; i < tags.Count; i++)
    {
        var tag /* : EA.TaggedValue */ = tags.GetAt(i);
        
        if (tag.Name == "Es nuevo o modificado")
        {
            tag.Value = "false";
            tag.Update();
            Session.Output("   -> ¡Corregido! Tag actualizado en: " + elem.Name);
            break; // Solo hay que actualizarlo una vez por elemento
        }
    }

    // 2. Revisar si este elemento contiene otros elementos anidados
    var childElements /* : EA.Collection */ = elem.Elements;
    var m_child = childElements.Count; // Total de elementos hijos directos
    
    if (m_child > 0)
    {
        for (var j = 0; j < m_child; j++)
        {
            var childElem /* : EA.Element */ = childElements.GetAt(j);
            var n_child = j + 1; // Iterador actual
            
            Session.Output("  Revisando sub-elemento " + n_child + " de " + m_child + " dentro del elemento [" + elem.Name + "]");
            ProcessElement(childElem);
        }
    }
}

main();