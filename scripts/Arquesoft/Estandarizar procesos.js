!INC Local Scripts.EAConstants-JScript
!INC Arquesoft.Arquesoft-Lib

/* 
 * 
 * Script Name:Estandarizar procesos
 * Author:Mauricio Moya/Daniel Ramirez
 * Purpose: Estandariza la estructura de los procesos. Ademas:
    - cambia el estereotipo de los elementos Activity por actividad
	- Ajusta los extremos de los conectores
	- crea tag values a los activity, a partir del tag value(ExtensionElements) que traen al importar 
 * Date: 04/07/25
 *NOTA: Revisar al importar los BPMN que el modelo tenga elementos y tagValues creados previamente o el tag value de los
  Activity viene incompleto y no se pueden crear los tag values asociados
 */


 // ConfiguraciÃ³n global
var CONFIG = {    
    STEREOTYPES: {
        PARENT_ELEMENT: "BusinessProcess",
		COLLABORATON_MODEL: "CollaborationModel",
        LANE: "Lane",
        POOL: "Pool",
		ACTIVITY_OLD: "Activity",
		ACTIVITY_NEW: "Actividad",
		DATA_STORE: "DataStore",
		DATA_OBJECT: "DataObject"
    }
};

// Variable global para informaciÃ³n de ubicaciÃ³n de lanes
var lanesUbicacionInfo = []; 
 
function OnProjectBrowserScript()
{
	var treeSelectedType = Repository.GetTreeSelectedItemType();
	switch ( treeSelectedType )
	{
		case otPackage :
		{				
			// Code for when a package is selected
			var thePackage as EA.Package;
			startScript("Estandarizar procesos");
			thePackage = Repository.GetTreeSelectedObject();
			var guid = thePackage.PackageGUID;
			RenombrarPaqueteBPMN(thePackage);			
			var tipoDeProceso = DeterminarTipoDeOrganizacion(thePackage);			
			var elementosPorProcesar;
			var parentElement;
			
			if(tipoDeProceso === 1){
				//jerarquizado dentro de un BusinessProcess
				var diagramID = ObtenerDiagramaID(thePackage);
				parentElement = ObtieneElementoPadre(thePackage);
				//agrupa los activity en la estructura que tiene jerarquia
				elementosActivity = agruparElementosPorTipo(parentElement, CONFIG.STEREOTYPES.ACTIVITY_OLD);
				procesarElementosActivity(elementosActivity);
			}
			else if(tipoDeProceso === 2){
				//No jerarquizado
				thePackage = Repository.GetPackageByGuid(guid);				
				MoverContenidoBusinessProcessACollaboration(thePackage);
				thePackage = Repository.GetPackageByGuid(guid);
				EliminarProcesos(thePackage);
				thePackage = Repository.GetPackageByGuid(guid);
				EliminarPoolProcesoPrincipalEnCollaboration(thePackage);			
				thePackage = Repository.GetPackageByGuid(guid);
				var diagramID = RenombrarDiagramaCollaboration(thePackage);		
				parentElement = ObtieneElementoPadre(thePackage);
				elementosPorProcesar = UnificarPoolConLinesYSusElementos(parentElement, diagramID);
			}			
			//Filtra los DataStore elimina conectores duplicados y los renombra
			procesarDataStore(parentElement);
			//Filtra los DataObject y elimina conectores duplicados 
			procesarDataObject(parentElement);			
			//Ajusta extremos de los conectores en todos los elementos
			ajustarExtremosDeConectores(parentElement);	
			//Elimina elementos no usados en el diagrama
			eliminarElementosSobrantes(thePackage);
			endScript();
			break;
		}
		default:
		{
			// Error message
			Session.Prompt( "This script does not support items of this type.", promptOK );
		}
	}
}

