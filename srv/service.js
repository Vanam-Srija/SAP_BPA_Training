const cds = require('@sap/cds');

module.exports = cds.service.impl(async function () {
  const { Requests } = this.entities;

     const db = await cds.connect.to('db');

     this.on('sendforapproval', async (req) => {
      const requestId = req.data.requestid; 
  
      console.log('Request ID:', requestId);
  
      try {
        // Fetch Request Deails
        const payload_bpa_header = await SELECT.one.from(Requests).where({ requestid: requestId });
        
        if (!payload_bpa_header) {
          return req.reject(404, `Request ID ${requestId} not found`);
        }
    
        const product_api = await cds.connect.to('WFDestination');

        let payload = {
          "definitionId": "us10.b9821c3ctrial.capmtobpa.bPAProcess",
          "context": {
              "request": {
                 "Request": {
                "requestid": payload_bpa_header.requestid,
                "requestno": payload_bpa_header.requestno,
                "requestdesc": payload_bpa_header.requestdesc,
                "requestby": payload_bpa_header.requestby,
                "totalprice": payload_bpa_header.totalprice,
                "status": payload_bpa_header.status
          }
        }
        }
        };

        let oResult = await product_api.tx(req).post('/workflow/rest/v1/workflow-instances', payload);
        console.log("Workflow Response:", oResult);
        req.reply({ message: "Approval process initiated successfully!" });
  
      } catch (error) {
        console.error('Error triggering workflow:', error);
        req.reject({ message: `Error: ${error.message}` });
      }
    });


  

  this.on('approveRequest', async (req) => {
    try {

      const { requestid, status } = req.data;

      if (!requestid) {
        return req.error(400, "Missing requestid");
      }

      const entity = "my.company.Requests";

      console.log("triggering");

      const result = await db.run(
        SELECT.from(entity).where({ requestid })
      );

      if (!result.length) {
        return req.error(404, "Request not found");
      }

      // Update status for that particular request id
      await db.run(
        UPDATE(entity)
          .set({ status: status })
          .where({ requestid })
      );

      return {
        requestid,
        status
      };

    } catch (error) {
      return req.error(500, "Approval failed", { error: error.message });
    }
  });


});