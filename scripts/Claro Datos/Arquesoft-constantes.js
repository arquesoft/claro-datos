/**
 * Arquesoft-constantes
 * @Author: Mauricio Moya (mmoya@arquesoft.com)
 * Empresa: Arquesoft
 * * Descripción: 
 * Este script contiene las constantes globales utilizadas a lo largo 
 * de todo el flujo de automatización y validaciones.
 */

// ========================================================================================
// 1. UBICACIONES (Sustituir los GUIDs vacíos por los reales del repositorio)
// ========================================================================================
var GUID_PAQUETE_CATALOGO_ANS                = "{08EE3EC6-4A04-46a1-86F3-0A65AD2E17E1}"; // TODO: Reemplazar con GUID real
var GUID_PAQUETE_BASES_DATOS                 = "{A87350B1-E47E-4bbc-887A-BF197CD42EC4}"; // TODO: Reemplazar con GUID real
var GUID_PAQUETE_CATALOGO_OFICIAL_CS         = "{E4D9A1CE-9E27-4942-89AA-5E8359588325}"; // TODO: Reemplazar con GUID real
var GUID_PAQUETE_CATALOGO_ARCHIVOS           = "{B6169BA7-C8FF-474b-A8D5-E6CB0C47E62F}"; // mismo GUID_PAQUETE_SERVIDORES_SFTP
var GUID_PAQUETE_JOBS                        = "{F6951ACE-FC59-4f60-A777-25B2F9BD0955}"; // TODO: Reemplazar con GUID real
var GUID_PAQUETE_JOBS_EXTRACCION             = "{F6951ACE-FC59-4f60-A777-25B2F9BD0955}"; // TODO: Reemplazar con GUID real
var GUID_PAQUETE_VARIABLES_SISNOT            = "{6878F3AA-D051-4f09-AB35-D9CFEEBACAC8}"; // TODO: Reemplazar con GUID real
var GUID_PAQUETE_SERVIDORES_SFTP             = "{B6169BA7-C8FF-474b-A8D5-E6CB0C47E62F}"; // TODO: Reemplazar con GUID real
var GUID_PAQUETE_ARQUITECTOS_DISPONIBLES     = "{9271D08B-81A5-47c7-BD8A-2132D8B77797}"; // TODO: Reemplazar con GUID real
var GUID_PAQUETE_RAIZ_PLANTILLAS             = "{723441A7-5A35-4b0d-90CE-6FA6EB11B40D}"; // TODO: Reemplazar con GUID real
var GUID_PAQUETE_PLANTILLA_EPICA             = "{B69F2BA4-B928-471a-880E-14BD1BD9D5C2}"; // TODO: Reemplazar con GUID real
var GUID_PAQUETE_PLANTILLA_EPICA_VACIA       = "{B69F2BA4-B928-471a-880E-14BD1BD9D5C2}"; // TODO: Reemplazar con GUID real
var GUID_PAQUETE_PLANTILLA_FASE              = "{183C399B-E615-4c49-9B48-782E52765890}"; // TODO: Reemplazar con GUID real
var GUID_PAQUETE_PLANTILLA_CS                = "{1121BB5F-F97A-4b6c-8442-0FCDD78D6075}"; // TODO: Reemplazar con GUID real
var GUID_PAQUETE_RAIZ_EPICAS_CERRADAS        = "{BD33B43B-3205-4819-A751-86716E78FDA0}"; // TODO: Reemplazar con GUID real
var GUID_PAQUETE_RAIZ_EPICAS_EN_CURSO        = "{849D8C51-85CE-4688-A09A-5C214387950D}"; // TODO: Reemplazar con GUID real

// ========================================================================================
// 2. GRUPOS DE SEGURIDAD QUE MAPEAN ROLES
// ========================================================================================
var GRUPO_LIDER_CONTROL                      = "DT_Líder de control";
var GRUPO_LIDER_CLARO                        = "DT_Líder Claro";
var GRUPO_LIDER_TECNICO                      = "DT_Líder Técnico";
var GRUPO_ARQUITECTO_DATOS                   = "DT_Arquitecto de Datos";
var GRUPO_LIDER_ARQUITECTURA                 = "DT_Líder de Arquitectura";
var GRUPO_OPERACIONES                        = "DT_Operaciones";
var GRUPO_REVISOR_PRESENTACION               = "DT_Revisor de Presentación";

// ========================================================================================
// 3. OTRAS CONSTANTES ASOCIADAS A ROLES
// ========================================================================================
var TIPO_OBJETO_ARQUITECTO_DE_DATOS          = "Arquitecto de Datos";
var NOMBRE_TAG_ESTADO_ARQUITECTO             = "Estado Arquitecto de Datos";
var VALOR_ESTADO_ARQUITECTO_ACTIVO           = "Activo";

