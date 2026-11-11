!INC Local Scripts.EAConstants-VBScript

'=========================
' SUB CREAR (ROBUSTO)
'=========================
sub crear(pkg, diagram, nombre, x, y, ByRef el)

    dim d

    set el = pkg.Elements.AddNew(nombre,"Component")
    el.Update

    diagram.DiagramObjects.Refresh

    set d = diagram.DiagramObjects.AddNew("l=" & x & ";t=" & y & ";r=" & (x+220) & ";b=" & (y+50) & ";", "")
    d.ElementID = el.ElementID
    d.Update

end sub

'=========================
' SUB CONECTAR
'=========================
sub link(a,b)
    dim c
    set c = a.Connectors.AddNew("","Dependency")
    c.SupplierID = b.ElementID
    c.Update
end sub

'=========================
' MAIN
'=========================
sub main

    dim modelPkg
	set modelPkg = Repository.Models.GetAt(0)
	dim pkg
	'set pkg = modelPkg.Packages.AddNew("Cobranza Lineage","")
	set pkg = Repository.GetTreeSelectedPackage()
    pkg.Update
    modelPkg.Packages.Refresh

    dim diagram
    set diagram = pkg.Diagrams.AddNew("Arquitectura Cobranza","Component")
    diagram.Update

    Repository.OpenDiagram diagram.DiagramID
    Repository.ReloadDiagram diagram.DiagramID

    '=========================
    ' CAPA 1 - FUENTES
    '=========================
    dim db1, db2, db3, db4
    crear pkg, diagram, "modelos_ciencia_datos.10045_md_cobr_cobromejorcanalmovil_umm.tbl_10045_pred_cobromejorcanalmovil_20260", 50, 20, db1
    crear pkg, diagram, "modelos_ciencia_datos.10028_md_cobr_cobranzamovil_umm.10028_segmentacion_flujo_automatico_202512", 50, 80, db2
    crear pkg, diagram, "modelos_ciencia_datos.stage.Management_df_hogar", 50, 140, db3
    crear pkg, diagram, "modelos_ciencia_datos.10012_md_cobr_cobranzafijoumm.MejorCanalContacto", 50, 200, db4

    dim dr1, dr2, dr3, dr4
    crear pkg, diagram, "SYSADM_CONTACT_ALL", 50, 300, dr1
    crear pkg, diagram, "SYSADM_CUSTOMER_ALL", 50, 360, dr2
    crear pkg, diagram, "SYSADM_CAMPAIGN_ALL", 50, 420, dr3
    crear pkg, diagram, "SYSADM_INFO_REFERENCIAL_PAGO", 50, 480, dr4

    dim rr1, rr2, rr3
    crear pkg, diagram, "CABLEDTA.SUBSADDL", 50, 580, rr1
    crear pkg, diagram, "CABLEDTA.SUBSMSTR", 50, 640, rr2
    crear pkg, diagram, "CABLEDTA.MONTHTRN", 50, 700, rr3

    dim as1, as2
    crear pkg, diagram, "Integracion_cob_movimientos", 50, 780, as1
    crear pkg, diagram, "Integracion_cob_credito", 50, 840, as2

    dim mp1
    crear pkg, diagram, "CON_API_PAGO_InsertarPago", 50, 920, mp1

    '=========================
    ' CAPA 2 - DLO
    '=========================
    dim d1, d2, d3, d4, d5, d6, d7, d8
    crear pkg, diagram, "DS_AZURE_TBL_MOVIL_COBRANZA_MODELO_CANAL", 350, 20, d1
    crear pkg, diagram, "DS_AZURE_TBL_MOVIL_COBRANZA_MODELO_MAESTRO", 350, 80, d2
    crear pkg, diagram, "DS_AZURE_TBL_FIJA_COBRANZA_MODELO_COMPORTAMIENTO", 350, 140, d3
    crear pkg, diagram, "DS_AZURE_TBL_FIJA_COBRANZA_MODELO_CANAL", 350, 200, d4

    crear pkg, diagram, "DS_AZURE_TBL_MOVIL_COBRANZA_CONTACT_ALL", 350, 260, d5
    crear pkg, diagram, "DS_AZURE_TBL_MOVIL_COBRANZA_CUSTOMER_ALL", 350, 320, d6
    crear pkg, diagram, "DS_AZURE_TBL_COBRANZA_CAMPAIGNS_ALL", 350, 380, d7
    crear pkg, diagram, "DS_AZURE_TBL_MOVIL_COBRANZA_REFERENCIA_PAGO", 350, 440, d8

    dim d9, d10, d11, d12, d13, d14, d15, d16
    crear pkg, diagram, "DS_SFTP_FILE_COBRANZA_EXCLUSIONES_EDAD_MORA", 350, 520, d9
    crear pkg, diagram, "DS_SFTP_FILE_COBRANZA_EXCLUSIONES_SCORE_DEV", 350, 580, d10
    crear pkg, diagram, "DS_SFTP_FILE_COBRANZA_EXCLUSIONES_NO_ABONADOS_DEV", 350, 640, d11
    crear pkg, diagram, "DS_SFTP_FILE_COBRANZA_EXCLUSIONES_CUENTAS_GEV", 350, 700, d12
    crear pkg, diagram, "DS_SFTP_FILE_COBRANZA_EXCLUSIONES_BAJA_IGUALAR", 350, 760, d13
    crear pkg, diagram, "DS_SFTP_FILE_COBRANZA_EXCLUSIONES_LINEAS_TELEFONICAS", 350, 820, d14
    crear pkg, diagram, "DS_SFTP_FILE_COBRANZA_EXCLUSIONES_CAM_TIGO", 350, 880, d15
    crear pkg, diagram, "DS_SFTP_FILE_COBRANZA_EXCLUSIONES_SALDA_FIJA", 350, 940, d16

    dim d17, d18
    crear pkg, diagram, "DS_SFTP_FILE_COBRANZA_CRONOGRAMA", 350, 1000, d17
    crear pkg, diagram, "DS_SFTP_FILE_COBRANZA_TRANSACCION", 350, 1060, d18

    '=========================
    ' CAPA 3 - TRANSFORM
    '=========================
    dim t1, t2, t3
    crear pkg, diagram, "Base Movil", 700, 200, t1
    crear pkg, diagram, "Base Fija", 700, 300, t2
    crear pkg, diagram, "Base Ascard", 700, 400, t3

    '=========================
    ' CAPA 4 - DMO
    '=========================
    dim m1, m2, m3, m4, m5, m6, m7
    crear pkg, diagram, "Individual", 1000, 200, m1
    crear pkg, diagram, "Contact Point Address", 1000, 260, m2
    crear pkg, diagram, "Contact Point Email", 1000, 320, m3
    crear pkg, diagram, "Contact Point Phone", 1000, 380, m4
    crear pkg, diagram, "Collection Plan", 1000, 440, m5
    crear pkg, diagram, "Party Identification", 1000, 500, m6
    crear pkg, diagram, "Payment Request", 1000, 560, m7

    '=========================
    ' CAPA 5 - SEGMENTACION
    '=========================
    dim s1, s2, s3, s4
    crear pkg, diagram, "SEG_COBRANZA_RECUPERACION_1", 1300, 260, s1
    crear pkg, diagram, "SEG_COBRANZA_PROACTIVO_1", 1300, 320, s2

    crear pkg, diagram, "ACT_SEG_COBRANZA_RECUPERACION_1", 1500, 260, s3
    crear pkg, diagram, "ACT_SEG_COBRANZA_PROACTIVO_1", 1500, 320, s4

    '=========================
    ' RELACIONES
    '=========================
    link db1, d1
    link db2, d2
    link db3, d3
    link db4, d5

    link dr1, d5
    link dr2, d6
    link dr3, d7
    link dr4, d8

    link d1, t1
    link d2, t2
    link d5, t1
    link d6, t2

    link t1, m1
    link t1, m3
    link t1, m4

    link t2, m1
    link t2, m2

    link m1, s1
    link m1, s2

    link s1, s3
    link s2, s4

    Repository.ReloadDiagram diagram.DiagramID

    Session.Output "✔ Diagrama generado correctamente"

end sub

main