function DeterminarTipoDeOrganizacion(thePackage){
	
	var contElementoPrincipal = 0;
	var contElementosCollaboration = 0;
	
	for(var i=thePackage.Elements.Count - 1; i >=0 ; i--) {		
		child = thePackage.Elements.GetAt(i);
		if(child.Stereotype == CONFIG.STEREOTYPES.PARENT_ELEMENT) {
			contElementoPrincipal++;
		}else if(child.Stereotype === CONFIG.STEREOTYPES.COLLABORATON_MODEL) {
			contElementosCollaboration++;
		}
	}
	
	if(contElementoPrincipal === 1 && contElementosCollaboration < 1){
	//Caso en el que los elementos ya vienen por jerarquia dentro de un BussinessProcess
		Session.Output( "Los elementos ya vienen organizados con jerarquia dentro de un " + CONFIG.STEREOTYPES.PARENT_ELEMENT);
		return 1;
	}else if(contElementoPrincipal > 0 && contElementosCollaboration > 0){
	//Caso en el que se realiza ordenamiento completo del paquete
		Session.Output( "Los elementos no vienen organizados con jerarquia");
		return 2;
	}
}

function RenombrarPaqueteBPMN(paquete) {
    if (paquete != null && paquete.Name != null && paquete.Name.indexOf(".bpmn") != -1) {
        paquete.Name = paquete.Name.substring(0, paquete.Name.length - 5);
        paquete.Update();
    }
}

function EliminarProcesos(paquete) {
	var thePackage as EA.Package;
	thePackage = paquete;
	for(var i=thePackage.Elements.Count - 1; i >=0 ; i--) {
		var child as EA.Element;
		child = thePackage.Elements.GetAt(i);
		if(child.Stereotype == CONFIG.STEREOTYPES.PARENT_ELEMENT) {
			thePackage.Elements.Delete(i);
		}
	}
}

function eliminarElementosSobrantes(paquete){
	var cont = 0;
	for(var i=paquete.Elements.Count - 1; i >=0 ; i--) {
		var child as EA.Element;
		child = paquete.Elements.GetAt(i);
		if(child.Stereotype !== CONFIG.STEREOTYPES.PARENT_ELEMENT) {
			paquete.Elements.Delete(i);
			cont++;
		}
	}
	if(cont > 0 ) Session.Output("âœ… Se eliminaron: " + cont + " elementos no usados en el diagrama")
}

function EliminarPoolProcesoPrincipalEnCollaboration(paquete) {
	var thePackage as EA.Package;
	thePackage = paquete;	
	for(var i = 0; i < thePackage.Elements.Count; i++) {		
		var child as EA.Element;
		child = thePackage.Elements.GetAt(i);
		if(child.Stereotype == "CollaborationModel") {
			for(var j = child.Elements.Count -1; j >= 0; j--) {
				var pool as EA.Element;
				pool = child.Elements.GetAt(j);
				if(pool.Stereotype == "Pool" && pool.Name == "Proceso principal") {
					child.Elements.Delete(j);
					child.Update();
					break;
				}
			}
		}
	}    
}

function MoverContenidoBusinessProcessACollaboration(paquete) {
	var businessProcessElement = null;
	var collaborationModelElement = null;
	var childElements = paquete.Elements;

	// Primero, buscar el elemento CollaborationModel
	for (var i = 0; i < childElements.Count; i++) {
		var element = childElements.GetAt(i);
		if (element.Stereotype == "CollaborationModel") {
			collaborationModelElement = element;
			break;
		}
	}
	
	for (var i = 0; i < childElements.Count; i++) {
		var element = childElements.GetAt(i);
		businessProcessElement = null;
		if(element.Stereotype == CONFIG.STEREOTYPES.PARENT_ELEMENT) {
			businessProcessElement = element;
			if (businessProcessElement != null && collaborationModelElement != null) {
				var bpChildren = businessProcessElement.Elements;
				// Iterar hacia atrÃ¡s para evitar problemas con los Ã­ndices al mover elementos
				for (var j = bpChildren.Count - 1; j >= 0; j--) {
					var bpChild = bpChildren.GetAt(j);
					bpChild.ParentID = collaborationModelElement.ElementID;
					bpChild.Update();
				}
			}
		}
	}
}

function ObtenerDiagramaID(paquete) {	
	thePackage = paquete;	
	for(var i= 0; i < thePackage.Elements.Count; i++) {
		var child as EA.Element;
		child = thePackage.Elements.GetAt(i);		
		if(child.Stereotype == CONFIG.STEREOTYPES.PARENT_ELEMENT) {         
			for(var j= 0; j < child.Diagrams.Count; j++) {
				var diagram as EA.Diagram;
				diagram = child.Diagrams.GetAt(j);								
				return diagram.diagramID
			}			
		}
	}
}