// ========================================================================================
// 4. ESTADOS
// ========================================================================================
var ESTADO_CREADO                                  = "Creado";
var ESTADO_ASIGNACION_LIDER_TECNICO_SOLICITADA     = "Asignación de Líder Técnico solicitada";
var ESTADO_EN_DISENO_PRESENTACION                  = "En diseño presentación";
var ESTADO_EN_REVISION_LIDER_CLARO                 = "En revisión Líder Claro";
var ESTADO_RECHAZO_PRESENTACION_COMITE_LIDER_CLARO = "Rechazo presentación comité por Líder Claro";
var ESTADO_EN_REVISION_ARQUITECTURA                = "En revisión Arquitectura";
var ESTADO_PRESENTACION_PENDIENTE_AJUSTES          = "Presentación Pendiente Ajustes";
var ESTADO_PRESENTACION_RECHAZADA                  = "Presentación rechazada";
var ESTADO_EN_DOCUMENTACION_ARQUITECTURA           = "En documentación de Arquitectura";
var ESTADO_SOLICITADA_REVISION_DOC_LIDER_CLARO     = "Solicitada revisión documentación Líder Claro";
var ESTADO_DOC_RECHAZADA_LIDER_CLARO               = "Documentación rechazada Líder Claro";
var ESTADO_DOC_EN_REVISION_ARQUITECTURA            = "Documentación en revisión de Arquitectura";
var ESTADO_RECHAZO_REITERADO_DOC_ARQUITECTURA      = "Rechazo reiterado Documentación Arquitectura";
var ESTADO_RECHAZO_DOC_ARQUITECTURA                = "Rechazo documentación arquitectura";
var ESTADO_DOC_ARQUITECTURA_APROBADA_ARQUITECTO    = "Documentación de arquitectura aprobada Arquitecto";
var ESTADO_DOC_ARQUITECTURA_APROBADA_LIDER_ARQ     = "Documentación de arquitectura aprobada Líder Arquitectura";
var ESTADO_RECHAZO_REITERADO_MANUAL_TECNICO        = "Rechazo reiterado manual técnico";
var ESTADO_RECHAZO_MANUAL_TECNICO                  = "Rechazo Manual Técnico";
var ESTADO_APROBADO_MANUAL_TECNICO                 = "Aprobado Manual Técnico";
var ESTADO_MANUAL_TECNICO_CORREGIDO                = "Manual Técnico Corregido";
var ESTADO_IMPLEMENTACION_NO_EXITOSA               = "Implementación no exitosa";
var ESTADO_AJUSTES_REQUERIDOS_DOC_OPERACIONES      = "Ajustes requeridos Documentación por Operaciones";
var ESTADO_IMPLEMENTACION_EXITOSA                  = "Implementación exitosa";
var ESTADO_LIDER_CONTROL_NOTIFICADO_CIERRE         = "Líder de Control notificado para cierre";
var ESTADO_PROYECTO_CERRADO_CON_EXITO              = "Proyecto cerrado con éxito";
var ESTADO_CS_PRODUCTIVO                           = "Productivo";

// ========================================================================================
// 5. NOMBRES DE TAG VALUES RELEVANTES (< 50 caracteres)
// ========================================================================================
var NOMBRE_TAG_CS_A_DOCUMENTAR               = "Código de servicio a documentar";
var NOMBRE_TAG_CS_DEL_CATALOGO               = "Código de servicio del catálogo";
var NOMBRE_TAG_ESTADO_CS 					 = "Estado Código de Servicio";
var NOMBRE_TAG_DOC_MAS_RECIENTE              = "Documentación más reciente";
var NOMBRE_TAG_LIDER_CLARO                   = "Líder Claro";
var NOMBRE_TAG_LIDER_TECNICO_NOMBRE          = "Nombre del Líder Técnico";
var NOMBRE_TAG_LIDER_TECNICO_EMAIL           = "Correo del Líder Técnico";
var NOMBRE_TAG_ARQUITECTO_ASIGNADO           = "Arquitecto Asignado";
var NOMBRE_TAG_AJUSTES_LC_PRES_COMITE        = "Ajustes Líder Claro en Presentación comité";
var NOMBRE_TAG_AJUSTES_ARQ_PRES_COMITE       = "Ajustes Arquitecto en Presentación comité";
var NOMBRE_TAG_AJUSTES_LC_DOCUMENTACION      = "Ajustes Líder Claro en Documentación";
var NOMBRE_TAG_AJUSTES_ARQ_DOCUMENTACION     = "Ajustes Arquitecto en Documentación";
var NOMBRE_TAG_MOTIVO_RECHAZO_OP_MT          = "Motivo rechazo operaciones en manual técnico";
var NOMBRE_TAG_AJUSTES_REQ_OP_DOC            = "Ajustes requeridos operaciones en doc"; // Acortado para < 50
var NOMBRE_TAG_ESTADO_ARQUITECTO_DATOS       = "Estado Arquitecto de Datos";
var NOMBRE_TAG_PRIORIDAD_ARQUITECTO          = "Prioridad Arquitecto";
// Contadores acortados para cumplir regla < 50 caracteres
var NOMBRE_TAG_CONT_DEV_ARQ_PRES_COMITE      = "Contador dev Arq en Presentación Comité";
var NOMBRE_TAG_CONT_DEV_ARQ_DOCUMENTACION    = "Contador dev Arq en Documentación";
var NOMBRE_TAG_CONT_RECHAZO_MANUAL_TEC       = "Contador rechazos Manual Tecnico"; 
var MAX_CONTADOR_DEVOLUCIONES_ARQUITECTO     = 3; // Límite en entero
var MAX_CONTADOR_DEVOLUCIONES_MANUAL         = 3; // Límite en entero
var NOMBRE_TAG_ESQUEMA                       = "Esquema";
var NOMBRE_TAG_BASE_DATOS                    = "Base de datos";

