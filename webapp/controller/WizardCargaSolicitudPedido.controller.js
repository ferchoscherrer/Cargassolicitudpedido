sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "cotemar/cargasolicitudpedido/controller/BaseController",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageStrip",
  ],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, BaseController, MessageToast, JSONModel, MessageStrip) {
    "use strict";

    return BaseController.extend(
      "cotemar.cargasolicitudpedido.controller.WizardCargaSolicitudPedido",
      {
        // Test
        onInit: function () {
          this._wizard = this.byId("cargaSolpeWizard");
          this.getRouter().navTo("wizardCargaSolicitudPedido", {}, true);
          var sURL = this.getBaseURL() + "/user-api/attributes";
          $.get({
            url: sURL,
          }).then((resp) => {
            var userLoginName = resp?.Nickname
              ? resp?.Nickname[0]
              : resp?.login_name[0];
            this.getView()
              .getModel("userApi")
              .setProperty(
                "/loginName",
                `${userLoginName?.substring(0, 12)?.toUpperCase()}`
              );
          });

          var oModelTable = new JSONModel({});
          this.getView().setModel(oModelTable, "oBindTable");

          var oModelMessages = new JSONModel({});
          this.getView().setModel(oModelMessages, "message");

          var oModelConfig = new JSONModel({
            num_columns: "",
            fileUploaded: {},
          });
          this.getView().setModel(oModelConfig, "oViewConfig");
        },

        //Cuando se solucione el Error de Id Duplicado cuando se realiza el discadprogress descomentar
        onChangeFile: function (oEvent) {
          var oFileUploader = oEvent.getParameter("files")[0];
          this.getView()
            .getModel("oViewConfig")
            .setProperty("/fileUploaded", oFileUploader);
        },

        onPressSiguienteListCreated: async function () {
          var sNameFileUploader = this.getView().byId("fileUploader").mProperties.value;
      
          if (sNameFileUploader !== "") {
              // Verificar la extensión del archivo
              var aAllowedExtensions = [".xlsx", ".xls"];
              var bIsValidExtension = aAllowedExtensions.some(function (ext) {
                  return sNameFileUploader.endsWith(ext);
              });
      
              if (bIsValidExtension) {
                  // Se cargó el archivo correctamente y tiene la extensión correcta
                  this.identifyFileLoaded();
              } else {
                  // El archivo no tiene la extensión correcta
                  var oDialog = new sap.m.Dialog({
                      title: this.getResourceBundle().getText("msgFormatoIncorrectoTitulo"),
                      type: sap.m.DialogType.Message,
                      state: sap.ui.core.ValueState.Error,
                      content: new sap.m.Text({
                          text: this.getResourceBundle().getText("msgFormatoIncorrectoTexto")
                      }),
                      beginButton: new sap.m.Button({
                          text: this.getResourceBundle().getText("btnOk"),
                          press: function () {
                              oDialog.close();
                          }
                      }),
                      afterClose: function () {
                          oDialog.destroy();
                      }
                  });
                  oDialog.open();
              }
          } else {
              // No se cargó el archivo
              MessageToast.show(
                  this.getResourceBundle().getText("msgDebeCargarFile")
              );
          }
      },

        onPressSiguienteNumberSolpe: function () {
          this.getView().byId("cargaSolpeWizard").nextStep();
          this.getView().byId("idSiguienteNumberSolpe").setVisible(false);
          this.getView().byId("dynamicPage").setBusy(true);
          this.createNumberSolped();
        },

        //Descomentar cuando se solucione el Error de Id Duplicado al realizar el discadprogress
        onPressFinalizar: function () {
          window.location.reload();
        },

        createNumberSolped: function () {
          var bRadioButtonServicioLogistico = this.getView()
            .byId("idradioBtnServicioLogistico")
            .getSelected();
          var bRadioButtonServicio = this.getView()
            .byId("idradioBtnServicios")
            .getSelected();
          var bRadioButtonMateriales = this.getView()
            .byId("idradioBtnMateriales")
            .getSelected();

          if (bRadioButtonServicioLogistico) {
            /////////////////////////////////////////////
            ///////  Servicios Logistico  ///////////////
            /////////////////////////////////////////////
            var oTableGroupServicioLogico = this.getView()
              .byId("idTableServiciosLogistico")
              .getItems();
            var sEntityServicio = "/headerSolPedSrvSet";
            this.readTableItems(oTableGroupServicioLogico, sEntityServicio);
          }

          if (bRadioButtonServicio) {
            /////////////////////////////////////////////
            //////////    Servicios       ///////////////
            /////////////////////////////////////////////
            var oTableGroupServicio = this.getView()
              .byId("idTableServicios")
              .getItems();
            var sEntityServicio = "/headerSolPedSrvSet";
            this.readTableItems(oTableGroupServicio, sEntityServicio);
          }

          if (bRadioButtonMateriales) {
            /////////////////////////////////////////////
            //////////    Materiales      ///////////////
            /////////////////////////////////////////////
            var oTableGroupMaterial = this.getView()
              .byId("idTableMateriales")
              .getItems();
            var sEntityMaterial = "/headerSolPedMatSet";
            this.readTableItems(oTableGroupMaterial, sEntityMaterial);
          }
        },

        readTableItems: function (oTableGroup, sEntity) {
          var aRegisterTable = [];
          var bRadioButtonServicioLogistico = this.getView()
            .byId("idradioBtnServicioLogistico")
            .getSelected();
          var bRadioButtonServicio = this.getView()
            .byId("idradioBtnServicios")
            .getSelected();
          var bRadioButtonMateriales = this.getView()
            .byId("idradioBtnMateriales")
            .getSelected();

          oTableGroup.forEach((element) => {
            var oExiste = element?.getBindingContext("oBindTable")?.getObject();
            if (oExiste) {
              aRegisterTable.push(
                element?.getBindingContext("oBindTable")?.getObject()
              );
            }
          });

          // Algoritmo 1: Conocer los distintos 'agrupadorSolped'
          const items = aRegisterTable;
          const aAgrupadoresSolped = items.map(e => e.idNroControl);
          const aDistinctAgrupadoresSolped = [...new Set(aAgrupadoresSolped)];
          
          console.log(aDistinctAgrupadoresSolped);
          
          let aGroupTable = [];
          for (let agrupadorSolped of aDistinctAgrupadoresSolped) {
            
            // Algoritmo 2: Filtrar por cada 'agrupadorSolped' los items.
            const aFilteredItems = items.filter(e => e.idNroControl === agrupadorSolped);
            console.log(`ID ${agrupadorSolped}:`)
            console.log(aFilteredItems);
            aGroupTable.push(...aFilteredItems);

            // Format Objects
            this.formatItemsFromTable(aGroupTable);

            // Si es Materiales, elimino 'precioBruto'
            if (bRadioButtonMateriales) {
              aGroupTable.forEach(el => {
                delete el.precioBruto;
              })
            }

            // Check option selected and process.
            if (aGroupTable.length) {
              if (bRadioButtonServicio) {
                var oValues = {
                  idNroControl: aGroupTable[0].idNroControl,
                  claseDoc: aGroupTable[0].claseDoc,
                  headerToItemSrvNav: aGroupTable,
                };
              }
              if (bRadioButtonServicioLogistico) {
                var oValues = {
                  idNroControl: aGroupTable[0].idNroControl,
                  claseDoc: aGroupTable[0].claseDoc,
                  headerToItemSrvNav: aGroupTable,
                };
              }
              if (bRadioButtonMateriales) {
                var oValues = {
                  idNroControl: aGroupTable[0].idNroControl,
                  claseDoc: aGroupTable[0].claseDoc,
                  headerToItemMatNav: aGroupTable,
                };
              }

              this.confirmCreate(oValues, sEntity);
            }
            aGroupTable = [];
          }

        },

        formatItemsFromTable: function (aGroupTable) {
          aGroupTable.forEach(elem => {
            if (elem.fechaEntrega.includes(".") || elem.fechaEntrega.includes("/")) {
              var sfecha = elem.fechaEntrega
                .replace(".", "/")
                .replace(".", "/")
                .split("/");
              elem.fechaEntrega = new Date(
                `${sfecha[1]}/${sfecha[0]}/${sfecha[2]}`
              )
                .toISOString()
                .split(".")[0];
            }
            // Si existe la propiedad, remover el caracter '\r', 
            // dejando los 10 caracteres.
            if (elem.centroCosto && elem.centroCosto.length > 10) {
              elem.centroCostos = elem.centroCostos.substr(0,10);
            }
            elem.precio == "" ? (elem.precio = "0") : null;
            elem.precioBruto = elem.precioBruto 
              ? elem?.precioBruto?.replace(",", ".")
              : "";
            elem.cantidadSign
              ? (elem.cantidadSign = `${Number(elem.cantidadSign)}`)
              : null;
            elem.cantidadSol
              ? (elem.cantidadSol = `${Number(elem.cantidadSol)}`)
              : null;
            delete elem.undefined;
            for (const property in elem) {
              let value = elem[property];
              if (value !== undefined && value !== null) {
                value = String(value);
                value?.includes("\r")
                  ? (value = value.replace("\r", ""))
                  : null;
              }
            }
            elem.idNroControl = elem.idNroControl.toString(); 
          })

          console.log(aGroupTable);
        },

        confirmCreate: function (oValues, sCargaSolpedPath) {
          var oModel = this.getView().getModel();
          var oDynamicPage = this.getView().byId("dynamicPage");
          oValues.Bname = this.getView()
            .getModel("userApi")
            .getData().loginName;
          oModel.setUseBatch(false);

          oModel.create(sCargaSolpedPath, oValues, {
            success: function (data, response) {
              var posicion = 1;
              var sMessage = "";
              while (response.headers[`message0${posicion}`]) {
                if (sMessage == "") {
                  sMessage = response.headers[`message0${posicion}`];
                } else {
                  sMessage =
                    sMessage + " - " + response.headers[`message0${posicion}`];
                }
                posicion++;
              }
              var sType = "";
              sMessage.includes("errores")
                ? (sType = "Error")
                : (sType = "Success");
              oDynamicPage.setBusy(false);
              this.messageStripSolped(sType, sMessage);
            }.bind(this),
            error: function (error) {
              
              var aMessages = [];
              
              // Ésta lógica no está desarrollada del todo bien.
              // En un caso en particular, arroja excepción al intentar parsear a JSON.
              // Así como falla en un caso, puede hacerlo en otros.
              // Por eso, implemento un try catch (provisorio) para no borrar lo que ya estaba.
              // Si hay algun error, lo manejo con un mensaje genérico.
              try {
                var aMessageGral = JSON.parse(error.responseText).error.message
                .value;
                var aMessageDetail = JSON.parse(error.responseText).error
                  .innererror.errordetails;

                if (aMessageDetail.length) {
                  aMessageDetail.forEach((element) => {
                    var sCodeMessage = "";
                    element.code
                      ? (sCodeMessage = `E ${element.code.replace("/", "")}: ${element.message
                        }`)
                      : (sCodeMessage = `${element.message}`);
                    aMessages.push(sCodeMessage);
                  });
                  // oDynamicPage.setBusy(false);
                } else {
                  aMessages.push(aMessageGral);
                  // oDynamicPage.setBusy(false);
                }
                
              } 
              
              catch (err) {
                let errMsg = error.responseText || "Hubo un error inesperado."
                aMessages.push(errMsg);
              }

              finally {
                var sType = "Error";
                this.messageStripSolped(sType, aMessages);
                oDynamicPage.setBusy(false);
              }
              
            }.bind(this),
          });
        },

        messageStripSolped: function (sType, Messages) {
          var sTextMessage = "";
          if (typeof Messages == "string") {
            sTextMessage = Messages;
          } else {
            Messages.forEach((element) => {
              if (sTextMessage == "") {
                sTextMessage = element;
              } else {
                !element.includes("Se ha producido una excepción")
                  ? (sTextMessage = `${sTextMessage} - ${element}`)
                  : null;
              }
            });
          }

          var oWizardStep3 = this.getView().byId("oVerticalContent");
          var oMsgStrip = new MessageStrip({
            text: sTextMessage,
            showCloseButton: false,
            showIcon: true,
            type: sType,
          });
          oWizardStep3.addContent(oMsgStrip);
        },
      }
    );
  }
);
