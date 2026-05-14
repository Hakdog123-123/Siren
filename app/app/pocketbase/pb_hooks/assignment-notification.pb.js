/// <reference path="../pb_data/types.d.ts" />
onRecordAfterCreateSuccess((e) => {
  // Get the assignment record with related data
  const incidentId = e.record.get("incident");
  const responderId = e.record.get("responder");
  
  // Fetch incident details
  const incident = $app.findRecordById("incidents", incidentId);
  const responder = $app.findRecordById("responders", responderId);
  
  if (!responder || !responder.get("email")) {
    e.next();
    return;
  }
  
  const incidentType = incident.get("incidentType");
  const severity = incident.get("severity");
  const barangay = incident.get("barangay");
  const description = incident.get("description");
  const instructions = e.record.get("instructions") || "No specific instructions provided";
  
  const message = new MailerMessage({
    from: {
      address: $app.settings().meta.senderAddress,
      name: $app.settings().meta.senderName
    },
    to: [{ address: responder.get("email") }],
    subject: "New Assignment: " + incidentType + " - " + severity + " Severity",
    html: "<h2>New Emergency Assignment</h2>" +
          "<p><strong>Incident Type:</strong> " + incidentType + "</p>" +
          "<p><strong>Severity:</strong> " + severity + "</p>" +
          "<p><strong>Location (Barangay):</strong> " + barangay + "</p>" +
          "<p><strong>Description:</strong> " + description + "</p>" +
          "<p><strong>Instructions:</strong> " + instructions + "</p>" +
          "<p>Please respond immediately and update your status in the system.</p>"
  });
  
  $app.newMailClient().send(message);
  e.next();
}, "assignments");