// ========================================================================================
// 6. LOGS DE CAMBIO DE ESTADO
// ========================================================================================
// Creado
var NOMBRE_TAG_T_CREADO = "DAT_T Creado";
var NOMBRE_TAG_U_CREADO = "DAT_U Creado";
var NOMBRE_TAG_C_CREADO = "DAT_C Creado";

// Asignación de Líder Técnico solicitada
var NOMBRE_TAG_T_ASIGNACION_LIDER_TECNICO_SOLICITADA = "DAT_T Asig Líder Técnico solicitada";
var NOMBRE_TAG_U_ASIGNACION_LIDER_TECNICO_SOLICITADA = "DAT_U Asig Líder Técnico solicitada";
var NOMBRE_TAG_C_ASIGNACION_LIDER_TECNICO_SOLICITADA = "DAT_C Asig Líder Técnico solicitada";

// En diseño presentación
var NOMBRE_TAG_T_EN_DISENO_PRESENTACION = "DAT_T En diseño presentación";
var NOMBRE_TAG_U_EN_DISENO_PRESENTACION = "DAT_U En diseño presentación";
var NOMBRE_TAG_C_EN_DISENO_PRESENTACION = "DAT_C En diseño presentación";

// En revisión Líder Claro
var NOMBRE_TAG_T_EN_REVISION_LIDER_CLARO = "DAT_T En revisión Líder Claro";
var NOMBRE_TAG_U_EN_REVISION_LIDER_CLARO = "DAT_U En revisión Líder Claro";
var NOMBRE_TAG_C_EN_REVISION_LIDER_CLARO = "DAT_C En revisión Líder Claro";

// Rechazo presentación comité por Líder Claro
var NOMBRE_TAG_T_RECHAZO_PRESENTACION_COMITE_LIDER_CLARO = "DAT_T Rechazo pres comité Líder Claro";
var NOMBRE_TAG_U_RECHAZO_PRESENTACION_COMITE_LIDER_CLARO = "DAT_U Rechazo pres comité Líder Claro";
var NOMBRE_TAG_C_RECHAZO_PRESENTACION_COMITE_LIDER_CLARO = "DAT_C Rechazo pres comité Líder Claro";

// En revisión Arquitectura
var NOMBRE_TAG_T_EN_REVISION_ARQUITECTURA = "DAT_T En revisión Arquitectura";
var NOMBRE_TAG_U_EN_REVISION_ARQUITECTURA = "DAT_U En revisión Arquitectura";
var NOMBRE_TAG_C_EN_REVISION_ARQUITECTURA = "DAT_C En revisión Arquitectura";

// Presentación Pendiente Ajustes
var NOMBRE_TAG_T_PRESENTACION_PENDIENTE_AJUSTES = "DAT_T Presentación Pendiente Ajustes";
var NOMBRE_TAG_U_PRESENTACION_PENDIENTE_AJUSTES = "DAT_U Presentación Pendiente Ajustes";
var NOMBRE_TAG_C_PRESENTACION_PENDIENTE_AJUSTES = "DAT_C Presentación Pendiente Ajustes";

// Presentación rechazada
var NOMBRE_TAG_T_PRESENTACION_RECHAZADA = "DAT_T Presentación rechazada";
var NOMBRE_TAG_U_PRESENTACION_RECHAZADA = "DAT_U Presentación rechazada";
var NOMBRE_TAG_C_PRESENTACION_RECHAZADA = "DAT_C Presentación rechazada";

// En documentación de Arquitectura
var NOMBRE_TAG_T_EN_DOCUMENTACION_ARQUITECTURA = "DAT_T En doc de Arquitectura";
var NOMBRE_TAG_U_EN_DOCUMENTACION_ARQUITECTURA = "DAT_U En doc de Arquitectura";
var NOMBRE_TAG_C_EN_DOCUMENTACION_ARQUITECTURA = "DAT_C En doc de Arquitectura";

// Solicitada revisión documentación Líder claro
var NOMBRE_TAG_T_SOLICITADA_REVISION_DOC_LIDER_CLARO = "DAT_T Solicitada rev doc Líder claro";
var NOMBRE_TAG_U_SOLICITADA_REVISION_DOC_LIDER_CLARO = "DAT_U Solicitada rev doc Líder claro";
var NOMBRE_TAG_C_SOLICITADA_REVISION_DOC_LIDER_CLARO = "DAT_C Solicitada rev doc Líder claro";

// Documentación rechazada líder claro
var NOMBRE_TAG_T_DOC_RECHAZADA_LIDER_CLARO = "DAT_T Doc rechazada líder claro";
var NOMBRE_TAG_U_DOC_RECHAZADA_LIDER_CLARO = "DAT_U Doc rechazada líder claro";
var NOMBRE_TAG_C_DOC_RECHAZADA_LIDER_CLARO = "DAT_C Doc rechazada líder claro";

// Documentación en revisión de Arquitectura
var NOMBRE_TAG_T_DOC_EN_REVISION_ARQUITECTURA = "DAT_T Doc en revisión de Arquitectura";
var NOMBRE_TAG_U_DOC_EN_REVISION_ARQUITECTURA = "DAT_U Doc en revisión de Arquitectura";
var NOMBRE_TAG_C_DOC_EN_REVISION_ARQUITECTURA = "DAT_C Doc en revisión de Arquitectura";

