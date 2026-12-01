!INC Arquesoft.Arquesoft-Lib
!INC Claro Datos.Arquesoft-constantes

/**
 * Datos-Lib
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * Descripción: Librería de backend con la lógica de negocio y utilitarios 
 * para el flujo de Claro Datos.
 */

/**
 * Clona un paquete dentro de un destino y opcionalmente lo renombra.
 */
function clonePackage(sourcePackage /* : EA.Package */, targetPackage /* : EA.Package */, newName /* : String */) {
  var clonedPackage = sourcePackage.Clone();
  clonedPackage.ParentID = targetPackage.PackageID;
  if (newName != null && newName !== "") {
    clonedPackage.Name = newName;
  }
  clonedPackage.Update();
  targetPackage.Packages.Refresh();
  return clonedPackage;
}

/**
 * Crea una épica nueva a partir de la plantilla en la carpeta de épicas en curso.
 */
function createNewEpic(newEpicName /* : String */) {
  var templateEpic = Repository.GetPackageByGuid(GUID_PAQUETE_PLANTILLA_EPICA);
  var targetRoot = Repository.GetPackageByGuid(GUID_PAQUETE_RAIZ_EPICAS_EN_CURSO);
  return clonePackage(templateEpic, targetRoot, newEpicName);
}

/**
 * Crea una fase nueva dentro de una épica a partir de la plantilla.
 */
function createNewPhase(epicPackage /* : EA.Package */, newPhaseName /* : String */) {
  var templatePhase = Repository.GetPackageByGuid(GUID_PAQUETE_PLANTILLA_FASE);
  return clonePackage(templatePhase, epicPackage, newPhaseName);
}

/**
 * Valida si un Código de Servicio puede ser documentado (que no tenga documentaciones abiertas).
 */
function validateDocumentableServiceCode(phasePackage /* : EA.Package */) {
  var catalogCsGuid = "";
  for (var i = 0; i < phasePackage.Element.TaggedValues.Count; i++) {
    var tag = phasePackage.Element.TaggedValues.GetAt(i);
    if (tag.Name === NOMBRE_TAG_CS_A_DOCUMENTAR) {
      catalogCsGuid = tag.Value;
      break;
    }
  }

  if (catalogCsGuid === "") return true; // Si no hay referencia, asumimos que se puede (es nuevo)

  // Buscar por SQL si existen documentaciones en curso para este código de catálogo
  var sql = "SELECT o.Object_ID, o.Name, p.Name as PhaseName, ep.Name as EpicName " +
            "FROM t_object o " +
            "INNER JOIN t_objectproperties tv ON tv.Object_ID = o.Object_ID " +
            "INNER JOIN t_package pkg ON pkg.Package_ID = o.Package_ID " +
            "INNER JOIN t_package p ON p.Package_ID = pkg.Parent_ID " + // Fase
            "INNER JOIN t_package ep ON ep.Package_ID = p.Parent_ID " + // Épica
            "WHERE o.Stereotype = 'Código de Servicio' " +
            "AND tv.Property = '" + NOMBRE_TAG_CS_DEL_CATALOGO + "' " +
            "AND tv.Value = '" + catalogCsGuid + "' " +
            "AND o.Status NOT IN ('" + ESTADO_PROYECTO_CERRADO_CON_EXITO + "', 'Productivo')";
  
  var queryResult = Repository.SQLQuery(sql);
  
  if (queryResult.indexOf("<Row>") > -1) {
    // Se encontró al menos un registro que impide la documentación
    var epicNameExtracted = queryResult.substring(queryResult.indexOf("<EpicName>") + 10, queryResult.indexOf("</EpicName>"));
    var phaseNameExtracted = queryResult.substring(queryResult.indexOf("<PhaseName>") + 11, queryResult.indexOf("</PhaseName>"));
    
    Session.Output("No se puede iniciar la documentación de este código de servicio, porque existe una documentación en curso que aún no está en estado 'Proyecto cerrado con éxito', dentro de la épica " + epicNameExtracted + " y la fase " + phaseNameExtracted);
    return false;
  }
  
  return true;
}

/**
 * Renombra el contenido de un código de servicio recursivamente agregando su nombre al final,
 * y cambia el autor de los paquetes y diagramas por el usuario actual.
 */
function renameServiceCodeContent(serviceCodePackage /* : EA.Package */) {
  var csName = serviceCodePackage.Name;
  var suffix = " - " + csName;
  var newAuthor = getUserFullName(); // Se obtiene el autor de la librería Arquesoft-Lib
  
  function renameRecursive(pkg) {
    // Renombrar paquetes hijos y actualizar autor
    for (var i = 0; i < pkg.Packages.Count; i++) {
      var childPkg = pkg.Packages.GetAt(i);

      // Los paquetes "master document" NO se renombran aquí: su nombre final
      // lo define adjustModelDocumentReferences según las reglas del cliente.
      var isMasterDocument = (childPkg.Element != null && childPkg.Element.Stereotype.toLowerCase() === "master document");

      if (!isMasterDocument) {
        childPkg.Name = childPkg.Name + suffix;
        childPkg.Update();
      }
      
      // En Enterprise Architect, el autor del paquete se guarda en su Element asociado
      if (childPkg.Element != null) {
          childPkg.Element.Author = newAuthor;
          childPkg.Element.Update();
      }
      
      renameRecursive(childPkg);
    }
    // Renombrar diagramas y actualizar autor
    for (var j = 0; j < pkg.Diagrams.Count; j++) {
      var diag = pkg.Diagrams.GetAt(j);
      diag.Name = diag.Name + suffix;
      diag.Author = newAuthor;
      diag.Update();
    }
  }
  
  renameRecursive(serviceCodePackage);
}

/**
 * Cambia de forma recursiva el autor de un paquete de código de servicio, 
 * sus subpaquetes y sus diagramas al usuario actual.
 */
function changeServiceCodeAuthor(serviceCodePackage /* : EA.Package */) {
  var newAuthor = getUserFullName();
  
  // Actualizar el autor del paquete principal
  if (serviceCodePackage.Element != null) {
      serviceCodePackage.Element.Author = newAuthor;
      serviceCodePackage.Element.Update();
  }
  
  function changeAuthorRecursive(pkg) {
    // Cambiar el autor en los paquetes hijos
    for (var i = 0; i < pkg.Packages.Count; i++) {
      var childPkg = pkg.Packages.GetAt(i);
      
      if (childPkg.Element != null) {
          childPkg.Element.Author = newAuthor;
          childPkg.Element.Update();
      }
      
      changeAuthorRecursive(childPkg);
    }
    
    // Cambiar el autor en los diagramas
    for (var j = 0; j < pkg.Diagrams.Count; j++) {
      var diag = pkg.Diagrams.GetAt(j);
      diag.Author = newAuthor;
      diag.Update();
    }
  }
  
  changeAuthorRecursive(serviceCodePackage);
}

/**
 * Marca un diagrama como "Freeze Visible" a partir de su Diagram_ID.
 * EA guarda esta opción en t_diagram.StyleEx con la llave "DLKO=1;" (justo antes de "SaveTag=");
 * cuando se desmarca, EA elimina la llave. Se escribe por SQL directo para que funcione aunque
 * el diagrama ya esté bloqueado por un grupo de seguridad.
 * Retorna true si el diagrama queda con Freeze Visible (o ya lo tenía), false si no existe.
 */
