sap.ui.define([
    "sap/ui/core/UIComponent",
    "zficuststat/model/models"
], (UIComponent, models) => {
    "use strict";

    return UIComponent.extend("zficuststat.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // set the device model
            this.setModel(models.createDeviceModel(), "device");
            this.setModel(new sap.ui.model.json.JSONModel(), "LocalModel");
            this.setModel(new sap.ui.model.json.JSONModel(), "customer");
            this.setModel(new sap.ui.model.json.JSONModel(), "defineconditions");

            // enable routing
            this.getRouter().initialize();
            this.setModel(new sap.ui.model.json.JSONModel,"local");
        }
    });
});