// Rechazo reiterado Documentación Arquitectura
var NOMBRE_TAG_T_RECHAZO_REITERADO_DOC_ARQUITECTURA = "DAT_T Rechazo reiterado Doc Arq";
var NOMBRE_TAG_U_RECHAZO_REITERADO_DOC_ARQUITECTURA = "DAT_U Rechazo reiterado Doc Arq";
var NOMBRE_TAG_C_RECHAZO_REITERADO_DOC_ARQUITECTURA = "DAT_C Rechazo reiterado Doc Arq";

// Rechazo documentación arquitectura
var NOMBRE_TAG_T_RECHAZO_DOC_ARQUITECTURA = "DAT_T Rechazo doc arquitectura";
var NOMBRE_TAG_U_RECHAZO_DOC_ARQUITECTURA = "DAT_U Rechazo doc arquitectura";
var NOMBRE_TAG_C_RECHAZO_DOC_ARQUITECTURA = "DAT_C Rechazo doc arquitectura";

// Documentación de arquitectura aprobada arquitecto
var NOMBRE_TAG_T_DOC_ARQUITECTURA_APROBADA_ARQUITECTO = "DAT_T Doc arq aprobada arquitecto";
var NOMBRE_TAG_U_DOC_ARQUITECTURA_APROBADA_ARQUITECTO = "DAT_U Doc arq aprobada arquitecto";
var NOMBRE_TAG_C_DOC_ARQUITECTURA_APROBADA_ARQUITECTO = "DAT_C Doc arq aprobada arquitecto";

// Documentación de arquitectura aprobada Líder Arquitectura
var NOMBRE_TAG_T_DOC_ARQUITECTURA_APROBADA_LIDER_ARQ = "DAT_T Doc arq aprobada Líder Arq";
var NOMBRE_TAG_U_DOC_ARQUITECTURA_APROBADA_LIDER_ARQ = "DAT_U Doc arq aprobada Líder Arq";
var NOMBRE_TAG_C_DOC_ARQUITECTURA_APROBADA_LIDER_ARQ = "DAT_C Doc arq aprobada Líder Arq";

// Rechazo reiterado manual técnico
var NOMBRE_TAG_T_RECHAZO_REITERADO_MANUAL_TECNICO = "DAT_T Rechazo reiterado manual técnico";
var NOMBRE_TAG_U_RECHAZO_REITERADO_MANUAL_TECNICO = "DAT_U Rechazo reiterado manual técnico";
var NOMBRE_TAG_C_RECHAZO_REITERADO_MANUAL_TECNICO = "DAT_C Rechazo reiterado manual técnico";

// Rechazo manual Técnico
var NOMBRE_TAG_T_RECHAZO_MANUAL_TECNICO = "DAT_T Rechazo manual Técnico";
var NOMBRE_TAG_U_RECHAZO_MANUAL_TECNICO = "DAT_U Rechazo manual Técnico";
var NOMBRE_TAG_C_RECHAZO_MANUAL_TECNICO = "DAT_C Rechazo manual Técnico";

// Aprobado Manual Técnico
var NOMBRE_TAG_T_APROBADO_MANUAL_TECNICO = "DAT_T Aprobado Manual Técnico";
var NOMBRE_TAG_U_APROBADO_MANUAL_TECNICO = "DAT_U Aprobado Manual Técnico";
var NOMBRE_TAG_C_APROBADO_MANUAL_TECNICO = "DAT_C Aprobado Manual Técnico";

// Manual Técnico Corregido
var NOMBRE_TAG_T_MANUAL_TECNICO_CORREGIDO = "DAT_T Manual Técnico Corregido";
var NOMBRE_TAG_U_MANUAL_TECNICO_CORREGIDO = "DAT_U Manual Técnico Corregido";
var NOMBRE_TAG_C_MANUAL_TECNICO_CORREGIDO = "DAT_C Manual Técnico Corregido";

// Implementación no exitosa
var NOMBRE_TAG_T_IMPLEMENTACION_NO_EXITOSA = "DAT_T Implementación no exitosa";
var NOMBRE_TAG_U_IMPLEMENTACION_NO_EXITOSA = "DAT_U Implementación no exitosa";
var NOMBRE_TAG_C_IMPLEMENTACION_NO_EXITOSA = "DAT_C Implementación no exitosa";

// Ajustes requeridos Documentación por Operaciones
var NOMBRE_TAG_T_AJUSTES_REQUERIDOS_DOC_OPERACIONES = "DAT_T Ajustes req Doc por Operaciones";
var NOMBRE_TAG_U_AJUSTES_REQUERIDOS_DOC_OPERACIONES = "DAT_U Ajustes req Doc por Operaciones";
var NOMBRE_TAG_C_AJUSTES_REQUERIDOS_DOC_OPERACIONES = "DAT_C Ajustes req Doc por Operaciones";

// Implementación exitosa
var NOMBRE_TAG_T_IMPLEMENTACION_EXITOSA = "DAT_T Implementación exitosa";
var NOMBRE_TAG_U_IMPLEMENTACION_EXITOSA = "DAT_U Implementación exitosa";
var NOMBRE_TAG_C_IMPLEMENTACION_EXITOSA = "DAT_C Implementación exitosa";

// Líder de control notificado para cierre
var NOMBRE_TAG_T_LIDER_CONTROL_NOTIFICADO_CIERRE = "DAT_T Líder de control notificado cierre";
var NOMBRE_TAG_U_LIDER_CONTROL_NOTIFICADO_CIERRE = "DAT_U Líder de control notificado cierre";
var NOMBRE_TAG_C_LIDER_CONTROL_NOTIFICADO_CIERRE = "DAT_C Líder de control notificado cierre";

