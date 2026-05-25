sap.ui.define(
    ["sap/ui/core/mvc/Controller", "sap/m/MessageToast"],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, MessageToast) {
        "use strict";

        return Controller.extend("cotemar.cargasolicitudpedido.controller.App", {
            getRouter: function () {
                return this.getOwnerComponent().getRouter();
            },

            getBaseURL: function () {
                var appId = this.getOwnerComponent().getManifestEntry("/sap.app/id");
                var appPath = appId.replaceAll(".", "/");
                var appModulePath = jQuery.sap.getModulePath(appPath);
                return appModulePath;
            },

            getResourceBundle: function () {
                return this.getOwnerComponent().getModel("i18n").getResourceBundle();
            },

            // identifyFileLoaded: function () {
            //     //obtengo el archivo del fileUploader que se guardo en el modelo oViewConfig
            //     var file = this.getView().getModel("oViewConfig").getProperty("/fileUploaded");
            //     var reader = new FileReader();
            //     reader.onload = function (e) {
            //       var aTxtSeparadoSaltoLinea = [];
            //       var strTxt = e.target.result;
            //       aTxtSeparadoSaltoLinea = strTxt.split("\n");
            //       var aLineaSeparadaTabulador = aTxtSeparadoSaltoLinea[0].split("\t");
            //       var numColumns = aLineaSeparadaTabulador.length;
            //       this.getView().getModel("oViewConfig").setProperty("/num_columns", numColumns);

            //       this.selectRadioButton();
            //     }.bind(this);
            //     reader.readAsBinaryString(file);
            //   },

            // Compruebo cuantas columnas tiene el archivo que se cargo y lo guardo en un modelo oViewConfig.
            identifyFileLoaded: function () {
                this.oBusyDialog = new sap.m.BusyDialog({
                    text: this.getResourceBundle().getText("msgProcesandoArchivo")
                });
                this.oBusyDialog.open();
                var file = this.getView().getModel("oViewConfig").getProperty("/fileUploaded");
                if (file && window.FileReader) {
                    var reader = new FileReader();
                    reader.onload = function (e) {
                        var data = e.target.result;
                        var workbook = XLSX.read(data, { type: 'binary' });
                        var excelData = [];
                        var allColumns = new Set();

                        var bRadioButtonMateriales = this.getView().byId("idradioBtnMateriales").getSelected();

                        if (bRadioButtonMateriales) {
                            let sheetName = "MATERIALES"
                            if (workbook.SheetNames.includes(sheetName)) {
                                var sheetData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
                                    defval: "",
                                    header: 1
                                });
                                sheetData.shift();

                                // Agregar los datos al excelData
                                sheetData.forEach(function (row) {
                                    var rowObject = {};
                                    row.forEach(function (cell, index) {
                                        var colName = "Column" + (index + 1);
                                        rowObject[colName] = cell;
                                        allColumns.add(colName);
                                    });
                                    excelData.push(rowObject);
                                });
                            }
                        } else {
                            workbook.SheetNames.forEach(function (sheetName) {
                                var sheetData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
                                    defval: "",
                                    header: 1
                                });

                                sheetData.shift();

                                // Agregar los datos al excelData
                                sheetData.forEach(function (row) {
                                    var rowObject = {};
                                    row.forEach(function (cell, index) {
                                        var colName = "Column" + (index + 1);
                                        rowObject[colName] = cell;
                                        allColumns.add(colName);
                                    });
                                    excelData.push(rowObject);
                                });

                            });
                        }
                        // Configurando los datos en el modelo local
                        this.getView().getModel("oViewConfig").setProperty("/excelData", excelData);
                        this.getView().getModel("oViewConfig").refresh(true);

                        // Contar todas las columnas, incluidas las vacías
                        var numColumns = allColumns.size;
                        this.getView().getModel("oViewConfig").setProperty("/num_columns", numColumns);

                        this.selectRadioButton();
                    }.bind(this);
                    reader.onerror = function (ex) {
                        console.log(ex);
                    };
                    reader.readAsBinaryString(file);
                }
            },


            loadTableServiceLogist: function (
                aLineaSeparadaTabulador,
                aClavesObj,
                oTable
            ) {
                var aDateCurren = new Date().toISOString().split("T")[0].split("-");
                aLineaSeparadaTabulador.forEach((element, index) => {
                    oTable[aClavesObj[index]] = element;
                });
                oTable.TextHeader = aLineaSeparadaTabulador[38]
                    ? aLineaSeparadaTabulador[38]
                    : "";
                oTable.PrioUrg = aLineaSeparadaTabulador[39]
                    ? aLineaSeparadaTabulador[39]
                    : "";
                oTable.cantidadSign = Number(oTable.cantidadSign?.replace(",", "."));
                oTable.cantidadSol = Number(oTable.cantidadSol?.replace(",", "."));
                oTable.fechaEntrega === ""
                    ? null
                    : (oTable.fechaEntrega = `${aDateCurren[2]}/${aDateCurren[1]}/${aDateCurren[0]}`);
                delete oTable.undefined;
                oTable.idNroControl = Number(oTable.idNroControl);
                return oTable;
            },

            readFile: function (aClavesObj, sTipoarchivo) {
                const worksheet = XLSX;
                var aModelTable = [];

                // Obtengo el archivo del fileUploader
                var file = this.getView()
                    .getModel("oViewConfig")
                    .getProperty("/fileUploaded");

                var reader = new FileReader();

                reader.onload = function (e) {
                    var data = e.target.result;
                    var workbook = XLSX.read(data, { type: 'binary' });

                    var bRadioButtonMateriales = this.getView().byId("idradioBtnMateriales").getSelected();

                    if (bRadioButtonMateriales) {
                        let sheetName = "MATERIALES"
                        if (workbook.SheetNames.includes(sheetName)) {
                            var sheetData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
                                defval: "",
                                header: 1
                            });
                            sheetData.shift();
                            sheetData.forEach(function (row) {
                                var oTable = {};
                                if (row[0] === "") return;
                                row.forEach(function (campoTable, index) {
                                    oTable[aClavesObj[index]] = campoTable;
                                });
                                aModelTable.push(oTable);
                            }.bind(this));
                        }
                    } else {
                        workbook.SheetNames.forEach(function (sheetName) {
                            var sheetData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
                                defval: "",
                                header: 1
                            });

                            sheetData.shift();
                            sheetData.forEach(function (row) {
                                var oTable = {};
                                if (row[0] === "") return;

                                if (sTipoarchivo == "TableServicioLogistico") {
                                    oTable = this.loadTableServiceLogist(row, aClavesObj, oTable);
                                } else {
                                    row.forEach(function (campoTable, index) {
                                        oTable[aClavesObj[index]] = campoTable;
                                    });
                                    //plantilla servicios
                                    oTable.TextHeader = row[37]
                                    ? row[37]
                                    : "";
                                }

                                aModelTable.push(oTable);
                            }.bind(this));
                        }.bind(this));
                    }
                    // Deshabilito los controles del step 1
                    this.getView().byId("idSiguienteListCreated").setVisible(false);
                    this.getView().byId("fileUploader").setEnabled(false);
                    this.getView().byId("idradioBtnServicios").setEnabled(false);
                    this.getView().byId("idradioBtnServicioLogistico").setEnabled(false);
                    this.getView().byId("idradioBtnMateriales").setEnabled(false);
                    this.getView().getModel("oBindTable").setData(aModelTable);

                    this._wizard.nextStep();

                    this.oBusyDialog.close();
                }.bind(this);

                reader.readAsBinaryString(file);
            },

            loadFragments: function (sNamePath, loadTable, aClavesObj) {
                this.loadFragment(
                    {
                        name: sNamePath,
                    },
                    this
                ).then(
                    function (oFragment) {
                        this.getView().byId("idVBoxTableDynamic").addItem(oFragment);
                        sNamePath = sNamePath.split(".").pop();
                        this.readFile(aClavesObj, sNamePath);
                    }.bind(this)
                );
            },

            uploadTables: async function (numColumnExpected, aClavesObj, sNamePath) {
                var numColumnTable = this.getView()
                    .getModel("oViewConfig")
                    .getProperty("/num_columns");

                if (numColumnTable === numColumnExpected) {
                    // Cargo archivo correcto
                    // Selecciono servicios y cargo tabla de servicios
                    return this.loadFragments(
                        sNamePath,
                        this.readFile.bind(this),
                        aClavesObj
                    );
                } else {
                    MessageToast.show(
                        this.getResourceBundle().getText("msgFileIncompatible")
                    );
                    this.oBusyDialog.close();
                }
            },

            selectRadioButton: function (bRadioButtonServicio) {
                var bRadioButtonServicio = this.getView()
                    .byId("idradioBtnServicios")
                    .getSelected();
                var bRadioButtonServicioLogistico = this.getView()
                    .byId("idradioBtnServicioLogistico")
                    .getSelected();
                var bRadioButtonMateriales = this.getView()
                    .byId("idradioBtnMateriales")
                    .getSelected();

                if (bRadioButtonServicio) {
                    //selecciono servicios
                    //array debe estar ordenado igual que las columnas del archivo
                    var aClavesObjServicios = [
                        "idNroControl",
                        "posSolped",
                        "claseDoc",
                        "tipoImputacion",
                        "tipoPosicion",
                        "textoBreve",
                        "centro",
                        "almacen",
                        "cantidadSol",
                        "grupoCompras",
                        "grupoArticulos",
                        "solicitante",
                        "nroNecesidad",
                        "fechaEntrega",
                        "lineaServicio",
                        "nroServicio",
                        "cantidadSign",
                        "precioBruto",
                        "monedaELSH",
                        "reqProveedor",
                        "notaInterna",
                        "nroProvFijo",
                        "precio",
                        "monedaEBAN",
                        "claseValoracion",
                        "orgCompras",
                        "ctaMayor",
                        "elementoPEP",
                        "centroCosto",
                        "orden",
                        "fondo",
                        "centroGestor",
                        "posPresup",
                        "numDocPresup",
                        "posDocPresup",
                        "TextHeader"
                    ];
                    var sNamePathServicios =
                        "cotemar.cargasolicitudpedido.view.FragmentWizardCargaSolicitud.TableServicio";
                    this.uploadTables(38, aClavesObjServicios, sNamePathServicios);
                }

                if (bRadioButtonServicioLogistico) {
                    //array debe estar ordenado igual que las columnas del archivo
                    var aClavesObjServiciosLogisticos = [
                        "idNroControl",
                        "posSolped",
                        "claseDoc",
                        "tipoImputacion",
                        "tipoPosicion",
                        "textoBreve",
                        "centro",
                        "almacen",
                        "cantidadSol",
                        "grupoCompras",
                        "grupoArticulos",
                        "solicitante",
                        "nroNecesidad",
                        "fechaEntrega",
                        "lineaServicio",
                        "nroServicio",
                        "cantidadSign",
                        "precioBruto",
                        "monedaELSH",
                        "reqProveedor",
                        "notaInterna",
                        "nroProvFijo",
                        "precio",
                        "monedaEBAN",
                        "claseValoracion",
                        "orgCompras",
                        "ctaMayor",
                        "elementoPEP",
                        "centroCosto",
                        "orden",
                        "fondo",
                        "centroGestor",
                        "posPresup",
                        "numDocPresup",
                        "posDocPresup",
                        "TextHeader",
                        "PrioUrg",
                    ];
                    var sNamePathServicios =
                        "cotemar.cargasolicitudpedido.view.FragmentWizardCargaSolicitud.TableServicioLogistico";
                    this.uploadTables(40, aClavesObjServiciosLogisticos, sNamePathServicios);
                }

                if (bRadioButtonMateriales) {
                    //selecciono materiales
                    //array debe estar ordenado igual que las columnas del archivo
                    var aClavesObjMateriales = [
                        "idNroControl",
                        "claseDoc",
                        "posSolped",
                        "tipoImputacion",
                        "tipoPosicion",
                        "material",
                        "centro",
                        "almacen",
                        "cantidad",
                        "solicitante",
                        "nroNecesidad",
                        "fechaEntrega",
                        "textoBreve",
                        "notaInterna",
                        "nroProvFijo",
                        "precio",
                        "moneda",
                        "claseValoracion",
                        "orgCompras",
                        "ctaMayor",
                        "elementoPEP",
                        "centroCostos",
                        "orden",
                        "centroSum",
                        "almEmisor",
                        "Folio",
                        "TextHeader"
                    ];
                    var sNamePathMateriales =
                        "cotemar.cargasolicitudpedido.view.FragmentWizardCargaSolicitud.TableMaterial";
                    this.uploadTables(27, aClavesObjMateriales, sNamePathMateriales
                    );
                }
            },
        });
    }
);