function RenombrarDiagramaCollaboration(paquete) {
	var thePackage as EA.Package;
	thePackage = paquete;	
	for(var i= 0; i < thePackage.Elements.Count; i++) {
		var child as EA.Element;
		child = thePackage.Elements.GetAt(i);		
		if(child.Stereotype == "CollaborationModel") {			
			for(var j= 0; j < child.Diagrams.Count; j++) {
				var diagram as EA.Diagram;
				diagram = child.Diagrams.GetAt(j);
				if(diagram.Name == "DefaultDiagram") {					
					diagram.Name = thePackage.Name;
					diagram.Update();										
				}
				//Cambia estereotipo por BusinessProcess
				CambiaCollaborationModelPorBusinessProcess(child)										
				return diagram.diagramID
			}
			
		}
	}
}

function CambiaCollaborationModelPorBusinessProcess(child){
	child.StereotypeEx = CONFIG.STEREOTYPES.PARENT_ELEMENT;
	child.Update();
	Session.Output("âœ… Se cambio el estereotipo del elemento principial CollaborationModel a " + CONFIG.STEREOTYPES.PARENT_ELEMENT);
}

/**
 * FunciÃ³n principal para unificar pools con lanes y sus elementos
 */
function UnificarPoolConLinesYSusElementos(parentElement, diagramID) {	
	//Agrupa elementos por pool, lane y otros
    var elementosAgrupados = agruparElementosPorTipos(parentElement);
	//Cambia el estereotipo de los elemetos tipo activity por actividad
	procesarElementosActivity(elementosAgrupados.otros);
	//Ajusta los elementos por jerarqia
    MoverElementosPorJerarquia(
        elementosAgrupados.pools,
        elementosAgrupados.lanes,
        elementosAgrupados.otros,
        diagramID
    );
	return elementosAgrupados.otros;
}

//Cambia el tipo de los elementos Activity por actividad y les crea tagValues
function procesarElementosActivity(elementos){
	var i;
	for (i = 0; i < elementos.length; i++) {
        var elemento = elementos[i];
		if(elemento.stereotype === CONFIG.STEREOTYPES.ACTIVITY_OLD){
			cambiarEstereotipoElementosActivity(elemento);
			//llenarTagValuesElementosActividad(elemento);
		}		
	}
	//Session.Output("âœ… Procesados: " + i + " Elementos tipo Actividad");
	Session.Output("âœ… Se cambio el estereotipo a: " + i + " Elementos " + 
	CONFIG.STEREOTYPES.ACTIVITY_OLD + " por " + CONFIG.STEREOTYPES.ACTIVITY_NEW);
}

function cambiarEstereotipoElementosActivity(elemento){	
		elemento.stereotypeEx = CONFIG.STEREOTYPES.ACTIVITY_NEW;
		elemento.Update();			
}

function procesarDataObject(parentElement){
	//filtra DataObject
	elementosDataObject = agruparElementosPorTipo(parentElement, CONFIG.STEREOTYPES.DATA_OBJECT);
	//Elimina conectores duplicados asociados a los Dataobject						
	eliminaConectorAssociation(elementosDataObject);
}

function procesarDataStore(parentElement){
	//filtra DataStore
	elementosDataStore = agruparElementosPorTipo(parentElement, CONFIG.STEREOTYPES.DATA_STORE);
	//Elimina conectores duplicados asociados a los Datastore si es necesario
	eliminaConectorAssociation(elementosDataStore);	
	//Renombra DataStore si es necesario
	renombrarDataStore(elementosDataStore);
}

function renombrarDataStore(elementos){	
	for(var i = 0; i < elementos.length; i++){
		var elemento = elementos[i];
		var tagsValues = elemento.TaggedValues;			
		for(var j = 0; j < tagsValues.Count; j++){
			tagValue = tagsValues.GetAt(j);
			//Session.Output("Name: " + elemento + "/ tagValue: " + tagValue.Name + "/value: " + tagValue.value )
			if(tagValue.Name === "dataStoreRef" && tagValue.Value !== ""){
				var otroDataStoreElement = Repository.GetElementByGuid(tagValue.Value);
				elemento.Name = otroDataStoreElement.Name;
				elemento.Update();
				Session.Output("âœ… Se renombro un " + CONFIG.STEREOTYPES.DATA_STORE + " como: " + otroDataStoreElement.Name) ;
			}			
		}
	}
}

