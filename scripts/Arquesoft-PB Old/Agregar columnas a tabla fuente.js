!INC Local Scripts.EAConstants-JScript

// ====================================================================================
// MATRIZ DE COLUMNAS A PROCESAR
// Reemplaza el contenido de esta variable con tus propios nombres.
// ====================================================================================
var tableFields = [
{ name: "DES_LLAMADA_REFERENCIA_CAMEL" },
{ name: "COD_INTERCAMBIO_TON" },
{ name: "COD_INTERCAMBIO" },
{ name: "COD_TELENUMB_ORIGEN" },
{ name: "COD_NUMERO_MARCADO" },
{ name: "COD_TELENUMB_DESTINO" },
{ name: "COD_NUMERO_SERIAL_ORIGEN" },
{ name: "COD_TIPO_LLAMADA" },
{ name: "FEC_ENTRADA_CANAL" },
{ name: "VAL_DURACION_LLAMADA" },
{ name: "FEC_INICIO_CDRS" },
{ name: "COD_REFERENCIA_LLAMADA" },
{ name: "COD_CATEGORIA_RUTA" },
{ name: "COD_CATEGORIA_RUTA_ADICIONAL" },
{ name: "COD_CAUSA_FINALIZACION" },
{ name: "COD_IMSI" },
{ name: "COD_PRIMER_ORIGEN_CLI" },
{ name: "COD_PRIMER_CIERRE_CLI" },
{ name: "COD_SWITCH" },
{ name: "COD_INFORMACION_CUG" },
{ name: "COD_SISTEMA_DESTINO" },
{ name: "COD_CELDA_ENTRADA_HEXADECIMAL" },
{ name: "DES_ARCHIVO_ORIGEN_MEDIACION" },
{ name: "COD_TECNOLOGIA" },
{ name: "DES_NOMBRE_ARCHIVO" },
{ name: "FEC_CARGA_DWH" },
{ name: "COD_TRUNK_ENTRADA" },
{ name: "COD_TRUNK_SALIDA" },
{ name: "COD_CELDA_ENTRADA" },
{ name: "COD_CELDA_SALIDA" },
{ name: "VAL_DURACION_LLAMADA_CANAL" },
{ name: "COD_SUBSISTEMA_DESTINO" },
{ name: "COD_ESTADO_CONSULTA" },
{ name: "COD_NRN_ORIGEN" },
{ name: "COD_NRN_DESTINO" },
{ name: "COD_TIPO_B" },
{ name: "COD_USO_INSTALACIONES" },
{ name: "COD_LAC_INICIAL" },
{ name: "COD_LAC_FINAL" },
{ name: "COD_TELENUMB_REDIRECCION" },
{ name: "COD_ESTACION_MOVIL_CLASSMARK" },
{ name: "COD_DECODIFICADOR" },
{ name: "COD_ESTADO_SUSCRIPTOR" },
{ name: "COD_TIPO_TARIFICACION" },
{ name: "DES_DIRECCION_GGSN" },
{ name: "COD_TARIFICACION" },
{ name: "COD_IDENTIFICADOR_TAS" },
{ name: "DES_IDENTIFICADOR_SESION" }
];
// ====================================================================================

/**
 * Script Name: Generador Rápido de Columnas Varchar
 * Type: Project Browser Script
 * Language: JScript
 */

function OnProjectBrowserScript()
{
    // 1) Validar que se está ejecutando sobre un elemento
    var treeSelectedType = Repository.GetTreeSelectedItemType();
    if (treeSelectedType == otElement)
    {
        var theElement = Repository.GetTreeSelectedObject();
        Session.Output("=======================================");
        Session.Output("Iniciando creación de columnas varchar en la tabla: " + theElement.Name);
        ProcessElement(theElement);
    }
    else
    {
        Session.Prompt("Por favor, selecciona un Elemento (Tabla) en el Project Browser.", promptOK);
    }
}

function ProcessElement(theElement)
{
    var attributes = theElement.Attributes;

    // Recorrer la matriz global de campos
    for (var i = 0; i < tableFields.length; i++)
    {
        var field = tableFields[i];
        
        // --- Buscar si la columna ya existe ---
        var alreadyExists = false;
        for (var j = 0; j < attributes.Count; j++)
        {
            var attr = attributes.GetAt(j);
            if (attr.Name.toUpperCase() === field.name.toUpperCase())
            {
                alreadyExists = true;
                break;
            }
        }

        if (alreadyExists)
        {
            // La columna ya existe: No hacemos nada
            Session.Output("  [Omitido] La columna ya existe: " + field.name);
        }
        else
        {
            // La columna no existe: Crear con tipo varchar
            var newAttr = attributes.AddNew(field.name, "varchar");
            newAttr.Stereotype = "column"; // Asignar estereotipo column
            newAttr.Update();
            
            Session.Output("  [Creado] Columna: " + field.name + " | Tipo: varchar");
        }
    }

    // Guardar colecciones (sin RefreshModelView, como solicitaste)
    attributes.Refresh();
    theElement.Update();
    
    Session.Output("Script finalizado exitosamente.");
    Session.Output("=======================================");
}

// Ejecutar el script
OnProjectBrowserScript();