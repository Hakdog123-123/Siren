/// <reference path="../pb_data/types.d.ts" />
onRecordAfterCreateSuccess((e) => {
  // Get the escalation record with related data
  const incidentId = e.record.get("incident");
  const escalatedById = e.record.get("escalatedBy");
  
  // Fetch incident and escalating user details
  const incident = $app.findRecordById("incidents", incidentId);
  const escalatingUser = $app.findRecordById("users", escalatedById);
  
  const fromBarangay = e.record.get("fromBarangay");
  const reason = e.record.get("reason");
  const notes = e.record.get("notes") || "No additional notes";
  
  const incidentType = incident.get("incidentType");
  const severity = incident.get("severity");
  const description = incident.get("description");
  const reporterName = incident.get("reporterName");
  
  // Find all CDRRMO dispatchers to notify
  const cdrrmoDispatchers = $app.findRecordsByFilter("users", "role='cdrrmo_dispatcher'");
  
  if (cdrrmoDispatchers && cdrrmoDispatchers.length > 0) {
    cdrrmoDispatchers.forEach(function(dispatcher) {
      if (dispatcher.get("email")) {
        const message = new MailerMessage({
          from: {
            address: $app.settings().meta.senderAddress,
            name: $app.settings().meta.senderName
          },
          to: [{ address: dispatcher.get("email") }],
          subject: "Incident Escalation from " + fromBarangay,
          html: "<h2>Incident Escalation Alert</h2>" +
                "<p><strong>Escalated by:</strong> " + (escalatingUser.get("name") || "Unknown") + " (" + fromBarangay + ")</strong></p>" +
                "<p><strong>Incident Type:</strong> " + incidentType + "</p>" +
                "<p><strong>Severity:</strong> " + severity + "</p>" +
                "<p><strong>Reporter:</strong> " + reporterName + "</p>" +
                "<p><strong>Description:</strong> " + description + "</p>" +
                "<p><strong>Escalation Reason:</strong> " + reason + "</p>" +
                "<p><strong>Additional Notes:</strong> " + notes + "</p>" +
                "<p>Please review and take appropriate action.</p>"
        });
        
        $app.newMailClient().send(message);
      }
    });
  }
  
  e.next();
}, "escalations");