// Proyecto cerrado con éxito
var NOMBRE_TAG_T_PROYECTO_CERRADO_CON_EXITO = "DAT_T Proyecto cerrado con éxito";
var NOMBRE_TAG_U_PROYECTO_CERRADO_CON_EXITO = "DAT_U Proyecto cerrado con éxito";
var NOMBRE_TAG_C_PROYECTO_CERRADO_CON_EXITO = "DAT_C Proyecto cerrado con éxito";

// Codigo de servicio productivo
var NOMBRE_TAG_T_CS_PRODUCTIVO = "DAT_T Código de Servicio Productivo";
var NOMBRE_TAG_U_CS_PRODUCTIVO = "DAT_U Código de Servicio Productivo";
var NOMBRE_TAG_C_CS_PRODUCTIVO = "DAT_C Código de Servicio Productivo";

// ========================================================================================
// 7. TRIGGERS DE NOTIFICACIONES (Todos resuelven a TRUE)
// ========================================================================================
var NOMBRE_TRIGGER_NOTIFICAR_LIDER_TECNICO              = "DAT_Notificar líder técnico";
var VALOR_TRIGGER_NOTIFICAR_LIDER_TECNICO               = "TRUE";

var NOMBRE_TRIGGER_SOLICITAR_ASIG_LIDER_TECNICO         = "DAT_Solicitar asignación Líder Técnico";
var VALOR_TRIGGER_SOLICITAR_ASIG_LIDER_TECNICO          = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_LIDER_TECNICO_ASIG         = "DAT_Notificar Líder técnico asignado";
var VALOR_TRIGGER_NOTIFICAR_LIDER_TECNICO_ASIG          = "TRUE";

var NOMBRE_TRIGGER_SOLICITAR_REVISION_LIDER_CLARO       = "DAT_Solicitar revisión líder claro";
var VALOR_TRIGGER_SOLICITAR_REVISION_LIDER_CLARO        = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_PRES_LIDER         = "DAT_Notificar rechazo pres comité Lider";
var VALOR_TRIGGER_NOTIFICAR_RECHAZO_PRES_LIDER          = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_APROB_PRES_LIDER           = "DAT_Notificar aprob pres comité Líder";
var VALOR_TRIGGER_NOTIFICAR_APROB_PRES_LIDER            = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_PRES_PENDIENTE_AJUSTES     = "DAT_Notificar pres Pendiente ajustes";
var VALOR_TRIGGER_NOTIFICAR_PRES_PENDIENTE_AJUSTES      = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_SOLUCION           = "DAT_Notificar Lider Técnico rechazo solución";
var VALOR_TRIGGER_NOTIFICAR_RECHAZO_SOLUCION            = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_PRES_APROBADA              = "DAT_Notificar presentación Aprobada";
var VALOR_TRIGGER_NOTIFICAR_PRES_APROBADA               = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_SOLICITUD_REV_DOC_LC       = "DAT_Notificar sol rev doc a Lider Claro";
var VALOR_TRIGGER_NOTIFICAR_SOLICITUD_REV_DOC_LC        = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_DOC_RECHAZADA_LC           = "DAT_Notificar doc rechazada líder claro";
var VALOR_TRIGGER_NOTIFICAR_DOC_RECHAZADA_LC            = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_DOC_APROBADA_LC            = "DAT_Notificar doc aprobada Líder claro";
var VALOR_TRIGGER_NOTIFICAR_DOC_APROBADA_LC             = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_REIT_DOC_ARQ       = "DAT_Notificar rechazo reiterado Doc Arq";
var VALOR_TRIGGER_NOTIFICAR_RECHAZO_REIT_DOC_ARQ        = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_DOC_ARQ            = "DAT_Notificar rechazo doc arquitectura";
var VALOR_TRIGGER_NOTIFICAR_RECHAZO_DOC_ARQ             = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_DOC_ARQ_APROB_ARQUITECTO1   = "DAT_Notificar Doc arq aprob arquitecto1";
var VALOR_TRIGGER_NOTIFICAR_DOC_ARQ_APROB_ARQUITECTO1    = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_DOC_ARQ_APROB_ARQUITECTO2   = "DAT_Notificar Doc arq aprob arquitecto2";
var VALOR_TRIGGER_NOTIFICAR_DOC_ARQ_APROB_ARQUITECTO2    = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_DOC_ARQ_APROB_LIDER_ARQ    = "DAT_Notificar Doc arq aprob Líder Arq";
var VALOR_TRIGGER_NOTIFICAR_DOC_ARQ_APROB_LIDER_ARQ     = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_REIT_MANUAL_TEC    = "DAT_Notificar rechazo reit Manual Técnico";
var VALOR_TRIGGER_NOTIFICAR_RECHAZO_REIT_MANUAL_TEC     = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_CORRECCIONES_MT            = "DAT_Notificar correciones en Manual Técnico";
var VALOR_TRIGGER_NOTIFICAR_CORRECCIONES_MT             = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_RECHAZO_MANUAL_TEC         = "DAT_Notificar rechazo Manual Técnico";
var VALOR_TRIGGER_NOTIFICAR_RECHAZO_MANUAL_TEC          = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_APROB_MANUAL_TEC           = "DAT_Notificar aprobación manual técnico";
var VALOR_TRIGGER_NOTIFICAR_APROB_MANUAL_TEC            = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_AJUSTES_REQ_DOC_OP         = "DAT_Notificar ajustes req Doc por Oper";
var VALOR_TRIGGER_NOTIFICAR_AJUSTES_REQ_DOC_OP          = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_IMPLEMENTACION_EXITOSA     = "DAT_Notificar implementación exitosa";
var VALOR_TRIGGER_NOTIFICAR_IMPLEMENTACION_EXITOSA      = "TRUE";

