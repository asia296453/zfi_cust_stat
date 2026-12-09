
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/Token",
    "sap/m/MessageBox",
    "sap/m/PDFViewer",
    "sap/m/Input",
    "sap/m/Column",
    "sap/m/Label",
    "sap/m/ColumnListItem",
    "sap/m/Text",
     "sap/ui/comp/valuehelpdialog/ValueHelpDialog",
     "sap/ui/comp/filterbar/FilterBar",
    "sap/ui/comp/filterbar/FilterGroupItem"
], function (Controller, Fragment, JSONModel, Filter, FilterOperator, Token, MessageBox , PDFViewer,Input,Column,Label,ColumnListItem,Text,ValueHelpDialog , FilterBar,
    FilterGroupItem) {
    "use strict";
    return Controller.extend("zficuststat.controller.Main", {
        onInit() {
            this._pdfViewer = new PDFViewer({"isTrustedSource" : true});
            this.getView().addDependent(this._pdfViewer);
            this._oVHConfig = {};
             this._oSource = null;
            var dToday = new Date();
            var dFirstOfMonth = new Date(dToday.getFullYear(), dToday.getMonth(), 1);
            var oFilterModel = new JSONModel({
                CompanyCode: "",
                Division: "",
                Status:"A",
                Customers: [],
                FromDate: dFirstOfMonth,
                ToDate: dToday,
                MaxDate: dToday,
                FromDateA: dFirstOfMonth,
                ToDateA: dToday,
                FromDateO: dFirstOfMonth,
                ToDateO: dToday,
                FromDateC: dFirstOfMonth,
                ToDateC: dToday,
                ShowDateFieldA:true,
                ShowDateFieldO:false,
                ShowDateFieldC:false
            });
            this.getView().setModel(oFilterModel, "filter");
 
            this.getOwnerComponent().getModel("local").setProperty("/searchcust","");
            this.byId("fbCustomer").getFilterGroupItems()[5].setVisible(false);
            this.byId("fbCustomer").getFilterGroupItems()[6].setVisible(false);
        },
        _openValueHelp: async function () {
         if (!this._oValueHelpDialog) {

        this._oValueHelpDialog = await Fragment.load({
            id: this.getView().getId(),
            name: "zficuststat.fragment.ValueHelp",
            controller: this
        });
        this.getView().addDependent(this._oValueHelpDialog);
    }
    this._bindValueHelp();
    var oTable = this.byId("tblValueHelp");

oTable.setMode(
    this._oVHConfig.multiSelect ?
    "MultiSelect" :
    "SingleSelectLeft"
);
    this._oValueHelpDialog.setTitle(this._oVHConfig.title);
    this._oValueHelpDialog.open();
},

        onStatusChange: function (oEvent) {
            var sSelectedKey = oEvent.getSource().getSelectedKey();

            if (sSelectedKey === 'A') {
                this.getView().getModel("filter").getData().ShowDateFieldA =  true;
                this.getView().getModel("filter").getData().ShowDateFieldO =  false;
                this.getView().getModel("filter").getData().ShowDateFieldC =  false;
                
                this.byId("fbCustomer").getFilterGroupItems()[4].setVisible(true);
                this.byId("fbCustomer").getFilterGroupItems()[5].setVisible(false);
                this.byId("fbCustomer").getFilterGroupItems()[6].setVisible(false);
            }
            else if (sSelectedKey === 'O') {
                this.getView().getModel("filter").getData().ShowDateFieldA =  false;
                this.getView().getModel("filter").getData().ShowDateFieldO =  true;
                this.getView().getModel("filter").getData().ShowDateFieldC =  false;

                this.byId("fbCustomer").getFilterGroupItems()[4].setVisible(false);
                this.byId("fbCustomer").getFilterGroupItems()[5].setVisible(false);
                this.byId("fbCustomer").getFilterGroupItems()[6].setVisible(true);
            }
            else if (sSelectedKey === 'C') {
                this.getView().getModel("filter").getData().ShowDateFieldA =  false;
                this.getView().getModel("filter").getData().ShowDateFieldO =  false;
                this.getView().getModel("filter").getData().ShowDateFieldC = true;

                this.byId("fbCustomer").getFilterGroupItems()[4].setVisible(false);
                this.byId("fbCustomer").getFilterGroupItems()[5].setVisible(true);
                this.byId("fbCustomer").getFilterGroupItems()[6].setVisible(false);
            }

            this.getView().getModel("filter").refresh(true);

        },
        onCompanyCodeValueHelp: function (oEvent) {
         this._oSource = oEvent.getSource();
         this._oVHConfig = { entitySet: "/CompanyCodeSet",key: "Bukrs",  description: "Butxt", title: "Select Company Code", multiSelect: false};
    this._openValueHelp();
},
onCustomerValueHelp: function (oEvent) { this._oSource = oEvent.getSource();
     this._oVHConfig = { entitySet: "/CustomerNoSet", key: "Kunnr", description: "Name1", title: "Select Customer",  multiSelect: true};
    this._openValueHelp();
},
onDivisionValueHelp: function (oEvent) {
    this._oSource = oEvent.getSource();
    this._oVHConfig = { entitySet: "/DivisionSet", key: "Spart", description: "Vtext", title: "Select Division", multiSelect: false};
    this._openValueHelp();
},
        _bindValueHelp: function () {
            var oTable = this.byId("tblValueHelp");
            oTable.removeAllItems();
            var oTemplate = new sap.m.ColumnListItem({
                cells: [
                    new sap.m.Text({ text: "{vh>" + this._oVHConfig.key + "}" }),
                    new sap.m.Text({ text: "{vh>" + this._oVHConfig.description + "}" })
                ]
            });
            this.getView().getModel().read(this._oVHConfig.entitySet, {
                success: function (oData) {
                    this._aValueHelpData = oData.results;
                    var oVHModel = new JSONModel({ results: this._aValueHelpData });
                    oTable.setModel(oVHModel, "vh");
                    oTable.bindItems({ path: "vh>/results", template: oTemplate });
                }.bind(this)
            });
        },
        onValueHelpSearch: function (oEvent) {
            var sValue = oEvent.getParameter("newValue");
            var oVH = this.byId("tblValueHelp").getModel("vh");

            if (!sValue) {
                oVH.setProperty("/results", this._aValueHelpData);
                return;
            }
            sValue = sValue.toLowerCase();
            var aFiltered = this._aValueHelpData.filter(function (oItem) {
                return String(oItem[this._oVHConfig.key]).toLowerCase().includes(sValue) ||
                    String(oItem[this._oVHConfig.description]).toLowerCase().includes(sValue);
            }.bind(this));
            oVH.setProperty("/results", aFiltered);
        },
        onValueHelpCancel: function () {
            this._oValueHelpDialog.close();
        },
onValueHelpOk: function () {
    var oTable = this.byId("tblValueHelp");
    var oControl = this._oSource;
    if (this._oVHConfig.multiSelect) {
        var aItems = oTable.getSelectedItems();
        oControl.removeAllTokens();
        aItems.forEach(function (oItem) {
            var oData = oItem.getBindingContext("vh").getObject();
            oControl.addToken(new Token({
                key: oData[this._oVHConfig.key],
                text: oData[this._oVHConfig.description] +
                      " (" + oData[this._oVHConfig.key] + ")"
            }));
        }.bind(this));
    } else {
        var oItem = oTable.getSelectedItem();
        if (!oItem) {
            return;
        }
        var oData = oItem.getBindingContext("vh").getObject();
        oControl.setValue(oData[this._oVHConfig.key]);
        if (oControl.getBinding("value")) {
            oControl.getBinding("value").setValue(oData[this._oVHConfig.key]);
        }
    }
    this._oValueHelpDialog.close();
},
        onDateRangeChange: function (oEvent) {
            var oDRS = oEvent.getSource();
            var bValid = oEvent.getParameter("valid");
            if (bValid && oDRS.getDateValue()) {
                oDRS.setValueState("None");
            } else {
                oDRS.setValueState("Error");
                oDRS.setValueStateText("Enter a valid date");
            }
        },
        onMultiInputChange: function (oEvent) {
            var oMultiInput = oEvent.getSource();
            var sValue = oMultiInput.getValue();

            if (!sValue) {
                return;
            }

            var aValues = sValue.split(/[,;\n\r\t]+/);

            aValues.forEach(function (sItem) {
                sItem = sItem.trim();

                if (sItem) {
                    var bExists = oMultiInput.getTokens().some(function (oToken) {
                        return oToken.getKey() === sItem;
                    });

                    if (!bExists) {
                        oMultiInput.addToken(new sap.m.Token({
                            key: sItem,
                            text: sItem
                        }));
                    }
                }
            });

            oMultiInput.setValue("");
        },
        onSearch: function () {
            var oView = this.getView();
            var oFilter = oView.getModel("filter").getData();
            var oDRS = this.byId("drsDate");
            var aTokens = this.byId("customerInput").getTokens();
            var dFrom = oDRS.getDateValue();
            var dTo = oDRS.getSecondDateValue() || dFrom;
            var aErrors = [];
            if (!oFilter.CompanyCode) { aErrors.push("Company Code"); }
            if (!aTokens.length) { aErrors.push("Customer"); }
            // if (!oFilter.Division) { aErrors.push("Division"); }
            if (!oFilter.Status) { aErrors.push("Status"); }
            if (!dFrom || oDRS.getValueState() === "Error") {
                oDRS.setValueState("Error");
                oDRS.setValueStateText("Enter a valid date");
                aErrors.push("Date Range");
            }
            if (aErrors.length) {
                MessageBox.error("Please fill: " + aErrors.join(", "));
                return;
            }
            // var sFrom = this._formatDate(dFrom);   
            // var sTo   = this._formatDate(dTo);     

            var oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
                pattern: "yyyyMMdd"
            });

            var sFrom = oDateFormat.format(dFrom);
            var sTo = oDateFormat.format(dTo);
            
            var oDateFilter = (sFrom === sTo)
                ? new Filter("Budat", FilterOperator.EQ, sFrom)
                : new Filter({
                    path: "Budat",
                    operator: FilterOperator.BT,
                    value1: sFrom,
                    value2: sTo
                });
            var aFilters = [
                new Filter("Bukrs", FilterOperator.EQ, oFilter.CompanyCode),
                // new Filter("Spart", FilterOperator.EQ, oFilter.Division),
                oDateFilter,
                new Filter({
                    filters: aTokens.map(function (oToken) {
                        return new Filter("Kunnr", FilterOperator.EQ, oToken.getKey());
                    }),
                    and: false
                })
            ];
           // oView.setBusy(true);
            
            var okunr = [];
            var skunrvalue = "";
            var obtflag = false;
            aTokens.map(function (oToken) {
                if(oToken.data("range") !== null){
                    var oRange = oToken.data("range");
                    if (oRange) {
                        obtflag = true;
                        if(oRange.value2 !== null){                            
                            skunrvalue = oRange.value1+"-"+oRange.value2;
                        }else{
                            skunrvalue = oRange.value1 ;
                        }
                    }
                }else{
                    okunr.push(oToken.getKey());
                }
            });
            if (obtflag) {
                var skunnrstring = skunrvalue;
            }
            else {
                var skunnrstring = okunr.join(",");
            }
           
            var sstring = "";
            var sname = 'Customer Statement';
            if(skunnrstring.indexOf(",") === -1 && skunnrstring.indexOf("-")  === -1 ){
                debugger;
                skunnrstring = skunnrstring +"," + "";
            }
            debugger;
            sstring = "Bukrs='" + oFilter.CompanyCode + "',Kunnr='" + skunnrstring + "',Status='" + oFilter.Status + "',Spart='" + oFilter.Division + "',FromDate='" + sFrom + "',ToDate='" + sTo + "'";
            sstring = "/sap/opu/odata/sap/ZFI_CUST_STATEMENT_SRV/FormSet(" + sstring + ")/$value"

            console.log("PDF URL:", sstring);

            this._pdfViewer.setSource(sstring);
            this._pdfViewer.setTitle(sname);
            this._pdfViewer.open();

            // oView.getModel().read("/FormSet", {
            //     filters: aFilters,
            //     success: function (oData) {
            //         oView.setBusy(false);
            //     },
            //     error: function () {
            //         oView.setBusy(false);
            //         MessageBox.error("Failed to load customer statement");
            //     }
            // });
        },

        onCustomerValueHelpNew: function () {
            debugger;
            this.oSearchField = "";
            var oView = this.getView();
            var oModel = oView.getModel();
            // oView.byId("customerInput").setTokens([]);
            if (!this._oCustomerVHD) {

                // Create Value Help Dialog
                this._oCustomerVHD = new ValueHelpDialog({
                    title: "Select Customer",
                    supportMultiselect: true,
                    supportRanges: true,
                    supportRangesOnly: false,
                    key: "Kunnr",
                    descriptionKey: "Name1",
                    ok: function (oEvent) {

                        var aTokens = oEvent.getParameter("tokens");

                        oView.byId("customerInput")
                            .setTokens(aTokens);

                        this.close();

                    },

                    cancel: function () {
                        this.close();
                    },

                    afterClose: function (e) {
                        debugger;
                    }

                });

                this._oCustomerVHD.setRangeKeyFields([
                    {
                        key: "Kunnr",
                        label: "Customer Number"
                    }
                ]);
                // Filter Bar
             this.oSearchField = new Input({
                    placeholder: "Search Customer Number / Name",
                    width: "100%",
                    value:"{local>/searchcust}",
                    submit: function (oEvent) {
                        this._searchCustomers(
                            oEvent.getSource().getValue()
                        );
                    }.bind(this)
                });

                var oFilterBar = new FilterBar({
                    advancedMode: true,
                    filterBarExpanded: true,
                    filterGroupItems: [
                        new FilterGroupItem({
                            groupName: "Basic",
                            name: "Customer",
                            label: "Customer",
                            control: this.oSearchField
                        })
                    ],

                    search: function (oEvent) {
                        var sValue = this.oSearchField.getValue();
                        this._searchCustomers(sValue);
                    }.bind(this)
                });

                this._oCustomerVHD.setFilterBar(oFilterBar);

                // Table
                var oTable = this._oCustomerVHD.getTable();

                oTable.setModel(oModel);

                if (oTable.bindRows) {

                    // Desktop table
                    oTable.addColumn(new sap.ui.table.Column({
                        label: new sap.m.Label({
                            text: "Customer Number"
                        }),
                        template: new sap.m.Text({
                            text: "{Kunnr}"
                        })
                    }));

                    oTable.addColumn(new sap.ui.table.Column({
                        label: new sap.m.Label({
                            text: "Customer Name"
                        }),
                        template: new sap.m.Text({
                            text: "{Name1}"
                        })
                    }));

                    // Bind OData entity set
                    oTable.bindRows({
                        path: "/CustomerNoSet"
                    });

                } else {

                    // Responsive table
                    oTable.addColumn(new sap.m.Column({
                        header: new sap.m.Label({
                            text: "Customer Number"
                        })
                    }));

                    oTable.addColumn(new sap.m.Column({
                        header: new sap.m.Label({
                            text: "Customer Name"
                        })
                    }));

                    oTable.bindItems({
                        path: "/CustomerNoSet",
                        template: new sap.m.ColumnListItem({
                            cells: [
                                new sap.m.Text({
                                    text: "{Kunnr}"
                                }),
                                new sap.m.Text({
                                    text: "{Name1}"
                                })
                            ]
                        })
                    });

                }

                this._oCustomerVHD.update();

                // Store references
                this._oCustomerVHD._searchField = this.oSearchField;
            }
            //begin
            // Clear dialog tokens
           // this._oCustomerVHD.setTokens([]);

            
            //end
            // Set existing tokens

            // var aTokens = oView.byId("customerInput").getTokens();
            // this._oCustomerVHD.setTokens(aTokens);


            var oCustomerInput = oView.byId("customerInput");
            var aTokens11 = oCustomerInput.getTokens();

            var aUniqueTokens = [];
            var oExistingKeys = {};

            aTokens11.forEach(function (oToken) {
                var sKey = oToken.getKey();

                if (!oExistingKeys[sKey]) {
                    oExistingKeys[sKey] = true;
                    aUniqueTokens.push(oToken);
                }
            });

            oCustomerInput.setTokens(aUniqueTokens);
            


            this._oCustomerVHD.setModel(oModel);


            this._oCustomerVHD.open();

        },

        // Search Customers
        _searchCustomers: function (sValue) {

            var oTable = this._oCustomerVHD.getTable();

            var aFilters = [];

            if (sValue) {

                aFilters.push(new Filter({
                    filters: [
                        new Filter(
                            "Name1",
                            FilterOperator.EQ,
                            sValue
                        )
                        // ,
                        // new Filter(
                        //     "Name1",
                        //     FilterOperator.Contains,
                        //     sValue
                        // )
                    ],
                    and: false
                }));

            }

            if (oTable.bindRows) {

                oTable.getBinding("rows").filter(aFilters);

            } else {

                oTable.getBinding("items").filter(aFilters);

            }

        }
    });
});