function freezeVisibleDiagramByID(diagramID /* : int */) /* : boolean */ {
  var diagram = Repository.GetDiagramByID(diagramID);
  if (diagram == null) return false;

  var styleEx = diagram.StyleEx;
  if (styleEx == null) styleEx = "";

  // Si ya tiene Freeze Visible no hay nada que hacer
  if (/(^|;)DLKO=1;/.test(styleEx)) return true;

  if (/(^|;)DLKO=[^;]*;/.test(styleEx)) {
    // Existe la llave con otro valor: se reemplaza
    styleEx = styleEx.replace(/(^|;)DLKO=[^;]*;/, "$1DLKO=1;");
  } else {
    // No existe la llave: se inserta antes de SaveTag (como lo hace EA) o al final
    var posSaveTag = styleEx.indexOf("SaveTag=");
    if (posSaveTag > -1) {
      styleEx = styleEx.substring(0, posSaveTag) + "DLKO=1;" + styleEx.substring(posSaveTag);
    } else {
      if (styleEx !== "" && styleEx.charAt(styleEx.length - 1) !== ";") styleEx += ";";
      styleEx += "DLKO=1;";
    }
  }

  // Es vital escapar comillas simples en la cadena StyleEx para evitar errores SQL
  var safeStyleEx = styleEx.replace(/'/g, "''");
  Repository.Execute("UPDATE t_diagram SET StyleEx = '" + safeStyleEx + "' WHERE Diagram_ID = " + diagramID);
  return true;
}

/**
 * Aplica "Freeze Visible" a todos los diagramas de un paquete y de toda su jerarquía,
 * incluyendo los diagramas que cuelgan de elementos (t_diagram.Package_ID los trae a todos).
 * Retorna la cantidad de diagramas que quedaron con Freeze Visible.
 */
function freezeVisiblePackageDiagrams(rootPackage /* : EA.Package */) /* : int */ {
  if (rootPackage == null) return 0;
  var frozenCount = 0;

  function freezeRecursive(pkg) {
    // Diagramas del paquete actual (directos y anidados en elementos)
    var xml = Repository.SQLQuery("SELECT Diagram_ID AS DiagID FROM t_diagram WHERE Package_ID = " + pkg.PackageID);
    var regex = /<DiagID>(\d+)<\/DiagID>/g;
    var match;
    while ((match = regex.exec(xml)) !== null) {
      if (freezeVisibleDiagramByID(parseInt(match[1], 10))) {
        frozenCount++;
      }
    }

    // Escalar jerárquicamente a los paquetes hijos
    for (var p = 0; p < pkg.Packages.Count; p++) {
      freezeRecursive(pkg.Packages.GetAt(p));
    }
  }

  freezeRecursive(rootPackage);
  return frozenCount;
}


/**
 * Ajusta referencias en elementos de tipo Model Document.
 * Busca dinámicamente el paquete referenciado; si es Épica, Fase o Código de Servicio, 
 * actualiza la referencia apuntando a la jerarquía actual.
 */
function adjustModelDocumentReferences(serviceCodePackage /* : EA.Package */) {
  var phasePackage = Repository.GetPackageByID(serviceCodePackage.ParentID);
  var epicPackage = Repository.GetPackageByID(phasePackage.ParentID);

  // 1. Nombres de la jerarquía en variables independientes
  var epicName = epicPackage.Name;
  var phaseName = phasePackage.Name;
  var serviceCodeName = serviceCodePackage.Name;

  var primerGuionBajo = serviceCodeName.indexOf("_");
  var numeroCodigo = primerGuionBajo > -1 ? serviceCodeName.substring(0, primerGuionBajo) : serviceCodeName;
  var textoCodigo = primerGuionBajo > -1 ? serviceCodeName.substring(primerGuionBajo + 1) : "";

  // Renombra un paquete "master document" según el estándar de nombres del cliente,
  // de acuerdo al texto que contenga su nombre actual.
  function renameMasterDocumentPackage(pkg) {
    var currentName = pkg.Name;

    if (currentName.indexOf("Presentación Comité Arquitectura") > -1) {
      pkg.Name = epicName + "-" + phaseName + "-" + serviceCodeName + "-Presentación Comité Arquitectura";
      pkg.Update();
    } else if (currentName.indexOf("Arquitectura y Diseño") > -1) {
      pkg.Name = serviceCodeName + "-Arquitectura y Diseño-" + textoCodigo;
      pkg.Update();
    } else if (currentName.indexOf("Manual Técnico y de Usuario") > -1) {
      pkg.Name = serviceCodeName + "-Manual Técnico y de Usuario-" + textoCodigo;
      pkg.Update();
    }
  }

  function processModelDocuments(pkg) {
    // 3-5. Si el paquete que se está analizando es un "master document",
    // se evalúa y aplica su renombrado especial.
    if (pkg.Element != null && pkg.Element.Stereotype.toLowerCase() === "master document") {
      renameMasterDocumentPackage(pkg);
    }

    // Ya no restringimos a que el paquete padre sea un "master document", 
    // buscamos directamente los elementos "model document" en toda la estructura.
    for (var i = 0; i < pkg.Elements.Count; i++) {
      var el = pkg.Elements.GetAt(i);
      
      if (el.Stereotype.toLowerCase() === "model document") {
        for (var a = 0; a < el.Attributes.Count; a++) {
          var attr = el.Attributes.GetAt(a);
          if (attr.ClassifierID > 0) {
            var refElem = Repository.GetElementByID(attr.ClassifierID);
            if (refElem && refElem.Type === "Package") {
              var refStereotype = refElem.Stereotype;
              var isUpdated = false;
              if (refStereotype === "Épica") {
                attr.Name = epicPackage.Name;
                attr.ClassifierID = epicPackage.Element.ElementID;
                isUpdated = true;
              } else if (refStereotype === "Fase") {
                attr.Name = phasePackage.Name;
                attr.ClassifierID = phasePackage.Element.ElementID;
                isUpdated = true;
              } else if (refStereotype === "Código de Servicio") {
                attr.Name = serviceCodePackage.Name;
                attr.ClassifierID = serviceCodePackage.Element.ElementID;
                isUpdated = true;
              }
              if (isUpdated) {
                attr.Update();
              }
            }
          }
        }
      }
    }
    
    // Búsqueda recursiva en sub-paquetes
    for (var j = 0; j < pkg.Packages.Count; j++) {
      processModelDocuments(pkg.Packages.GetAt(j));
    }
  }
  
  processModelDocuments(serviceCodePackage);
}

/**
 * Cambia el estado de un código de servicio (vía Tagged Value) y actualiza sus tags de auditoría y contador.
 */
function changeServiceCodeStatus(serviceCodePackage /* : EA.Package */, newState /* : String */, tagTime /* : String */, tagUser /* : String */, tagCounter /* : String */) {
  // 1. Actualizar el estado en el Tagged Value correspondiente
  updateTag(serviceCodePackage.Element, NOMBRE_TAG_ESTADO_CS, newState, "");
  
  // 2. Obtener fecha y usuario para auditoría
  var currentTime = DTFormatDate(new Date());
  var currentUser = getUserFullName();
  
  // 3. Actualizar los tags de auditoría (Tiempo y Usuario)
  if (tagTime && tagTime !== "") {
      updateTag(serviceCodePackage.Element, tagTime, currentTime, "");
  }
  if (tagUser && tagUser !== "") {
      updateTag(serviceCodePackage.Element, tagUser, currentUser, "");
  }
  
  // 4. Actualizar el tag de contador (C_) si se proporciona
  if (tagCounter && tagCounter !== "") {
      var currentVal = 0;
      
      // Buscar el tag actual en la colección de TaggedValues del elemento
      for (var i = 0; i < serviceCodePackage.Element.TaggedValues.Count; i++) {
          var tag = serviceCodePackage.Element.TaggedValues.GetAt(i);
          if (tag.Name === tagCounter) {
              if (tag.Value !== "") {
                  // Si tiene valor, lo interpretamos como base 10
                  currentVal = parseInt(tag.Value, 10);
              }
              break; // Rompemos el ciclo porque ya encontramos el tag
          }
      }
      
      // Sumar 1 al valor (ya sea el existente o 0) y guardarlo como string
      var newVal = currentVal + 1;
      updateTag(serviceCodePackage.Element, tagCounter, newVal.toString(), "");
  }
}

/**
 * Bloquea un paquete de EA y toda su jerarquía utilizando SQL directo.
 * Adaptado con formato estricto de Timestamp (SQL Server) y EntityType compatible con EA.
 */
function lockPackage(targetPackage /* : EA.Package */, securityGroupName /* : String */) {
  if (targetPackage == null || securityGroupName == "") return;

  // 1. Obtener el GroupID de la base de datos basado en el nombre del grupo
  var sqlGroup = "SELECT GroupID FROM t_secgroup WHERE GroupName = '" + securityGroupName + "'";
  var queryResult = Repository.SQLQuery(sqlGroup);
  var groupID = "";
  if (queryResult.indexOf("<Row><GroupID>") > -1) {
    groupID = queryResult.substring(queryResult.indexOf("<GroupID>") + 9, queryResult.indexOf("</GroupID>"));
  } else {
    return; // Si el grupo no existe, abortamos silenciosamente
  }

  // 2. Obtener identificadores de sesión actual
  var userGUID = Repository.GetCurrentLoginUser(true);

  // 3. Función interna unificada para aplicar el bloqueo (Upsert manual)
  function executeLockUpsert(entityGUID, entityType) {
    var checkSql = "SELECT EntityID FROM t_seclocks WHERE EntityID = '" + entityGUID + "'";
    var xmlCheck = Repository.SQLQuery(checkSql);
    var exists = xmlCheck.indexOf("<EntityID>") > -1;

    var sql = "";
    if (exists) {
      // Actualización para sobrescribir bloqueos previos
      sql = "UPDATE t_seclocks SET GroupID = '" + groupID + "', UserID = '" + userGUID + "' WHERE EntityID = '" + entityGUID + "'";
    } else {
      // Formateo estricto compatible con DATETIME de SQL Server (guiones en lugar de barras)
      var currentTimestamp = DTFormatDate(new Date()).replace(/\//g, "-");
      sql = "INSERT INTO t_seclocks (UserID, GroupID, EntityType, EntityID, Timestamp) VALUES ('" + userGUID + "', '" + groupID + "', '" + entityType + "', '" + entityGUID + "', '" + currentTimestamp + "')";
    }
    Repository.Execute(sql);
  }

  // 4. Procesamiento recursivo aprovechando las colecciones del Modelo de EA
  function lockRecursive(pkg) {
    // Los paquetes en la tabla t_seclocks se aseguran mediante su elemento asociado
    if (pkg.Element != null) {
      executeLockUpsert(pkg.Element.ElementGUID, "Element");
    }

    // Bloquear los diagramas del paquete actual
    for (var d = 0; d < pkg.Diagrams.Count; d++) {
      executeLockUpsert(pkg.Diagrams.GetAt(d).DiagramGUID, "Diagram");
    }

    // Bloquear los elementos internos del paquete actual
    for (var e = 0; e < pkg.Elements.Count; e++) {
      var el = pkg.Elements.GetAt(e);
      executeLockUpsert(el.ElementGUID, "Element");
      
      // Si el elemento tiene diagramas internos
      for (var ed = 0; ed < el.Diagrams.Count; ed++) {
        executeLockUpsert(el.Diagrams.GetAt(ed).DiagramGUID, "Diagram");
      }
    }

    // Escalar jerárquicamente a los paquetes hijos
    for (var p = 0; p < pkg.Packages.Count; p++) {
      lockRecursive(pkg.Packages.GetAt(p));
    }
  }

  // 5. Lanzar la recursión completa
  lockRecursive(targetPackage);

  // 6. Refrescar ancestro directo para forzar la aparición visual de los candados azules de grupo en EA
  if (targetPackage.ParentID > 0) {
    var parentPkg = Repository.GetPackageByID(targetPackage.ParentID);
    if (parentPkg != null) {
      parentPkg.Packages.Refresh();
    }
  }
}

/**
 * Obtiene o calcula el nombre del grupo de seguridad para el Código de Servicio.
 */
function getGroupNameForServiceCode(serviceCodePackage /* : EA.Package */) {
  var phasePackage = Repository.GetPackageByID(serviceCodePackage.ParentID);
  var epicPackage = Repository.GetPackageByID(phasePackage.ParentID);
  
  var groupName = "Y_" + epicPackage.Name + "_" + phasePackage.Name;
  if (groupName.length > 32) {
    groupName = groupName.substring(0, 32);
  }
  return groupName;
}

/**
 * Bloquea el código de servicio en documentación y asigna al usuario actual al nuevo grupo.
 * Corregido con el formato estricto de seguridad, Timestamp y EntityType de Enterprise Architect.
 */
function lockServiceCodeInDocumentation(serviceCodePackage /* : EA.Package */) {
  var phasePackage = Repository.GetPackageByID(serviceCodePackage.ParentID);
  var epicPackage = Repository.GetPackageByID(phasePackage.ParentID);
  var groupName = getGroupNameForServiceCode(serviceCodePackage);
  var groupGUID = getNewGUID();
  var userGUID = Repository.GetCurrentLoginUser(true);
  
  // 1. Crear grupo y asignar usuario mediante SQL (Estrategia 2)
  Repository.Execute("INSERT INTO t_secgroup (GroupID, GroupName, Description) VALUES ('" + groupGUID + "', '" + groupName + "', 'Grupo auto-generado para CS')");
  Repository.Execute("INSERT INTO t_secusergroup (UserID, GroupID) VALUES ('" + userGUID + "', '" + groupGUID + "')");
  // 2. Bloquear fase completa usando el método recursivo robusto
  lockPackage(phasePackage, groupName);
  
  // 3. Si la épica solo tiene 1 fase, aplicamos el bloqueo a nivel de elemento con la estrategia estricta de Upsert
  if (epicPackage.Packages.Count === 1 && epicPackage.Element != null) {
    var epicGUID = epicPackage.Element.ElementGUID;
    
    // Verificar si ya existe un bloqueo previo para la Épica
    var checkEpicSql = "SELECT EntityID FROM t_seclocks WHERE EntityID = '" + epicGUID + "'";
    var xmlEpicCheck = Repository.SQLQuery(checkEpicSql);
    var exists = xmlEpicCheck.indexOf("<EntityID>") > -1;
    
    var sql = "";
    if (exists) {
      // Si existía un bloqueo anterior (ej. de otro usuario o grupo), lo sobrescribimos con el nuevo grupo
      sql = "UPDATE t_seclocks SET GroupID = '" + groupGUID + "', UserID = '" + userGUID + "' WHERE EntityID = '" + epicGUID + "'";
    } else {
      // Formateo de fecha con guiones requerido por SQL Server (DATETIME corporativo)
      var currentTimestamp = DTFormatDate(new Date()).replace(/\//g, "-");
      
      // Los paquetes se aseguran en t_seclocks bajo el tipo 'Element' y su ElementGUID
      sql = "INSERT INTO t_seclocks (UserID, GroupID, EntityType, EntityID, Timestamp) VALUES ('" + userGUID + "', '" + groupGUID + "', 'Element', '" + epicGUID + "', '" + currentTimestamp + "')";
    }
    Repository.Execute(sql);
  }
}

/**
 * Busca un usuario por su nombre completo y lo agrega a un grupo de seguridad específico.
 * Valida que la relación no exista previamente antes de realizar el insert.
 */
function addUserByNameToGroup(userFullName /* : String */, groupName /* : String */) {
    if (!userFullName || !groupName) return;

    // 1. Obtener el UserID del usuario basado en la concatenación de su nombre y apellido
    var sqlUser = "SELECT UserID FROM t_secuser WHERE CONCAT(FirstName, ' ', Surname) = '" + userFullName + "'";
    var userRes = Repository.SQLQuery(sqlUser);
    var userGUID = "";
    
    if (userRes.indexOf("<UserID>") > -1) {
        userGUID = userRes.substring(userRes.indexOf("<UserID>") + 8, userRes.indexOf("</UserID>"));
    } else {
        Session.Output("  " + CHAR_CROSS + " Error: No se encontró un usuario con el nombre '" + userFullName + "'.");
        return; // Salimos si el usuario no existe
    }

    // 2. Obtener el GroupID basado en el nombre del grupo
    var sqlGroup = "SELECT GroupID FROM t_secgroup WHERE GroupName = '" + groupName + "'";
    var groupRes = Repository.SQLQuery(sqlGroup);
    var groupGUID = "";
    
    if (groupRes.indexOf("<GroupID>") > -1) {
        groupGUID = groupRes.substring(groupRes.indexOf("<GroupID>") + 9, groupRes.indexOf("</GroupID>"));
    } else {
        Session.Output("  " + CHAR_CROSS + " Error: No se encontró el grupo de seguridad '" + groupName + "'.");
        return; // Salimos si el grupo no existe
    }

    // 3. Validar si el usuario ya pertenece al grupo (en la tabla t_secusergroup)
    var sqlCheck = "SELECT UserID FROM t_secusergroup WHERE UserID = '" + userGUID + "' AND GroupID = '" + groupGUID + "'";
    var checkRes = Repository.SQLQuery(sqlCheck);
    
    // 4. Insertar la relación solo si no existe previamente
    if (checkRes.indexOf("<UserID>") === -1) {
        var sqlInsert = "INSERT INTO t_secusergroup (UserID, GroupID) VALUES ('" + userGUID + "', '" + groupGUID + "')";
        Repository.Execute(sqlInsert);
        // Opcional: Mensaje de éxito en la consola
         Session.Output("  Info: Usuario '" + userFullName + "' agregado exitosamente al grupo '" + groupName + "'.");
    }
}

/**
 * Busca todos los usuarios pertenecientes a un grupo origen y los agrega iterativamente a un grupo destino.
 */
function addUsersByGroupNameToGroup(sourceGroupName /* : String */, targetGroupName /* : String */) {
    if (!sourceGroupName || !targetGroupName) return;

    // 1. Consulta SQL para obtener los usuarios que pertenecen al grupo origen
    var sql = "SELECT u.FirstName, u.Surname FROM t_secuser u " +
              "INNER JOIN t_secusergroup ug ON u.UserID = ug.UserID " +
              "INNER JOIN t_secgroup g ON ug.GroupID = g.GroupID " +
              "WHERE g.GroupName = '" + sourceGroupName + "'";
              
    var result = Repository.SQLQuery(sql);
    
    // 2. Expresiones regulares para extraer todos los FirstName y Surname del XML devuelto
    var regexFirst = /<FirstName>(.*?)<\/FirstName>/g;
    var regexSur = /<Surname>(.*?)<\/Surname>/g;
    var matchFirst, matchSur;
    
    // 3. Iterar por cada usuario encontrado en el resultado XML
    while ((matchFirst = regexFirst.exec(result)) !== null) {
        matchSur = regexSur.exec(result);
        
        var fName = matchFirst[1] ? matchFirst[1] : "";
        var sName = (matchSur && matchSur[1]) ? matchSur[1] : "";
        
        var userFullName = fName + " " + sName;
        
        // 4. Llamar a la función iterativamente para agregar el usuario al grupo destino
        if (userFullName !== "") {
            addUserByNameToGroup(userFullName, targetGroupName);
        }
    }
}

/**
 * Setea el TAG indicando a qué código del catálogo oficial referencia.
 */
function createCatalogServiceCodeReference(serviceCodePackage /* : EA.Package */, catalogCsGuid /* : String */) {
  updateTag(serviceCodePackage.Element, NOMBRE_TAG_CS_DEL_CATALOGO, catalogCsGuid, "");
}

/**
 * Crea un nuevo código de servicio copiando la plantilla al paquete de la fase.
 */
function createNewServiceCode(phasePackage /* : EA.Package */, newServiceName /* : String */) {
  var templateCs = Repository.GetPackageByGuid(GUID_PAQUETE_PLANTILLA_CS);
  return clonePackage(templateCs, phasePackage, newServiceName);
}

/**
 * Guarda ajustes en la sección 'Notas' del tag.
 */
function saveAdjustments(serviceCodePackage /* : EA.Package */, tagName /* : String */, adjustmentsText /* : String */) {
  updateTag(serviceCodePackage.Element, tagName, "<memo>", adjustmentsText);
}

/**
 * Asigna automáticamente un arquitecto balanceando la carga.
 */
function autoAssignArchitect(serviceCodePackage /* : EA.Package */) {
  var archPackage = Repository.GetPackageByGuid(GUID_PAQUETE_ARQUITECTOS_DISPONIBLES);
  if (!archPackage || archPackage.Diagrams.Count === 0) return;
  
  var diagram = archPackage.Diagrams.GetAt(0);
  var candidates = [];

  for (var i = 0; i < diagram.DiagramObjects.Count; i++) {
    var dObj = diagram.DiagramObjects.GetAt(i);
    var el = Repository.GetElementByID(dObj.ElementID);
    
    if (el.Stereotype === TIPO_OBJETO_ARQUITECTO_DE_DATOS) {
      var stateTag = "", priority = 999;
      for (var t = 0; t < el.TaggedValues.Count; t++) {
        var tv = el.TaggedValues.GetAt(t);
        if (tv.Name === NOMBRE_TAG_ESTADO_ARQUITECTO_DATOS) stateTag = tv.Value;
        if (tv.Name === NOMBRE_TAG_PRIORIDAD_ARQUITECTO) priority = parseInt(tv.Value, 10);
      }
      
      if (stateTag === VALOR_ESTADO_ARQUITECTO_ACTIVO) {
        var fullName = el.Name;
        // Consulta SQL para verificar si el usuario existe en repositorio y tiene rol "Arquitecto de Datos"
        var sqlCheck = "SELECT u.UserID FROM t_secuser u INNER JOIN t_secusergroup ug ON u.UserID = ug.UserID INNER JOIN t_secgroup g ON g.GroupID = ug.GroupID WHERE CONCAT(u.FirstName, ' ', u.Surname) = '" + fullName + "' AND g.GroupName = '" + GRUPO_ARQUITECTO_DATOS + "'";
        var userCheckRes = Repository.SQLQuery(sqlCheck);
        
        if (userCheckRes.indexOf("<UserID>") > -1) {
          // SQL para contar cargas activas
          var sqlCount = "SELECT count(o.Object_ID) as Cnt FROM t_object o INNER JOIN t_objectproperties tv ON tv.Object_ID = o.Object_ID WHERE tv.Property = '" + NOMBRE_TAG_ARQUITECTO_ASIGNADO + "' AND tv.Value = '" + fullName + "' AND o.Status NOT IN ('" + ESTADO_PROYECTO_CERRADO_CON_EXITO + "', 'Productivo')";
          var countRes = Repository.SQLQuery(sqlCount);
          var currentLoad = 0;
          if (countRes.indexOf("<Cnt>") > -1) {
             currentLoad = parseInt(countRes.substring(countRes.indexOf("<Cnt>") + 5, countRes.indexOf("</Cnt>")), 10);
          }
          candidates.push({name: fullName, load: currentLoad, priority: priority});
        }
      }
    }
  }

  // Ordenar: 1. load (asc), 2. priority (asc), 3. name (asc)
  candidates.sort(function(a, b) {
    if (a.load !== b.load) return a.load - b.load;
    if (a.priority !== b.priority) return a.priority - b.priority;
    if (a.name < b.name) return -1;
    if (a.name > b.name) return 1;
    return 0;
  });

  if (candidates.length > 0) {
    // 1. Subir al paquete de la Fase (Padre del Código de Servicio)
    var phasePkg = Repository.GetPackageByID(serviceCodePackage.ParentID);
    
    // 2. Estampar el arquitecto en el elemento de la Fase
    if (phasePkg && phasePkg.Element) {
        updateTag(phasePkg.Element, NOMBRE_TAG_ARQUITECTO_ASIGNADO, candidates[0].name, "");
		return true;
    } else {
        Session.Output("  [ERROR] No se pudo encontrar el elemento de la Fase para asignar al arquitecto.");
    }
  }
  return false;
}

/**
 * Obtiene el nombre del arquitecto asignado leyendo el Tagged Value de la Fase,
 * la cual es el paquete padre del Código de Servicio.
 */
function getAssignedArchitectFromSC(serviceCodePackage /* : EA.Package */) /* : String */ {
    if (serviceCodePackage == null) return "";
    
    // 1. Subir al paquete de la Fase (Padre del Código de Servicio)
    var phasePackage = Repository.GetPackageByID(serviceCodePackage.ParentID);
    
    // 2. Validar que encontramos el paquete y su elemento asociado
    if (phasePackage != null && phasePackage.Element != null) {
        // Validar opcionalmente que efectivamente sea el estereotipo Fase
        if (phasePackage.Element.Stereotype === "Fase") {
            // 3. Retornar el valor del Tag utilizando la función auxiliar existente
            return getElementTagValue(phasePackage.Element, NOMBRE_TAG_ARQUITECTO_ASIGNADO);
        }
    }
    
    return "";
}

/**
 * Incrementa en 1 un tag que actúa como contador numérico.
 */
function incrementCounter(serviceCodePackage /* : EA.Package */, counterTagName /* : String */) {
  var el = serviceCodePackage.Element;
  var currentVal = 0;
  var tagFound = false;
  
  for (var i = 0; i < el.TaggedValues.Count; i++) {
    var tag = el.TaggedValues.GetAt(i);
    if (tag.Name === counterTagName) {
      if (tag.Value !== "") {
        currentVal = parseInt(tag.Value, 10);
      }
      tagFound = true;
      break;
    }
  }
  
  updateTag(el, counterTagName, (currentVal + 1).toString(), "");
}

/**
 * Valida si el tag de contador no ha excedido su máximo.
 */
function validateCount(serviceCodePackage /* : EA.Package */, counterTagName /* : String */, maxCount /* : int */) {
  var el = serviceCodePackage.Element;
  var currentVal = 0;
  for (var i = 0; i < el.TaggedValues.Count; i++) {
    var tag = el.TaggedValues.GetAt(i);
    if (tag.Name === counterTagName) {
      if (tag.Value !== "") currentVal = parseInt(tag.Value, 10);
      break;
    }
  }
  return currentVal < maxCount;
}

/**
 * Mueve un elemento para que sea hijo de otro elemento, actualizando DB recursivamente.
 */
function moveElementToParentElement(elementToMove /* : EA.Element */, finalParentElement /* : EA.Element */) {
  var parentID = finalParentElement.ElementID;
  var packageID = finalParentElement.PackageID;

  function moveRecursive(objID, newParent, newPkg) {
    Repository.Execute("UPDATE t_object SET ParentID = " + newParent + ", Package_ID = " + newPkg + " WHERE Object_ID = " + objID);
    Repository.Execute("UPDATE t_diagram SET Package_ID = " + newPkg + ", ParentID = " + objID + " WHERE ParentID = " + objID);
    
    // Obtener hijos
    var sqlChildren = "SELECT Object_ID FROM t_object WHERE ParentID = " + objID;
    var res = Repository.SQLQuery(sqlChildren);
    // Parse manual muy simple ya que EA XML retorna listas planas de filas
    var match, regex = /<Object_ID>(\d+)<\/Object_ID>/g;
    while ((match = regex.exec(res)) !== null) {
      moveRecursive(parseInt(match[1], 10), objID, newPkg);
    }
  }
  
  moveRecursive(elementToMove.ElementID, parentID, packageID);
}

/**
 * Mueve un elemento a un paquete raíz (ParentID = 0), actualizando DB recursivamente.
 */
function moveElementToParentPackage(elementToMove /* : EA.Element */, finalParentPackage /* : EA.Package */) {
  var packageID = finalParentPackage.PackageID;
  
  function moveRecursivePkg(objID, newParent, newPkg) {
    Repository.Execute("UPDATE t_object SET ParentID = " + newParent + ", Package_ID = " + newPkg + " WHERE Object_ID = " + objID);
    Repository.Execute("UPDATE t_diagram SET Package_ID = " + newPkg + ", ParentID = " + objID + " WHERE ParentID = " + objID);
    
    var sqlChildren = "SELECT Object_ID FROM t_object WHERE ParentID = " + objID;
    var res = Repository.SQLQuery(sqlChildren);
    var match, regex = /<Object_ID>(\d+)<\/Object_ID>/g;
    while ((match = regex.exec(res)) !== null) {
      moveRecursivePkg(parseInt(match[1], 10), objID, newPkg);
    }
  }

  moveRecursivePkg(elementToMove.ElementID, 0, packageID);
}

/**
 * Crea un CS oficial (Productivo) copiando tags.
 */
function createNewProductiveServiceCode(documentedCsPackage /* : EA.Package */) {
  var catalogRoot = Repository.GetPackageByGuid(GUID_PAQUETE_CATALOGO_OFICIAL_CS);
  
  var newPkg = catalogRoot.Packages.AddNew(documentedCsPackage.Name, "Package");
  newPkg.Update();
  
  // Cambiamos DB para que sea Stereotype 'Código de Servicio' y Object_Type = 'PackagingComponent' (NType=20)
  Repository.Execute("UPDATE t_object SET Object_Type = 'PackagingComponent', Stereotype = 'Código de Servicio', NType = 20 WHERE Object_ID = " + newPkg.Element.ElementID);
  
  // Refrescar objeto
  var csElem = Repository.GetElementByID(newPkg.Element.ElementID);
  
  // Tags a copiar
  var tagsToCopy = ["Hora ejecución", "Periodicidad Código de Servicio", "Herramienta Código de Servicio", "Criticidad Código de Servicio", "Dominio Código de Servicio", "Es regulatorio", "Ambiente Código de Servicio"];
  
  for (var i = 0; i < documentedCsPackage.Element.TaggedValues.Count; i++) {
    var tag = documentedCsPackage.Element.TaggedValues.GetAt(i);
    for (var j = 0; j < tagsToCopy.length; j++) {
      if (tag.Name === tagsToCopy[j]) {
        updateTag(csElem, tag.Name, tag.Value, tag.Notes);
      }
    }
  }
  
  updateTag(csElem, "Estado Código de Servicio", "Productivo", "");
  updateTag(csElem, "Es nuevo o modificado", "true", "");
  
  return newPkg;
}

/**
 * Valida si todas las fases de la épica están cerradas.
 */
function validateAllPhasesClosed(epicPackage /* : EA.Package */) {
  for (var i = 0; i < epicPackage.Packages.Count; i++) {
    var phasePkg = epicPackage.Packages.GetAt(i);
    for (var j = 0; j < phasePkg.Packages.Count; j++) {
      var csPkg = phasePkg.Packages.GetAt(j);
      
      if (csPkg.Element && csPkg.Element.Stereotype === "Código de Servicio") {
        // Obtener el estado real desde el Tagged Value
        var statusCS = getElementTagValue(csPkg.Element, NOMBRE_TAG_ESTADO_CS);
        
        if (statusCS !== ESTADO_PROYECTO_CERRADO_CON_EXITO) {
          return false;
        }
      }
    }
  }
  return true;
}
/**
 * Mueve la épica a la carpeta de cerradas del año actual.
 */
function moveEpicToClosed(epicPackage /* : EA.Package */) {
  var rootClosed = Repository.GetPackageByGuid(GUID_PAQUETE_RAIZ_EPICAS_CERRADAS);
  var currentYear = (new Date()).getFullYear().toString();
  var yearFolder = null;
  
  for (var i = 0; i < rootClosed.Packages.Count; i++) {
    var p = rootClosed.Packages.GetAt(i);
    if (p.Name === currentYear) {
      yearFolder = p;
      break;
    }
  }
  
  if (!yearFolder) {
    yearFolder = rootClosed.Packages.AddNew(currentYear, "Package");
    yearFolder.Update();
  }
  
  epicPackage.ParentID = yearFolder.PackageID;
  epicPackage.Update();
}

// ========================================================================================
// FUNCIONES DE INTEGRACIÓN AL CATÁLOGO
// ========================================================================================

/**
 * Función auxiliar para obtener el valor de un tag value de un elemento de forma rápida.
 */
function getElementTagValue(element /* : EA.Element */, tagName /* : String */) /* : String */ {
    if (element == null) return "";
    for (var i = 0; i < element.TaggedValues.Count; i++) {
        var tag = element.TaggedValues.GetAt(i);
        if (tag.Name === tagName) {
            return tag.Value;
        }
    }
    return "";
}

/**
 * Integra una Base de Datos ubicándola bajo el motor correspondiente.
 * Modificado para búsqueda recursiva en paquetes, validación estricta de tags
 * y validación para evitar duplicados en el motor destino.
 */
function integrateDatabase(dbElement /* : EA.Element */) {
    // 1. Obtener y validar tags de la Base de Datos que entra como parámetro
    var dbServer = getElementTagValue(dbElement, "Servidor");
    var dbIP     = getElementTagValue(dbElement, "IP");
    var dbPort   = getElementTagValue(dbElement, "Puerto");
    var dbType   = getElementTagValue(dbElement, "Tipo Base de Datos");

    // Validar que todos los campos requeridos estén diligenciados
    if (dbServer === "" || dbIP === "" || dbPort === "" || dbType === "") {
        Session.Output("  " + CHAR_CROSS + " Error: La base de datos '" + dbElement.Name + "' no tiene todos los tags requeridos diligenciados (Servidor, IP, Puerto, Tipo).");
        return;
    }

    var rootDbFolder = Repository.GetPackageByGuid(GUID_PAQUETE_BASES_DATOS);
    if (!rootDbFolder) return;

    // 2. Función recursiva para buscar el motor en paquetes (sin entrar a elementos hijos)
    function searchEngineRecursive(pkg) {
        // Buscar en los elementos directos del paquete actual
        for (var i = 0; i < pkg.Elements.Count; i++) {
            var el = pkg.Elements.GetAt(i);
            
            if (el.Stereotype === "Motor base de datos") {
                var engineIP   = getElementTagValue(el, "IP");
                var enginePort = getElementTagValue(el, "Puerto");
                var engineType = getElementTagValue(el, "Tipo motor base de datos");

                // 3. Comparar propiedades y tags (Motor base de datos == Base de Datos)
                if (el.Name === dbServer && 
                    engineIP === dbIP && 
                    enginePort === dbPort && 
                    engineType === dbType) {
                    
                    // --- NUEVA VALIDACIÓN: Verificar si la base de datos ya existe en el motor ---
                    var alreadyExists = false;
                    for (var k = 0; k < el.Elements.Count; k++) {
                        var childEl = el.Elements.GetAt(k);
                        if (childEl.Stereotype === "Base de Datos" && childEl.Name === dbElement.Name) {
                            alreadyExists = true;
                            break;
                        }
                    }

                    if (alreadyExists) {
                        // Si ya existe, reportamos el error y NO llamamos a moveElementToParentElement
                        Session.Output("  " + CHAR_CROSS + " Error: La base de datos '" + dbElement.Name + "' ya existe en el motor destino ('" + el.Name + "'). No se realizará la integración.");
                    } else {
                        // Si no existe, procedemos con la integración
                        moveElementToParentElement(dbElement, el);
                    }
                    
                    return true; // Detiene la búsqueda porque el motor fue encontrado
                }
            }
        }

        // Buscar recursivamente en los sub-paquetes
        for (var j = 0; j < pkg.Packages.Count; j++) {
            if (searchEngineRecursive(pkg.Packages.GetAt(j))) {
                return true; // Propagar el éxito hacia arriba para detener la búsqueda
            }
        }

        return false;
    }

    // 4. Lanzar la búsqueda recursiva desde la raíz de bases de datos
    var isIntegrated = searchEngineRecursive(rootDbFolder);

    // 5. Reportar error en la consola si el recorrido terminó sin éxito
    if (!isIntegrated) {
        Session.Output("  " + CHAR_CROSS + " Error: La base de datos '" + dbElement.Name + "' no pudo integrarse automáticamente porque no se encontró un motor compatible.");
        Session.Output("      Datos buscados -> Servidor: " + dbServer + " | IP: " + dbIP + " | Puerto: " + dbPort + " | Tipo: " + dbType);
		return false;
    }
	return true;
}

/**
 * Integra un Esquema ubicándolo bajo la Base de Datos correspondiente.
 * Busca recursivamente el Motor y la Base de Datos, previniendo duplicados.
 */
function integrateSchema(schemaElement /* : EA.Element */) {
    // 1. Obtener y validar tags del Esquema
    var engineName = getElementTagValue(schemaElement, "Motor base de datos");
    var dbName     = getElementTagValue(schemaElement, "Base de datos");
    
    if (engineName === "" || dbName === "") {
        Session.Output("  " + CHAR_CROSS + " Error: El esquema '" + schemaElement.Name + "' no tiene diligenciados los tags 'Motor base de datos' y/o 'Base de datos'.");
        return;
    }

    var rootDbFolder = Repository.GetPackageByGuid(GUID_PAQUETE_BASES_DATOS);
    if (!rootDbFolder) return;

    // 2. Función recursiva para buscar el motor y la base de datos
    function searchSchemaDestinationRecursive(pkg) {
        // Buscar en los elementos directos del paquete actual
        for (var i = 0; i < pkg.Elements.Count; i++) {
            var engineEl = pkg.Elements.GetAt(i);
            
            // Validar que sea Motor base de datos y su nombre coincida
            if (engineEl.Stereotype === "Motor base de datos" && engineEl.Name === engineName) {
                
                // 3. Iterar los hijos del motor buscando la Base de Datos
                for (var j = 0; j < engineEl.Elements.Count; j++) {
                    var dbEl = engineEl.Elements.GetAt(j);
                    
                    // Asegurando el spelling correcto: "Base de Datos"
                    if (dbEl.Stereotype === "Base de Datos" && dbEl.Name === dbName) {
                        
                        // 4. Validar si ya existe un Esquema con el mismo nombre
                        var alreadyExists = false;
                        for (var k = 0; k < dbEl.Elements.Count; k++) {
                            var childSchema = dbEl.Elements.GetAt(k);
                            if (childSchema.Stereotype === "Esquema" && childSchema.Name === schemaElement.Name) {
                                alreadyExists = true;
                                break;
                            }
                        }

                        if (alreadyExists) {
                            Session.Output("  " + CHAR_CROSS + " Error: El esquema '" + schemaElement.Name + "' ya existe en la Base de Datos destino ('" + dbName + "'). No se realizará la integración.");
                        } else {
                            moveElementToParentElement(schemaElement, dbEl);
                        }
                        
                        return true; // Detiene la búsqueda
                    }
                }
            }
        }

        // Buscar recursivamente en los sub-paquetes
        for (var p = 0; p < pkg.Packages.Count; p++) {
            if (searchSchemaDestinationRecursive(pkg.Packages.GetAt(p))) {
                return true; 
            }
        }

        return false;
    }

    // 5. Lanzar la búsqueda recursiva
    var isIntegrated = searchSchemaDestinationRecursive(rootDbFolder);

    // 6. Reportar error si no se encontró la ruta
    if (!isIntegrated) {
        Session.Output("  " + CHAR_CROSS + " Error: El esquema '" + schemaElement.Name + "' no pudo integrarse. No se encontró la ruta Motor: '" + engineName + "' -> Base de Datos: '" + dbName + "'.");
		return false;
    }
	return true;
}

/**
 * Integra una Tabla o Vista ubicándola bajo el Esquema (o Base de Datos) correspondiente.
 * Mapea el DBMS nativo con nuestro catálogo, busca recursivamente la ruta y previene duplicados.
 * Valida la obligatoriedad del esquema si la Base de Datos destino los utiliza.
 */
function integrateTableOrView(tableOrViewElement /* : EA.Element */) {
    // 1. Obtener valores nativos y tags
    var schemaName = getElementTagValue(tableOrViewElement, "Esquema");
    var dbName     = getElementTagValue(tableOrViewElement, "Base de datos");
    
    // El atributo "Database" en elementos de modelado de datos de EA se guarda en Gentype
    var dbmsNative = tableOrViewElement.Gentype; 
    
    if (dbmsNative === "" || dbName === "") {
        Session.Output("  " + CHAR_CROSS + " Error: La Tabla/Vista '" + tableOrViewElement.Name + "' no tiene definido el motor (Database) o el tag 'Base de datos'.");
        return;
    }

    // 2. Lógica de Mapeo (Database Nativo -> Tipo motor base de datos del catálogo)
    var expectedEngineTypes = [];
    if (dbmsNative === "MariaDB" || dbmsNative.toLowerCase() === "mysql") {
        expectedEngineTypes.push("MySQL");
    } else if (dbmsNative === "Oracle") {
        expectedEngineTypes.push("Oracle");
    } else if (dbmsNative === "PostgreSQL") {
        expectedEngineTypes.push("Yellowbrick");
        expectedEngineTypes.push("PostgreSQL");
    } else if (dbmsNative === "SQL Server 2000" || dbmsNative === "SQL Server 2005" || 
               dbmsNative === "SQL Server 2008" || dbmsNative === "SQL Server 2012" || 
               dbmsNative === "SQLServer7") {
        expectedEngineTypes.push("SQLServer");
    } else {
        // Fallback por si en el futuro agregan un valor que coincida exactamente
        expectedEngineTypes.push(dbmsNative);
    }

    var rootDbFolder = Repository.GetPackageByGuid(GUID_PAQUETE_BASES_DATOS);
    if (!rootDbFolder) return;

    // 3. Función recursiva para la búsqueda jerárquica
    function searchDestinationRecursive(pkg) {
        for (var i = 0; i < pkg.Elements.Count; i++) {
            var engineEl = pkg.Elements.GetAt(i);
            
            if (engineEl.Stereotype === "Motor base de datos") {
                var engineTypeTag = getElementTagValue(engineEl, "Tipo motor base de datos");
                
                // Verificar si el motor actual coincide con los mapeos permitidos
                var isEngineMatch = false;
                for (var e = 0; e < expectedEngineTypes.length; e++) {
                    if (engineTypeTag === expectedEngineTypes[e]) {
                        isEngineMatch = true;
                        break;
                    }
                }

                if (isEngineMatch) {
                    // Iterar hijos buscando la Base de Datos
                    for (var j = 0; j < engineEl.Elements.Count; j++) {
                        var dbEl = engineEl.Elements.GetAt(j);
                        
                        if (dbEl.Stereotype === "Base de Datos" && dbEl.Name === dbName) {
                            
                            // --- CASO A: TIENE ESQUEMA DEFINIDO ---
                            if (schemaName !== "") {
                                var schemaFound = false;
                                for (var k = 0; k < dbEl.Elements.Count; k++) {
                                    var schemaEl = dbEl.Elements.GetAt(k);
                                    
                                    if (schemaEl.Stereotype === "Esquema" && schemaEl.Name === schemaName) {
                                        schemaFound = true;
                                        
                                        // Validar duplicados dentro del Esquema
                                        var alreadyExistsInSchema = false;
                                        for (var m = 0; m < schemaEl.Elements.Count; m++) {
                                            var childEl = schemaEl.Elements.GetAt(m);
                                            if ((childEl.Stereotype === "Tabla" || childEl.Stereotype === "Vista") && childEl.Name === tableOrViewElement.Name) {
                                                alreadyExistsInSchema = true;
                                                break;
                                            }
                                        }
                                        
                                        if (alreadyExistsInSchema) {
                                            Session.Output("  " + CHAR_CROSS + " Error: La Tabla/Vista '" + tableOrViewElement.Name + "' ya existe en el Esquema '" + schemaName + "'. No se integrará.");
                                        } else {
                                            moveElementToParentElement(tableOrViewElement, schemaEl);
                                        }
                                        return true; // Finaliza porque hallamos el esquema
                                    }
                                }
                                
                                if (!schemaFound) {
                                    Session.Output("  " + CHAR_CROSS + " Error: No se encontró el Esquema '" + schemaName + "' dentro de la Base de Datos '" + dbName + "'.");
                                    return true; // Encontramos la DB pero no el esquema, detenemos la búsqueda
                                }

                            // --- CASO B: NO TIENE ESQUEMA DEFINIDO ---
                            } else {
                                // Validar si la BD ya tiene esquemas y revisar duplicados al mismo tiempo
                                var dbHasSchemas = false;
                                var alreadyExistsInDB = false;
                                
                                for (var n = 0; n < dbEl.Elements.Count; n++) {
                                    var childDbEl = dbEl.Elements.GetAt(n);
                                    if (childDbEl.Stereotype === "Esquema") {
                                        dbHasSchemas = true;
                                    } else if ((childDbEl.Stereotype === "Tabla" || childDbEl.Stereotype === "Vista") && childDbEl.Name === tableOrViewElement.Name) {
                                        alreadyExistsInDB = true;
                                    }
                                }
                                
                                if (dbHasSchemas) {
                                    Session.Output("  " + CHAR_CROSS + " Error: La Base de Datos '" + dbName + "' contiene esquemas estructurados. Debe especificar el tag 'Esquema' en la Tabla/Vista '" + tableOrViewElement.Name + "' para poder integrarla.");
                                } else if (alreadyExistsInDB) {
                                    Session.Output("  " + CHAR_CROSS + " Error: La Tabla/Vista '" + tableOrViewElement.Name + "' ya existe directamente en la Base de Datos '" + dbName + "'. No se integrará.");
                                } else {
                                    moveElementToParentElement(tableOrViewElement, dbEl);
                                }
                                return true; // Finaliza la integración
                            }
                        }
                    }
                }
            }
        }

        // Buscar recursivamente en los sub-paquetes
        for (var p = 0; p < pkg.Packages.Count; p++) {
            if (searchDestinationRecursive(pkg.Packages.GetAt(p))) {
                return true; 
            }
        }

        return false;
    }

    // 4. Lanzar la búsqueda recursiva
    var isIntegrated = searchDestinationRecursive(rootDbFolder);

    // 5. Reportar error si no se encontró la ruta
    if (!isIntegrated) {
        Session.Output("  " + CHAR_CROSS + " Error: La Tabla/Vista '" + tableOrViewElement.Name + "' no pudo integrarse. No se encontró la ruta DBMS nativo: '" + dbmsNative + "' -> Base de Datos: '" + dbName + "'.");
		return false;
    }
	return true;
}

/**
 * Integra una Ruta ubicándola bajo un SFTP o una Unidad específica.
 * Busca recursivamente el SFTP, valida la existencia de la Unidad (si aplica) 
 * y previene duplicados en el destino.
 */
function integrateRoutes(routeElement /* : EA.Element */) {
    // 1. Obtener y validar tags de la Ruta
    var serverName = getElementTagValue(routeElement, "Servidor");
    var unitName   = getElementTagValue(routeElement, "Unidad");

    if (serverName === "") {
        Session.Output("  " + CHAR_CROSS + " Error: La Ruta '" + routeElement.Name + "' no tiene el tag 'Servidor' diligenciado.");
        return;
    }

    var rootFolder = Repository.GetPackageByGuid(GUID_PAQUETE_CATALOGO_ARCHIVOS);
    if (!rootFolder) return;

    // 2. Función recursiva para buscar el SFTP
    function searchSFTP(pkg) {
        for (var i = 0; i < pkg.Elements.Count; i++) {
            var sftpEl = pkg.Elements.GetAt(i);
            
            if (sftpEl.Stereotype === "SFTP" && sftpEl.Name === serverName) {
                
                // --- CASO A: TIENE UNIDAD DEFINIDA ---
                if (unitName !== "") {
                    var unitFound = false;
                    for (var j = 0; j < sftpEl.Elements.Count; j++) {
                        var unitEl = sftpEl.Elements.GetAt(j);
                        
                        if (unitEl.Stereotype === "Unidad" && unitEl.Name === unitName) {
                            unitFound = true;
                            
                            // Validar duplicados dentro de la Unidad
                            var alreadyExistsInUnit = false;
                            for (var k = 0; k < unitEl.Elements.Count; k++) {
                                var childRoute = unitEl.Elements.GetAt(k);
                                if (childRoute.Stereotype === "Ruta" && childRoute.Name === routeElement.Name) {
                                    alreadyExistsInUnit = true;
                                    break;
                                }
                            }
                            
                            if (alreadyExistsInUnit) {
                                Session.Output("  " + CHAR_CROSS + " Error: La Ruta '" + routeElement.Name + "' ya existe en la Unidad '" + unitName + "'. No se integrará.");
                            } else {
                                moveElementToParentElement(routeElement, unitEl);
                            }
                            return true; // Se encontró la Unidad, termina búsqueda
                        }
                    }
                    
                    if (!unitFound) {
                        Session.Output("  " + CHAR_CROSS + " Error: No se encontró la Unidad '" + unitName + "' dentro del SFTP '" + serverName + "'.");
                        return true; // Detenemos la búsqueda
                    }

                // --- CASO B: NO TIENE UNIDAD DEFINIDA ---
                } else {
                    // Validar si el SFTP ya tiene Unidades estructuradas y revisar duplicados a la vez
                    var sftpHasUnits = false;
                    var alreadyExistsInSFTP = false;
                    
                    for (var m = 0; m < sftpEl.Elements.Count; m++) {
                        var childEl = sftpEl.Elements.GetAt(m);
                        if (childEl.Stereotype === "Unidad") {
                            sftpHasUnits = true;
                        } else if (childEl.Stereotype === "Ruta" && childEl.Name === routeElement.Name) {
                            alreadyExistsInSFTP = true;
                        }
                    }
                    
                    if (sftpHasUnits) {
                        Session.Output("  " + CHAR_CROSS + " Error: El SFTP '" + serverName + "' contiene Unidades estructuradas. Debe especificar el tag 'Unidad' en la Ruta '" + routeElement.Name + "' para poder integrarla.");
                    } else if (alreadyExistsInSFTP) {
                        Session.Output("  " + CHAR_CROSS + " Error: La Ruta '" + routeElement.Name + "' ya existe directamente en el SFTP '" + serverName + "'. No se integrará.");
                    } else {
                        moveElementToParentElement(routeElement, sftpEl);
                    }
                    return true; // Finaliza la integración
                }
            }
        }

        // Buscar recursivamente en los sub-paquetes
        for (var p = 0; p < pkg.Packages.Count; p++) {
            if (searchSFTP(pkg.Packages.GetAt(p))) {
                return true; 
            }
        }

        return false;
    }

    // 3. Lanzar la búsqueda recursiva
    var isIntegrated = searchSFTP(rootFolder);

    // 4. Reportar error si no se encontró el SFTP
    if (!isIntegrated) {
        Session.Output("  " + CHAR_CROSS + " Error: No se encontró un SFTP llamado '" + serverName + "' en el catálogo para integrar la Ruta '" + routeElement.Name + "'.");
		return false;
    }
	return true;
}

/**
 * Integra un Archivo ubicándolo estrictamente bajo una Ruta existente.
 * Valida la existencia previa de la estructura SFTP -> [Unidad] -> Ruta.
 */
function integrateFiles(fileElement /* : EA.Element */) {
    // 1. Obtener y validar tags del Archivo
    var targetServer = getElementTagValue(fileElement, "Servidor destino");
    var serverUnit   = getElementTagValue(fileElement, "Unidad servidor");
    var serverRoute  = getElementTagValue(fileElement, "Ruta servidor");

    if (targetServer === "" || serverRoute === "") {
        Session.Output("  " + CHAR_CROSS + " Error: El Archivo '" + fileElement.Name + "' no tiene diligenciados los tags 'Servidor destino' y/o 'Ruta servidor'.");
        return;
    }

    var rootFolder = Repository.GetPackageByGuid(GUID_PAQUETE_CATALOGO_ARCHIVOS);
    if (!rootFolder) return;

    // 2. Función recursiva para buscar la ubicación exacta
    function searchRouteForFile(pkg) {
        for (var i = 0; i < pkg.Elements.Count; i++) {
            var sftpEl = pkg.Elements.GetAt(i);
            
            if (sftpEl.Stereotype === "SFTP" && sftpEl.Name === targetServer) {
                
                // --- CASO A: TIENE UNIDAD DEFINIDA ---
                if (serverUnit !== "") {
                    var unitFound = false;
                    for (var j = 0; j < sftpEl.Elements.Count; j++) {
                        var unitEl = sftpEl.Elements.GetAt(j);
                        
                        if (unitEl.Stereotype === "Unidad" && unitEl.Name === serverUnit) {
                            unitFound = true;
                            
                            // Buscar la Ruta dentro de la Unidad
                            var routeFound = false;
                            for (var k = 0; k < unitEl.Elements.Count; k++) {
                                var routeEl = unitEl.Elements.GetAt(k);
                                
                                if (routeEl.Stereotype === "Ruta" && routeEl.Name === serverRoute) {
                                    routeFound = true;
                                    
                                    // Validar duplicados de archivo
                                    var alreadyExists = false;
                                    for (var m = 0; m < routeEl.Elements.Count; m++) {
                                        var childFile = routeEl.Elements.GetAt(m);
                                        if (childFile.Stereotype === "Archivo" && childFile.Name === fileElement.Name) {
                                            alreadyExists = true;
                                            break;
                                        }
                                    }
                                    
                                    if (alreadyExists) {
                                        Session.Output("  " + CHAR_CROSS + " Error: El Archivo '" + fileElement.Name + "' ya existe en la Ruta '" + serverRoute + "'. No se integrará.");
                                    } else {
                                        moveElementToParentElement(fileElement, routeEl);
                                    }
                                    return true; // Encontramos la ruta, finalizamos
                                }
                            }
                            
                            if (!routeFound) {
                                Session.Output("  " + CHAR_CROSS + " Error: No se encontró la Ruta '" + serverRoute + "' dentro de la Unidad '" + serverUnit + "'.");
                                return true;
                            }
                        }
                    }
                    
                    if (!unitFound) {
                        Session.Output("  " + CHAR_CROSS + " Error: No se encontró la Unidad '" + serverUnit + "' dentro del SFTP '" + targetServer + "'.");
                        return true;
                    }

                // --- CASO B: NO TIENE UNIDAD DEFINIDA ---
                } else {
                    // Validar si el SFTP ya tiene Unidades estructuradas
                    var sftpHasUnits = false;
                    for (var n = 0; n < sftpEl.Elements.Count; n++) {
                        var childEl = sftpEl.Elements.GetAt(n);
                        if (childEl.Stereotype === "Unidad") {
                            sftpHasUnits = true;
                            break;
                        }
                    }
                    
                    if (sftpHasUnits) {
                        Session.Output("  " + CHAR_CROSS + " Error: El SFTP '" + targetServer + "' contiene Unidades estructuradas. Debe especificar el tag 'Unidad servidor' para el Archivo '" + fileElement.Name + "'.");
                        return true;
                    } else {
                        // Buscar la Ruta directamente debajo del SFTP
                        var routeFoundDirect = false;
                        for (var r = 0; r < sftpEl.Elements.Count; r++) {
                            var routeDirect = sftpEl.Elements.GetAt(r);
                            
                            if (routeDirect.Stereotype === "Ruta" && routeDirect.Name === serverRoute) {
                                routeFoundDirect = true;
                                
                                // Validar duplicados
                                var alreadyExistsDirect = false;
                                for (var x = 0; x < routeDirect.Elements.Count; x++) {
                                    var childX = routeDirect.Elements.GetAt(x);
                                    if (childX.Stereotype === "Archivo" && childX.Name === fileElement.Name) {
                                        alreadyExistsDirect = true;
                                        break;
                                    }
                                }
                                
                                if (alreadyExistsDirect) {
                                    Session.Output("  " + CHAR_CROSS + " Error: El Archivo '" + fileElement.Name + "' ya existe en la Ruta '" + serverRoute + "'. No se integrará.");
                                } else {
                                    moveElementToParentElement(fileElement, routeDirect);
                                }
                                return true;
                            }
                        }
                        
                        if (!routeFoundDirect) {
                            Session.Output("  " + CHAR_CROSS + " Error: No se encontró la Ruta '" + serverRoute + "' directamente en el SFTP '" + targetServer + "'.");
                            return true;
                        }
                    }
                }
            }
        }

        // Buscar recursivamente en los sub-paquetes
        for (var p = 0; p < pkg.Packages.Count; p++) {
            if (searchRouteForFile(pkg.Packages.GetAt(p))) {
                return true; 
            }
        }

        return false;
    }

    // 3. Lanzar la búsqueda recursiva
    var isIntegrated = searchRouteForFile(rootFolder);

    // 4. Reportar error si no se encontró el SFTP base
    if (!isIntegrated) {
        Session.Output("  " + CHAR_CROSS + " Error: No se encontró un SFTP llamado '" + targetServer + "' en el catálogo para integrar el Archivo '" + fileElement.Name + "'.");
		return false;
    }
	return true;
}
/**
 * Integra una Variable SISNOT moviéndola a la carpeta correspondiente.
 * Valida que no exista previamente una Variable SISNOT con el mismo nombre en el destino.
 */
function integrateSisnotVariable(sisnotElement /* : EA.Element */) {
    var rootSisnot = Repository.GetPackageByGuid(GUID_PAQUETE_VARIABLES_SISNOT);
    if (!rootSisnot) return;

    // Validar duplicados en el paquete destino
    var alreadyExists = false;
    for (var i = 0; i < rootSisnot.Elements.Count; i++) {
        var existingEl = rootSisnot.Elements.GetAt(i);
        
        if (existingEl.Stereotype === "Variable SISNOT" && existingEl.Name === sisnotElement.Name) {
            alreadyExists = true;
            break;
        }
    }

    // Reportar error o proceder con el movimiento
    if (alreadyExists) {
        Session.Output("  " + CHAR_CROSS + " Error: La Variable SISNOT '" + sisnotElement.Name + "' ya existe en el catálogo destino. No se integrará.");
		return false;
    } else {
        moveElementToParentPackage(sisnotElement, rootSisnot);
		return true;
    }
}

/**
 * Integra un ANS moviéndolo a la carpeta correspondiente.
 * Valida que no exista previamente un ANS con el mismo nombre en el destino.
 */
function integrateANS(ansElement /* : EA.Element */) {
    var rootANS = Repository.GetPackageByGuid(GUID_PAQUETE_CATALOGO_ANS);
    if (!rootANS) return;

    // Validar duplicados en el paquete destino
    var alreadyExists = false;
    for (var i = 0; i < rootANS.Elements.Count; i++) {
        var existingEl = rootANS.Elements.GetAt(i);
        
        if (existingEl.Stereotype === "ANS" && existingEl.Name === ansElement.Name) {
            alreadyExists = true;
            break;
        }
    }

    // Reportar error o proceder con el movimiento
    if (alreadyExists) {
        Session.Output("  " + CHAR_CROSS + " Error: El ANS '" + ansElement.Name + "' ya existe en el catálogo destino. No se integrará.");
		return false;
    } else {
        moveElementToParentPackage(ansElement, rootANS);
		return true;
    }
}

/**
 * Integra un Job o Job de Extracción a su carpeta respectiva dependiendo de su estereotipo.
 * Valida que no exista previamente un elemento con el mismo nombre y estereotipo en el destino.
 */
function integrateJobs(jobElement /* : EA.Element */) {
    var targetGuid = "";

    // 1. Determinar el paquete destino según el estereotipo
    if (jobElement.Stereotype === "Job") {
        targetGuid = GUID_PAQUETE_JOBS;
    } else if (jobElement.Stereotype === "Job extracción") {
        targetGuid = GUID_PAQUETE_JOBS_EXTRACCION;
    } else {
        // Si por alguna razón llega un elemento que no es Job, sale de la función
        return; 
    }

    var targetPkg = Repository.GetPackageByGuid(targetGuid);
    if (!targetPkg) return;

    // 2. Validar duplicados en el paquete destino
    var alreadyExists = false;
    for (var i = 0; i < targetPkg.Elements.Count; i++) {
        var existingEl = targetPkg.Elements.GetAt(i);
        
        if (existingEl.Stereotype === jobElement.Stereotype && existingEl.Name === jobElement.Name) {
            alreadyExists = true;
            break;
        }
    }

    // 3. Reportar error o proceder con el movimiento
    if (alreadyExists) {
        Session.Output("  " + CHAR_CROSS + " Error: El " + jobElement.Stereotype + " '" + jobElement.Name + "' ya existe en el catálogo destino. No se integrará.");
		return false;
    } else {
        moveElementToParentPackage(jobElement, targetPkg);
		return true;
    }
}

/**
 * Valida si un paquete (currentPackage) se encuentra en cualquier nivel 
 * por debajo de un paquete raíz (rootPackage).
 */
function isPackageUnderRoot(currentPackage /* : EA.Package */, rootPackage /* : EA.Package */) /* : boolean */ {
    if (currentPackage == null || rootPackage == null) {
        return false;
    }
    
    var currentParentID = currentPackage.ParentID;
    
    // Escalar hacia arriba en la jerarquía hasta llegar a un paquete raíz (ParentID = 0)
    while (currentParentID !== 0) {
        if (currentParentID === rootPackage.PackageID) {
            return true;
        }
        var parentPkg = Repository.GetPackageByID(currentParentID);
        if (parentPkg == null) {
            break;
        }
        currentParentID = parentPkg.ParentID;
    }
    
    return false;
}

/**
 * Valida si un usuario (buscado por su "Nombre Apellido") pertenece a un grupo de seguridad específico.
 * Se hace el cruce en memoria para ser compatible con cualquier motor de base de datos.
 */
function isUserFullNameInGroup(userFullName /* : String */, groupName /* : String */) /* : boolean */ {
    if (!userFullName || !groupName) return false;
    
    var sql = "SELECT u.FirstName, u.Surname FROM t_secuser u " +
              "INNER JOIN t_secusergroup ug ON u.UserID = ug.UserID " +
              "INNER JOIN t_secgroup g ON ug.GroupID = g.GroupID " +
              "WHERE g.GroupName = '" + groupName + "'";
              
    var result = Repository.SQLQuery(sql);
    
    // Limpiamos el nombre buscado para la comparación (todo minúsculas y sin espacios extra)
    var targetName = userFullName.toLowerCase().replace(/\s+/g, ' ').trim();
    
    // Expresión regular para extraer todos los FirstName y Surname del XML de EA
    var regexFirst = /<FirstName>(.*?)<\/FirstName>/g;
    var regexSur = /<Surname>(.*?)<\/Surname>/g;
    var matchFirst, matchSur;
    
    while ((matchFirst = regexFirst.exec(result)) !== null) {
        matchSur = regexSur.exec(result);
        var fName = matchFirst[1] ? matchFirst[1] : "";
        var sName = (matchSur && matchSur[1]) ? matchSur[1] : "";
        
        var currentFullName = (fName + " " + sName).toLowerCase().replace(/\s+/g, ' ').trim();
        
        if (currentFullName === targetName) {
            return true;
        }
    }
    
    return false;
}

/**
 * Busca en el repositorio todos los elementos con estereotipo 'ANS' 
 * y formato de nombre 'ANS-X'. Retorna el siguiente número entero disponible.
 * 
 * @returns {number} El siguiente valor (Max + 1). Retorna 1 si no encuentra ninguno.
 */
function getNextANSNumber()
{
    // 1. Consulta SQL para buscar en la tabla t_object (donde se guardan los elementos)
    // Buscamos transversalmente cualquier elemento que sea 'ANS' y empiece por 'ANS-'
    var sqlQuery = "SELECT Name FROM t_object WHERE Stereotype = 'ANS' AND Name LIKE 'ANS-%'";
    
    // Ejecutamos la consulta. EA devuelve un string en formato XML
    var xmlResult = Repository.SQLQuery(sqlQuery);
    
    // 2. Cargamos el resultado en un objeto DOM para procesar el XML
    var dom = new ActiveXObject("MSXML2.DOMDocument");
    dom.async = false;
    dom.loadXML(xmlResult);
    
    // Buscamos todos los nodos <Name> dentro del XML resultante
    var nameNodes = dom.selectNodes("//Row/Name");
    
    var maxNumber = 0;
    
    // Expresión regular para asegurar que el formato sea estrictamente "ANS-" seguido de números
    var regex = /^ANS-(\d+)$/i; 
    
    // 3. Iteramos por todos los resultados
    for (var i = 0; i < nameNodes.length; i++)
    {
        var elementName = nameNodes.item(i).text;
        
        // Comprobamos si el nombre coincide con el patrón
        var match = regex.exec(elementName);
        
        if (match !== null)
        {
            // match[1] contiene la parte numérica (el grupo capturado por \d+)
            var currentNumber = parseInt(match[1], 10);
            
            // Evaluamos si es el mayor número encontrado hasta ahora
            if (!isNaN(currentNumber) && currentNumber > maxNumber)
            {
                maxNumber = currentNumber;
            }
        }
    }
    
    // 4. Retornamos el máximo encontrado + 1
    return maxNumber + 1;
}

// ==============================================================================
// ESTRUCTURA Y NOMBRADO DE LOS ANS DEL CÓDIGO DE SERVICIO
// Cada ANS vive en su propio subpaquete (con un diagrama del mismo nombre) dentro
// de la carpeta 'ANS - <código>'. El nombre de ese subpaquete es el nombre del
// documento PDF que se genera con F8, según el estándar de Claro:
//   ANS-<número>-<Épica>-<Fase>-<Código de servicio>-<Nombre del ANS (Alias)>
// ==============================================================================

/**
 * Quita espacios al inicio y al final de un texto (null/undefined -> "").
 */
function ansTrimText(text /* : String */) /* : String */ {
  if (text === null || text === undefined) return "";
  return text.toString().replace(/^\s+|\s+$/g, "");
}

/**
 * Busca hacia arriba el paquete 'Código de Servicio' que contiene al paquete dado.
 * Retorna null si el paquete no está dentro de un código de servicio.
 */
function getServiceCodeAncestor(pkg /* : EA.Package */) /* : EA.Package */ {
  var current = pkg;
  while (current != null) {
    if (current.Element != null && current.Element.Stereotype === "Código de Servicio") {
      return current;
    }
    if (current.ParentID === 0) return null;
    current = Repository.GetPackageByID(current.ParentID);
  }
  return null;
}

/**
 * Devuelve los nombres de la jerarquía del código de servicio (Épica / Fase / Código),
 * con la misma lógica de adjustModelDocumentReferences.
 */
function getANSHierarchyNames(serviceCodePackage /* : EA.Package */) {
  var phasePackage = Repository.GetPackageByID(serviceCodePackage.ParentID);
  var epicPackage = Repository.GetPackageByID(phasePackage.ParentID);
  return {
    epicName: epicPackage.Name,
    phaseName: phasePackage.Name,
    serviceCodeName: serviceCodePackage.Name
  };
}

/**
 * Arma el nombre estándar del subpaquete (y del diagrama) de un ANS.
 * Si no se conoce el número usa ANS_NUMERO_PENDIENTE; si no hay nombre usa ANS_NOMBRE_PENDIENTE.
 */
function buildANSPackageName(ansNumber /* : String */, hierarchy /* : Object */, ansName /* : String */) /* : String */ {
  var numberPart = ansTrimText(ansNumber) === "" ? ANS_NUMERO_PENDIENTE : ansTrimText(ansNumber);
  var namePart = ansTrimText(ansName) === "" ? ANS_NOMBRE_PENDIENTE : ansTrimText(ansName);
  return ANS_PREFIJO_PAQUETE + numberPart + "-" + hierarchy.epicName + "-" + hierarchy.phaseName + "-" +
         hierarchy.serviceCodeName + "-" + namePart;
}

/**
 * Extrae el número de un nombre de elemento ANS ('ANS-559' -> '559'). Retorna "" si no tiene consecutivo.
 */
function getANSNumberFromElementName(elementName /* : String */) /* : String */ {
  var match = /^ANS-(\d+)$/i.exec(ansTrimText(elementName));
  return match !== null ? match[1] : "";
}

/**
 * Busca la carpeta contenedora de ANS ('ANS - <código>') dentro del código de servicio.
 * Usa el mismo criterio de los validadores (nombre que inicia con la constante ANS).
 */
function findANSContainerPackage(serviceCodePackage /* : EA.Package */) /* : EA.Package */ {
  for (var i = 0; i < serviceCodePackage.Packages.Count; i++) {
    var child = serviceCodePackage.Packages.GetAt(i);
    if (child.Name.indexOf(ANS) === 0) return child;
  }
  return null;
}

/**
 * Devuelve los elementos ANS de un subpaquete: los que son dueños del paquete y los
 * que están pintados en sus diagramas (p. ej. ANS ya integrados al catálogo). Sin repetir.
 */
function getANSElementsInPackage(pkg /* : EA.Package */) /* : Array */ {
  var result = [];
  var seen = {};
  for (var i = 0; i < pkg.Elements.Count; i++) {
    var el = pkg.Elements.GetAt(i);
    if (el.Stereotype === "ANS" && !seen[el.ElementID]) {
      seen[el.ElementID] = true;
      result.push(el);
    }
  }
  for (var d = 0; d < pkg.Diagrams.Count; d++) {
    var diagram = pkg.Diagrams.GetAt(d);
    for (var o = 0; o < diagram.DiagramObjects.Count; o++) {
      var id = diagram.DiagramObjects.GetAt(o).ElementID;
      if (seen[id]) continue;
      var obj = Repository.GetElementByID(id);
      if (obj != null && obj.Stereotype === "ANS") {
        seen[id] = true;
        result.push(obj);
      }
    }
  }
  return result;
}

/**
 * Renombra un subpaquete de ANS y sus diagramas (los que tienen el nombre anterior o
 * empiezan por 'ANS-'), para que paquete y diagrama queden siempre con el mismo nombre.
 */
function renameANSPackage(pkg /* : EA.Package */, newName /* : String */) {
  var oldName = pkg.Name;
  if (oldName !== newName) {
    pkg.Name = newName;
    if (!pkg.Update()) throw new Error("No se pudo renombrar el paquete '" + oldName + "': " + pkg.GetLastError());
  }
  for (var d = 0; d < pkg.Diagrams.Count; d++) {
    var diagram = pkg.Diagrams.GetAt(d);
    if (diagram.Name !== newName && (diagram.Name === oldName || diagram.Name.indexOf(ANS_PREFIJO_PAQUETE) === 0)) {
      diagram.Name = newName;
      diagram.Update();
    }
  }
}

/**
 * Crea un subpaquete de ANS con su diagrama 'Diagrama Capa de Datos', ambos con el nombre dado,
 * y asigna como autor al usuario actual.
 */
function createANSPackage(containerPackage /* : EA.Package */, packageName /* : String */) /* : EA.Package */ {
  var newPkg = containerPackage.Packages.AddNew(packageName, "Package");
  if (!newPkg.Update()) throw new Error("No se pudo crear el paquete '" + packageName + "': " + newPkg.GetLastError());
  containerPackage.Packages.Refresh();

  var diagram = newPkg.Diagrams.AddNew(packageName, TIPO_DIAGRAMA_CAPA_DE_DATOS);
  if (!diagram.Update()) throw new Error("No se pudo crear el diagrama '" + packageName + "': " + diagram.GetLastError());
  newPkg.Diagrams.Refresh();

  // Autor del paquete (se guarda en su Element) y del diagrama
  var author = getUserFullName();
  var reloadedPkg = Repository.GetPackageByID(newPkg.PackageID);
  if (reloadedPkg.Element != null) {
    reloadedPkg.Element.Author = author;
    reloadedPkg.Element.Update();
  }
  diagram.Author = author;
  diagram.Update();

  return reloadedPkg;
}

/**
 * Crea dentro de la carpeta 'ANS - <código>' el subpaquete y diagrama del primer ANS con el
 * nombre estándar y marcadores pendientes: ANS-XXX-<Épica>-<Fase>-<Código>-NOMBRE_ANS.
 * Se llama SOLO cuando el código de servicio se crea a partir de la plantilla vacía, después
 * de renameServiceCodeContent (para que no le agregue el sufijo ' - <código>').
 */
function createANSPlaceholderStructure(serviceCodePackage /* : EA.Package */) /* : EA.Package */ {
  var container = findANSContainerPackage(serviceCodePackage);
  if (container == null) {
    throw new Error("No se encontró la carpeta '" + ANS + "' dentro del código de servicio '" + serviceCodePackage.Name + "'.");
  }
  var packageName = buildANSPackageName("", getANSHierarchyNames(serviceCodePackage), "");
  return createANSPackage(container, packageName);
}

/**
 * Renombra los subpaquetes de ANS (y sus diagramas) de un código de servicio clonado de una
 * documentación previa, para que tengan la Épica, Fase y Código actuales.
 * Conserva el número del ANS y su nombre (Alias del ANS; si no lo tiene, el nombre que
 * traía la carpeta). Retorna la cantidad de subpaquetes renombrados.
 */
function renameANSPackagesToCurrentHierarchy(serviceCodePackage /* : EA.Package */) /* : int */ {
  var container = findANSContainerPackage(serviceCodePackage);
  if (container == null) return 0;

  var hierarchy = getANSHierarchyNames(serviceCodePackage);
  var csSegment = "-" + hierarchy.serviceCodeName + "-";
  var renamed = 0;

  for (var i = 0; i < container.Packages.Count; i++) {
    var pkg = container.Packages.GetAt(i);
    var match = REGEX_PAQUETE_ANS.exec(pkg.Name);
    if (match === null) continue;

    var ansNumber = match[1] === ANS_NUMERO_PENDIENTE ? "" : match[1];
    var ansName = "";

    var ansElements = getANSElementsInPackage(pkg);
    if (ansElements.length === 1) {
      var elementNumber = getANSNumberFromElementName(ansElements[0].Name);
      if (elementNumber !== "") ansNumber = elementNumber;
      ansName = ansTrimText(ansElements[0].Alias);
    }

    // Si el ANS no tiene Alias, se conserva el nombre que traía la carpeta (formato nuevo)
    if (ansName === "") {
      var pos = pkg.Name.indexOf(csSegment);
      if (pos > -1) ansName = pkg.Name.substring(pos + csSegment.length);
    }

    var newName = buildANSPackageName(ansNumber, hierarchy, ansName);
    if (newName !== pkg.Name) {
      renameANSPackage(pkg, newName);
      renamed++;
    }
  }
  return renamed;
}

/**
 * Busca en la carpeta contenedora un subpaquete marcador 'ANS-XXX-...' que todavía no tenga ningún ANS.
 */
function findEmptyANSPlaceholder(containerPackage /* : EA.Package */) /* : EA.Package */ {
  for (var i = 0; i < containerPackage.Packages.Count; i++) {
    var pkg = containerPackage.Packages.GetAt(i);
    if (pkg.Name.indexOf(ANS_PREFIJO_PAQUETE + ANS_NUMERO_PENDIENTE) === 0 && getANSElementsInPackage(pkg).length === 0) {
      return pkg;
    }
  }
  return null;
}

/**
 * Pinta un elemento en el primer diagrama de un paquete si todavía no está en él.
 */
function addElementToFirstDiagram(pkg /* : EA.Package */, element /* : EA.Element */) {
  if (pkg.Diagrams.Count === 0) return;
  var diagram = pkg.Diagrams.GetAt(0);
  for (var i = 0; i < diagram.DiagramObjects.Count; i++) {
    if (diagram.DiagramObjects.GetAt(i).ElementID === element.ElementID) return;
  }
  var diagramObject = diagram.DiagramObjects.AddNew("l=100;r=300;t=100;b=250;", "");
  diagramObject.ElementID = element.ElementID;
  diagramObject.Update();
  diagram.DiagramObjects.Refresh();
}

/**
 * Deja un ANS numerado en su propio subpaquete con el nombre estándar (paquete y diagrama):
 *  - Si el ANS ya está en un subpaquete de la carpeta ANS (p. ej. el marcador ANS-XXX), lo renombra.
 *  - Si el ANS está suelto en la carpeta contenedora, usa un marcador ANS-XXX vacío o crea un
 *    subpaquete nuevo, mueve el ANS adentro y lo pinta en el diagrama.
 * Retorna { pkg: EA.Package o null, message: String }.
 */
function syncANSPackageForElement(ansElement /* : EA.Element */) {
  var ownerPkg = Repository.GetPackageByID(ansElement.PackageID);
  var csPkg = getServiceCodeAncestor(ownerPkg);
  if (csPkg == null) {
    return { pkg: null, message: "El ANS no está dentro de un Código de Servicio; no se ajustó su carpeta." };
  }
  var container = findANSContainerPackage(csPkg);
  if (container == null) {
    return { pkg: null, message: "No se encontró la carpeta '" + ANS + "' en el Código de Servicio; no se ajustó la carpeta del ANS." };
  }

  var newName = buildANSPackageName(getANSNumberFromElementName(ansElement.Name), getANSHierarchyNames(csPkg), ansElement.Alias);

  // Caso 1: el ANS está suelto en la carpeta contenedora
  if (ownerPkg.PackageID === container.PackageID) {
    var targetPkg = findEmptyANSPlaceholder(container);
    if (targetPkg != null) {
      renameANSPackage(targetPkg, newName);
    } else {
      targetPkg = createANSPackage(container, newName);
    }
    moveElementToParentPackage(ansElement, targetPkg);
    var movedElement = Repository.GetElementByID(ansElement.ElementID);
    addElementToFirstDiagram(targetPkg, movedElement);
    container.Packages.Refresh();
    return { pkg: targetPkg, message: "El ANS se movió a su carpeta '" + newName + "'." };
  }

  // Caso 2: el ANS está en un subpaquete directo de la carpeta contenedora
  if (ownerPkg.ParentID === container.PackageID) {
    if (getANSElementsInPackage(ownerPkg).length > 1) {
      return { pkg: null, message: "La carpeta '" + ownerPkg.Name + "' tiene más de un ANS; cada ANS debe estar en su propia carpeta. No se renombró." };
    }
    renameANSPackage(ownerPkg, newName);
    return { pkg: ownerPkg, message: "Carpeta y diagrama del ANS renombrados a '" + newName + "'." };
  }

  return { pkg: null, message: "El ANS está en una ubicación no estándar ('" + ownerPkg.Name + "'); debe estar en su carpeta dentro de '" + container.Name + "'." };
}