var NOMBRE_TRIGGER_NOTIFICAR_LIDER_CONTROL_CIERRE       = "DAT_Notificar líder de control cierre";
var VALOR_TRIGGER_NOTIFICAR_LIDER_CONTROL_CIERRE        = "TRUE";

// ========================================================================================
// 8. Prefijos de paquetes de Plantilla
// ========================================================================================
var DIAGRAMA_FUNCIONAL_PROCESAMIENTO_DE_DATOS = "Diagrama Funcional Procesamiento de Datos";
var ESTRATEGIA_DE_CARGA                        = "Estrategia de Carga";
var DIAGRAMA_DE_CONTEXTO                       = "Diagrama de Contexto";
var EXTRACCIONES                               = "Extracciones";
var DIAGRAMA_SOLUCION                          = "Diagrama Solución";
var LINAJE_DE_DATOS                            = "Linaje de datos";
var MODELO_DIMENSIONAL                         = "Modelo Dimensional";
var EJECUTABLES                                = "Ejecutables";
var ENTREGABLES                                = "Entregables";
var DEPENDENCIAS                               = "Dependencias";
var PRESENTACION_COMITE                        = "Presentación Comité";
var ARQUITECTURA_Y_DISENO                      = "Arquitectura y Diseño";
var FUENTES                                    = "Fuentes";
var ANS                                        = "ANS";
var REGLAS_DE_NEGOCIO                          = "Reglas de Negocio";
var MAPA_FUENTE_DESTINO                        = "Mapa Fuente-Destino";
var MANUAL_TECNICO_Y_DE_USUARIO                = "Manual Técnico y de Usuario";
var PROTOTIPO_SOLUCION                        = "Prototipo Solución";
var VOLUMETRIA                                = "Volumetría";
var CONTROLES_VALIDACIONES_Y_REPROCESOS       = "Controles, Validaciones y Reprocesos";
var IMPACTOS                                  = "Impactos";
var HISTORIAL_DE_VERSIONES                    = "Historial de Versiones";
var ARQUITECTURA                              = "Arquitectura";
var TECNOLOGIAS                               = "Tecnologías";
var OBJETOS                                   = "Objetos";
var REGLAS_DE_CALIDAD_DE_DATOS                = "Reglas de Calidad de datos";
var REGLAS_PARA_FUENTES_DE_INFORMACION        = "Reglas para fuentes de información";
var AMBIENTE_PRODUCCION                       = "Ambiente producción";
var HISTORIAL_VERSIONES_MAPA_FUENTE_DESTINO   = "Historial versiones Mapa Fuente-Destino";
var DESCRIPCION_TECNICA                       = "Descripción Técnica";
var MANEJO_DE_REPROCESOS                      = "Manejo de Reprocesos";
var MANEJO_DE_HISTORIA                        = "Manejo de Historia";
var UBICACION_DEL_DESARROLLO                  = "Ubicación del desarrollo";
var VARIABLES                                 = "Variables";
var CONEXIONES                                = "Conexiones";
var GLOSARIO                                  = "Glosario";
var HORA_ESPERADA                             = "Hora esperada";
var INFORMACION_ADICIONAL                     = "Información adicional";
var ERRORES_CONOCIDOS                         = "Errores conocidos";
// ========================================================================================
// 9. CONSTANTES DE UTILIDAD / CONSOLA
// ========================================================================================
var CHAR_CHECK = "✔";
var CHAR_CROSS = "✘";

// ========================================================================================
// 10. PARAMETROS DE VALIDACION
// ========================================================================================

var MIN_ELEMENTOS_DIAGRAMA_FUNCIONAL = 5;
var MIN_CONECTORES_DIAGRAMA_FUNCIONAL = 4;

var MIN_ELEMENTOS_DIAGRAMA_CONTEXTO = 6;
var MIN_CONECTORES_DIAGRAMA_CONTEXTO = 5;

var MIN_ELEMENTOS_DIAGRAMA_SOLUCION = 6;
var MIN_CONECTORES_DIAGRAMA_SOLUCION = 5;

var MIN_ELEMENTOS_LINAJE_DE_DATOS = 3;
var MIN_CONECTORES_LINAJE_DE_DATOS = 2;

var MIN_ELEMENTOS_MODELO_DIMENSIONAL = 3;
var MIN_CONECTORES_MODELO_DIMENSIONAL = 2;

var MIN_ELEMENTOS_ENTREGABLES = 2;

var MIN_ELEMENTOS_VOLUMETRIA = 2;

var MIN_ELEMENTOS_IMPACTOS = 1; //La nota

var MIN_ELEMENTOS_REGLAS_DE_NEGOCIO = 1;

var MIN_ELEMENTOS_EXTRACCIONES = 3;
var MIN_CONECTORES_EXTRACCIONES = 2;