function eliminaConectorAssociation(elementos){	
	var cont = 0;
	var estereotipo ;
	for (i = 0; i < elementos.length; i++) {
		var elemento = elementos[i];
		estereotipo = elemento.Stereotype;
		var conectores = elemento.Connectors;	
		for (var j = 0; j < conectores.Count; j++) {		
			var conector = conectores.GetAt(j);			
			if(conector.stereotype === "Association"){		
				elemento.Connectors.DeleteAt(j, false);			
				elemento.Update();		
				cont++;				
			}		
		}
	}
	
	if(cont>0) Session.Output("âœ… Eliminados: " + cont + " conectores tipo Association de elementos con estereotipo " + estereotipo);			
}

/**
 * Agrupa elementos por tipo (pools, lanes, otros)
 */
function ObtieneElementoPadre(paquete) {
    var elementos = paquete.Elements;
    for (var i = 0; i < elementos.Count; i++) {
        var parentElement = elementos.GetAt(i);                                                                                                                                  
        if (parentElement.Stereotype == CONFIG.STEREOTYPES.PARENT_ELEMENT) {
			return parentElement;
        }
    }
}


/**
 * Agrupa elementos por: pools, lanes y otros
 */
function agruparElementosPorTipos(parentElement) {
    var resultado = {
        pools: [],
        lanes: [],
        otros: []
    };  
	var cmChildren = parentElement.Elements;
		
    for (var j = cmChildren.Count - 1; j >= 0; j--) {
        var cmChild = cmChildren.GetAt(j);        
        if (cmChild.Stereotype == CONFIG.STEREOTYPES.LANE) {
            resultado.lanes.push(cmChild);
        } else if (cmChild.Stereotype == CONFIG.STEREOTYPES.POOL) {
            resultado.pools.push(cmChild);
        } else {
            resultado.otros.push(cmChild);
        }
    }	    
    return resultado;
}

//agrupa los elementos por cierto tipo
function agruparElementosPorTipo(parentElement, stereotype) {
    var typeOut = [];	
	var cmChildren = parentElement.Elements;		
    for (var i = cmChildren.Count - 1; i >= 0; i--) {
        var cmChildElements = cmChildren.GetAt(i).Elements;  			
		for (var j = cmChildElements.Count - 1; j >= 0; j--) {
			var grandChild = cmChildElements.GetAt(j);        			
			if (grandChild.Stereotype === stereotype) {
				//Cambia el estereotipo de los elemetos tipo activity por actividad				
				typeOut.push(grandChild);
			} 
		}		
    }	    	
    return typeOut;  
}

/**
 * Procesa elementos dentro de un modelo de colaboraciÃ³n
 */
function procesarElementosBusiness(parentElement, resultado) {
    var cmChildren = parentElement.Elements;
    
    for (var j = cmChildren.Count - 1; j >= 0; j--) {
        var cmChild = cmChildren.GetAt(j);
        
        if (cmChild.Stereotype == CONFIG.STEREOTYPES.LANE) {
            resultado.lanes.push(cmChild);
        } else if (cmChild.Stereotype == CONFIG.STEREOTYPES.POOL) {
            resultado.pools.push(cmChild);
        } else {
            resultado.otros.push(cmChild);
        }
    }
}

/**
 * Ajusta los extremos de los conectores en los elementos
 */
function ajustarExtremosDeConectores(parentElement) {
    var cmDiagramsChildren = parentElement.Diagrams;
    
    for (var j = cmDiagramsChildren.Count - 1; j >= 0; j--) {
        var cmDiagramChild = cmDiagramsChildren.GetAt(j);
        var diagramID = cmDiagramChild.diagramID;			
        if (diagramID) {			
            adjustEndsOfTheConnectors(diagramID);
        } 
    }
}

/**
 * Mueve elementos por jerarquÃ­a segÃºn su ubicaciÃ³n
 */
function MoverElementosPorJerarquia(poolsElementos, lanesElementos, otrosElementos, diagramID) {
    var poolsUbicacionInfo = ObtieneUbicacionDeElementos(poolsElementos, diagramID);
    lanesUbicacionInfo = ObtieneUbicacionDeElementos(lanesElementos, diagramID);
    var otrosUbicacionInfo = ObtieneUbicacionDeElementos(otrosElementos, diagramID);
    
    HacerElementosHijos(lanesUbicacionInfo, poolsUbicacionInfo, otrosUbicacionInfo, diagramID);
}

/**
 * Establece relaciones padre-hijo entre elementos
 */
function HacerElementosHijos(lanesUbicacionInfo, poolsUbicacionInfo, otrosUbicacionInfo, diagramID) {
    // Mueve lanes dentro de pools
    HacerLanesHijosDePools(lanesUbicacionInfo, poolsUbicacionInfo, diagramID);    
    // Mueve otros elementos
    if (otrosUbicacionInfo != null && otrosUbicacionInfo.length > 0) {
        if (lanesUbicacionInfo.length < 1) {
            moverElementosAPools(poolsUbicacionInfo, otrosUbicacionInfo);
        } else {
            moverElementosALanes(lanesUbicacionInfo, otrosUbicacionInfo);
        }
    } else {        
		Session.Output("âŒ ERROR: No existen elementos a mover");
    }
}

/**
 * Mueve elementos a pools cuando no hay lanes
 */
function moverElementosAPools(poolsUbicacionInfo, otrosUbicacionInfo) {
    var i, j;
    
    for (i = 0; i < poolsUbicacionInfo.length; i++) {
		var cont = 0;
        var poolElemento = poolsUbicacionInfo[i];
        
        for (j = 0; j < otrosUbicacionInfo.length; j++) {
            var otroElemento = otrosUbicacionInfo[j];
            
            if (estaElementoDentroDeContenedor(otroElemento, poolElemento)) {
                moverElemento(otroElemento.elementID, poolElemento.elementID);   
				cont++;				
				//Session.Output("âœ… El elemento:" + otroElemento.name + "se moviÃ³ dentro del pool: " + poolElemento.name)
            }
        }
		if(cont>0) Session.Output("âœ… Se movieron: " + cont + " elementos dentro del pool: " + poolElemento.name);
    }
	
}

/**
 * Mueve elementos a lanes
 */
function moverElementosALanes(lanesUbicacionInfo, otrosUbicacionInfo) {
    var i, j;
    
    for (i = 0; i < lanesUbicacionInfo.length; i++) {
        var laneElemento = lanesUbicacionInfo[i];
		var cont = 0;
        for (j = 0; j < otrosUbicacionInfo.length; j++) {
            var otroElemento = otrosUbicacionInfo[j];
            
            if (estaElementoDentroDeContenedor(otroElemento, laneElemento)) {
                moverElemento(otroElemento.elementID, laneElemento.elementID);                				
				cont++;
				//Session.Output("âœ… El elemento: " + otroElemento.name +" se moviÃ³ dentro del lane: " + laneElemento.name)				
            }
        }
		if(cont>0) Session.Output("âœ… Se movieron: " + cont + " elementos dentro del lane: " + laneElemento.name);
    }
	
}

/**
 * Verifica si un elemento estÃ¡ dentro de un contenedor
 */
function estaElementoDentroDeContenedor(elemento, contenedor) {
    return contenedor.top >= elemento.top && 
           contenedor.bottom <= elemento.bottom &&
           contenedor.right >= elemento.right && 
           contenedor.left <= elemento.left;
}

/**
 * Mueve un elemento estableciendo su padre
 */
function moverElemento(elementoID, padreID) {
    var elemento = Repository.GetElementByID(elementoID);
    elemento.ParentID = padreID;
    elemento.Update();
}

/**
 * Busca un objeto de diagrama por ID de elemento
 */
function EncuentraDiagramObjectPorElementId(diagramID, objectID) {
    var diagram = Repository.GetDiagramByID(diagramID);
    if (diagram == null) return null;
    
    var diagramObjects = diagram.DiagramObjects;
    for (var i = 0; i < diagramObjects.Count; i++) {
        var dobj = diagramObjects.GetAt(i);
        if (dobj.ElementID == objectID) {
            return dobj;
        }
    }
    return null;
}