var MIN_ELEMENTOS_ARQUITECTURA = 6;
var MIN_CONECTORES_ARQUITECTURA = 5;

var MIN_ELEMENTOS_EJECUTABLES = 1;

var MIN_ELEMENTOS_DEPENDENCIAS = 1;

var MIN_ELEMENTOS_FUENTES = 1;
// ========================================================================================
// 11. PARÁMETROS DE VALIDACIÓN COMPLEMENTARIOS (Lista unificada de validaciones)
// ========================================================================================
var CHAR_WARNING = "⚠";

var GENERACION_DE_DOCUMENTOS                  = "Generación de Documentos";
var GRUPO_MD_ARQUITECTURA_Y_DISENO            = "Arquitectura y Diseño";
var GRUPO_MD_MANUAL_TECNICO                   = "Manual Técnico y de Usuario";
var GRUPO_MD_PRESENTACION_COMITE              = "Presentación Comité";

// Cantidad esperada de model documents por grupo (ES-001)
var CANT_MD_ARQUITECTURA_Y_DISENO             = 20;
var CANT_MD_MANUAL_TECNICO                    = 21;
var CANT_MD_PRESENTACION_COMITE               = 13;

// Estándares (reuniones)
var MIN_CARACTERES_DESCRIPCION                = 50;   // RN-012
var REGEX_NOMBRE_CODIGO_SERVICIO              = /^\d{4}_[^_\s]+_.+$/;   // EX-005 / RN-005: XXXX_DOMINIO_TEMA
var REGEX_NOMBRE_JOB                          = /^J[HP]_.+$/;           // RN-004: JH_ (hijo) / JP_ (padre)
var REGEX_NOMBRE_ANS                          = /^ANS-\d+$/;            // FN-061
// Nombrado del subpaquete de cada ANS (su nombre es el del documento PDF que se genera con F8)
// Formato: ANS-<número>-<Épica>-<Fase>-<Código de servicio>-<Nombre del ANS (Alias)>
var ANS_PREFIJO_PAQUETE                       = "ANS-";
var ANS_NUMERO_PENDIENTE                      = "XXX";          // Se reemplaza al asignar el consecutivo
var ANS_NOMBRE_PENDIENTE                      = "NOMBRE_ANS";   // Se reemplaza por el Alias del ANS
var REGEX_PAQUETE_ANS                         = /^ANS-(\d+|XXX)(-|$)/;
var REGEX_CARACTERES_INVALIDOS_ARCHIVO        = /[\\\/:*?"<>|]/;     // No permitidos en nombres de archivo de Windows
var TIPO_DIAGRAMA_CAPA_DE_DATOS               = "Diagramas Claro::Diagrama Capa de Datos";
var REGEX_NOMBRE_VERSION_MFD                  = /^\d+(\.\d+)*$/;        // FN-012
var REGEX_CORREO                              = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // FN-051
var REGEX_NOMBRE_OBJETO_BD                    = /^[^\s\.]+$/;           // RN-011: sin puntos ni espacios
var MAX_LONGITUD_NOMBRE_HOJA_EXCEL            = 31;                     // FN-024

// Catálogo de estados válidos del Código de Servicio (FN-053)
var ESTADOS_VALIDOS_CS = [
    ESTADO_CREADO, ESTADO_ASIGNACION_LIDER_TECNICO_SOLICITADA, ESTADO_EN_DISENO_PRESENTACION,
    ESTADO_EN_REVISION_LIDER_CLARO, ESTADO_RECHAZO_PRESENTACION_COMITE_LIDER_CLARO, ESTADO_EN_REVISION_ARQUITECTURA,
    ESTADO_PRESENTACION_PENDIENTE_AJUSTES, ESTADO_PRESENTACION_RECHAZADA, ESTADO_EN_DOCUMENTACION_ARQUITECTURA,
    ESTADO_SOLICITADA_REVISION_DOC_LIDER_CLARO, ESTADO_DOC_RECHAZADA_LIDER_CLARO, ESTADO_DOC_EN_REVISION_ARQUITECTURA,
    ESTADO_RECHAZO_REITERADO_DOC_ARQUITECTURA, ESTADO_RECHAZO_DOC_ARQUITECTURA, ESTADO_DOC_ARQUITECTURA_APROBADA_ARQUITECTO,
    ESTADO_DOC_ARQUITECTURA_APROBADA_LIDER_ARQ, ESTADO_RECHAZO_REITERADO_MANUAL_TECNICO, ESTADO_RECHAZO_MANUAL_TECNICO,
    ESTADO_APROBADO_MANUAL_TECNICO, ESTADO_MANUAL_TECNICO_CORREGIDO, ESTADO_IMPLEMENTACION_NO_EXITOSA,
    ESTADO_AJUSTES_REQUERIDOS_DOC_OPERACIONES, ESTADO_IMPLEMENTACION_EXITOSA, ESTADO_LIDER_CONTROL_NOTIFICADO_CIERRE,
    ESTADO_PROYECTO_CERRADO_CON_EXITO, ESTADO_CS_PRODUCTIVO
];

// Tags requeridos por estereotipo (MDG)
var TAGS_JOB              = ["Periodicidad", "Hora ejecución", "Modo de ejecución", "Hora disponibilidad información"];
var TAGS_JOB_INTEGRACION  = ["Herramienta Job", "Modo de ejecución", "Periodicidad", "Hora ejecución", "Hora disponibilidad información"];
var TAGS_JOB_EXTRACCION   = ["Tipo de extracción", "Periodicidad", "Hora ejecución"];
var TAGS_REGLA_DE_DATOS   = ["Descripción Regla de Datos", "Lugar o momento", "Nombre job del control"];
var TAGS_REGLA_DE_NEGOCIO = ["Cuándo aplica la regla", "Qué hace la regla", "Resultado esperado regla", "Ejemplo práctico regla"];
var TAGS_VERSION_MFD      = ["Épica", "Fase", "Fecha", "Elaboró", "Es nuevo o modificado"];
var TAGS_DESTINO_MFD      = ["Granularidad", "Campo de distribución", "Tipo entidad", "Periodicidad", "Carga inicial (registros)",
                             "Carga incremental (registros)", "Criterio Histórico", "Observaciones", "Es nuevo o modificado"];
var TAGS_TRANSFORMACION   = ["Filtros", "Observaciones", "Es nuevo o modificado"];
var TAGS_VOLUMETRIA       = ["Es nuevo o modificado", "Volumetría origen (GB)", "Volumetría destino (GB)", "Carga incremental (registros)",
                             "Carga incremental (tiempo)", "Carga incremental (unidad tiempo)", "Persistencia (GB)",
                             "Persistencia (tiempo)", "Persistencia (unidad tiempo)"];
var TAGS_VOLUMETRIA_NUMERICOS = ["Volumetría origen (GB)", "Volumetría destino (GB)", "Persistencia (GB)"];
var TAGS_ANS              = ["Código de servicio", "Épica", "Fase", "Estado ANS", "Objetivo ANS", "Medio de entrega", "Ruta carga",
                             "Tipo de archivo ANS", "Delimitador ANS", "Encabezado ANS", "Codificación ANS", "Fin de fila",
                             "1er nivel", "2do nivel", "3er nivel", "Contenido del archivo"];
var TAGS_ARCHIVO_ENTREGABLE = ["Tipo archivo", "Servidor destino", "Ruta servidor"];
var TAGS_LINAJE_CONECTOR  = ["Tipo de relación", "Campos llave", "Filtros"];

// Mapa model document → paquete de trabajo esperado (nombre por prefijo). "" = el propio Código de Servicio.
var MAPA_MD_PAQUETES = {
    "Ambiente producción": AMBIENTE_PRODUCCION, "Arquitectura": ARQUITECTURA, "Dependencias": DEPENDENCIAS,
    "Ejecutables": EJECUTABLES, "Estrategia de Carga": ESTRATEGIA_DE_CARGA,
    "Estructura funcional y arquitectura del sistema": DIAGRAMA_FUNCIONAL_PROCESAMIENTO_DE_DATOS,
    "Extracciones": EXTRACCIONES, "Fuentes": FUENTES, "Historial de Versiones": HISTORIAL_DE_VERSIONES,
    "Información general": "", "Introducción": "", "Linaje de datos": LINAJE_DE_DATOS,
    "Matriz de tecnologías": TECNOLOGIAS, "Modelo de Datos": MODELO_DIMENSIONAL, "Objetos": OBJETOS,
    "Reglas Calidad de datos": REGLAS_DE_CALIDAD_DE_DATOS, "Reglas Calidad de datos nuevas": REGLAS_DE_CALIDAD_DE_DATOS,
    "Reglas de Negocio": REGLAS_DE_NEGOCIO, "Reglas fuentes de información": REGLAS_PARA_FUENTES_DE_INFORMACION,
    "Reglas fuentes de información nuevas": REGLAS_PARA_FUENTES_DE_INFORMACION,
    "Componentes y variables del job": EJECUTABLES, "Conexiones": CONEXIONES,
    "Descripción del proceso de negocio": DIAGRAMA_FUNCIONAL_PROCESAMIENTO_DE_DATOS,
    "Descripción Técnica del proceso": DESCRIPCION_TECNICA, "Ejecución automática del proceso": EJECUTABLES,
    "Entregables": ENTREGABLES, "Errores conocidos": ERRORES_CONOCIDOS, "Estrategia de carga": ESTRATEGIA_DE_CARGA,
    "Glosario": GLOSARIO, "Hora esperada": HORA_ESPERADA, "Información adicional": INFORMACION_ADICIONAL,
    "Información General": "", "Manejo de historia": MANEJO_DE_HISTORIA, "Manejo de Reprocesos": MANEJO_DE_REPROCESOS,
    "Procesos fuente": DEPENDENCIAS, "Ubicación del desarrollo": UBICACION_DEL_DESARROLLO, "Variables": VARIABLES,
    "Controles, Validaciones y Reprocesos": CONTROLES_VALIDACIONES_Y_REPROCESOS, "Diagrama de Contexto": DIAGRAMA_DE_CONTEXTO,
    "Diagrama Funcional Procesamiento Datos": DIAGRAMA_FUNCIONAL_PROCESAMIENTO_DE_DATOS, "Diagrama Solución": DIAGRAMA_SOLUCION,
    "Fin": PRESENTACION_COMITE, "Impactos": IMPACTOS, "Linaje de Datos": LINAJE_DE_DATOS,
    "Modelo Dimensional": MODELO_DIMENSIONAL, "Prototipo Solución": PROTOTIPO_SOLUCION, "Volumetría": VOLUMETRIA
};