/**
 * Ajusta el ancho de los lanes al de los pools
 */
function AjustaAnchoDeLinesAPools(lanesElemento, poolsElemento, diagramID, lanesElementos, index) {
    var diagramObject = EncuentraDiagramObjectPorElementId(diagramID, lanesElemento.elementID);
    
    if (lanesElemento.right != poolsElemento.right) {
        diagramObject.right = poolsElemento.right;
        diagramObject.Update();
        lanesElementos[index].right = poolsElemento.right;
        //Session.Output("âœ… El lane: " + lanesElemento.name + " se ajustÃ³ al final del pool: " + poolsElemento.name );
    }
}

/**
 * Hace que los lanes sean hijos de los pools
 */
function HacerLanesHijosDePools(lanesElementos, poolsElementos, diagramID) {
    var i, j;
    var cont = 0;
    if (poolsElementos == null || poolsElementos.length == 0) {
        Session.Output("âŒ ERROR: No existen pools");
        return;
    }
    
    if (lanesElementos == null || lanesElementos.length == 0) {
        Session.Output("âŒ ERROR: No existen lanes");
        return;
    }
    
    for (i = 0; i < poolsElementos.length; i++) {
        var poolElemento = poolsElementos[i];
        
        for (j = 0; j < lanesElementos.length; j++) {
            var laneElemento = lanesElementos[j];
            
            // Ajusta el ancho del lane al pool
            AjustaAnchoDeLinesAPools(laneElemento, poolElemento, diagramID, lanesElementos, j);
            
            // Mueve el lane dentro del pool
            if (estaElementoDentroDeContenedor(laneElemento, poolElemento)) {
                moverElemento(laneElemento.elementID, poolElemento.elementID); 
				cont++;				
				//Session.Output("âœ… El lane: " + laneElemento.name + " se moviÃ³ dentro del pool: " + poolElemento.name );
            } else {                
				Session.Output("âŒ El lane: " + laneElemento.name + " no se pudo mover dentro del pool: " + poolElemento.name +
				". Revise que el lane estÃ© completamente dentro del pool");
            }
        }
		Session.Output("âœ… Se ajustaron y movieron: " + cont + " lanes dentro del pool: " + poolElemento.name );
    }
}

/**
 * Obtiene informaciÃ³n de ubicaciÃ³n de elementos en el diagrama
 */
function ObtieneUbicacionDeElementos(elementos, diagramID) {
    var elementosInfo = [];
    var diagram = Repository.GetDiagramByID(diagramID);
    
    if (diagram == null) {
        Session.Output("Error: No se pudo obtener el diagrama con ID " + diagramID);
        return elementosInfo;
    }
    
    var diagramObjects = diagram.DiagramObjects;
    var i, j;
    
    for (i = 0; i < elementos.length; i++) {
        var elemento = elementos[i];
        
        for (j = 0; j < diagramObjects.Count; j++) {
            var diagramElemento = diagramObjects.GetAt(j);
            
            if (elemento.ElementID == diagramElemento.ElementID) {
                var elementoInfo = crearElementoInfo(elemento, diagramElemento);
                elementosInfo.push(elementoInfo);
                break; 
            }
        }
    }
    
    return elementosInfo;
}

/**
 * Crea objeto con informaciÃ³n del elemento
 */
function crearElementoInfo(elemento, diagramElemento) {
    return {
        elementID: elemento.ElementID,
        name: elemento.Name,
        left: diagramElemento.left,
        right: diagramElemento.right,
        top: diagramElemento.top,
        bottom: diagramElemento.bottom,
        width: diagramElemento.right - diagramElemento.left,
        height: diagramElemento.bottom - diagramElemento.top
    };
}

/**
 * Formatea mensajes con parÃ¡metros
 */
function formatMessage(template, params) {
    var result = template;
    var i;
    
    for (i = 0; i < params.length; i++) {
        result = result.replace("{" + i + "}", params[i]);
    }
    return result;
}

/**
 * Registra errores para depuraciÃ³n
 */
function logError(error) {
    Session.Output("Stack trace: " + (error.stack || "No disponible"));
    Session.Output("LÃ­nea: " + (error.line || "No disponible"));
}

OnProjectBrowserScript();
