/**
 * VIGYAN TIRTHA SCIENCE ACADEMY - Automatic Google Form Creator & Webhook Receiver
 *
 * HOW TO USE (takes ~60 seconds):
 * 1. Go to https://script.google.com and click "New project".
 * 2. Paste this entire file into Code.gs and save.
 * 3. Set a strong secret in Project Settings -> Script Properties:
 *      Key:   GOOGLE_FORM_WEBHOOK_SECRET
 *      Value: <same random secret you put in Vercel GOOGLE_FORM_WEBHOOK_SECRET>
 * 4. Run the function `setupVigyanTirthaGoogleForm` once (authorize Google Forms & Sheets permissions).
 *    - It automatically creates the Google Form + linked Google Sheet in your Google Drive
 *      and saves the Form ID in Script Properties (`VIGYAN_TIRTHA_FORM_ID`).
 *    - Check View -> Execution log for the Form URL & Sheet URL.
 * 5. Click Deploy -> New deployment -> Type: Web app
 *      Execute as: Me
 *      Who has access: Anyone
 * 6. Copy the Web App URL and add it to Vercel & .env.local as:
 *      GOOGLE_FORM_WEBHOOK_URL=<your-web-app-url>
 *      GOOGLE_FORM_WEBHOOK_SECRET=<your-secret>
 */

var FIELD_TITLES = [
  "Registration ID",
  "Student Name",
  "Date of Birth",
  "Gender",
  "Student Mobile",
  "Parent / Guardian Name",
  "Parent / Guardian Mobile",
  "Email Address",
  "School Name",
  "Education Board",
  "Current Standard / Class",
  "Selected Subjects",
  "Learning Mode",
  "Service Location / Address",
  "Preferred Timing",
  "Preferred Days",
  "Previous Academic Performance",
  "Additional Message",
  "Course Fee (INR)",
  "Coupon Code",
  "Discount (INR)",
  "Final Paid Amount (INR)",
  "Payment Status",
  "Razorpay Payment ID",
  "Razorpay Order ID",
  "Registration Timestamp (IST)"
];

function setupVigyanTirthaGoogleForm() {
  var form = FormApp.create("Vigyan Tirtha Science Academy - Confirmed Student Admissions");
  form.setDescription(
    "Automated admission & payment records synced from https://vigyantirtha.vercel.app"
  );
  form.setCollectEmail(false);

  for (var i = 0; i < FIELD_TITLES.length; i++) {
    var title = FIELD_TITLES[i];
    if (title === "Service Location / Address" || title === "Additional Message") {
      form.addParagraphTextItem().setTitle(title);
    } else {
      form.addTextItem().setTitle(title);
    }
  }

  var targetSheetId = "1I1QURY_SoL9ogW_EkSqZtNxWJEupLeZlynEPlKrRo9U";
  var ss = SpreadsheetApp.openById(targetSheetId);
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  var props = PropertiesService.getScriptProperties();
  props.setProperty("VIGYAN_TIRTHA_FORM_ID", form.getId());
  props.setProperty("VIGYAN_TIRTHA_SHEET_ID", ss.getId());

  Logger.log("Created Google Form Edit URL: " + form.getEditUrl());
  Logger.log("Created Google Form Live URL: " + form.getPublishedUrl());
  Logger.log("Linked Google Sheet URL: " + ss.getUrl());
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    var payload = JSON.parse(raw);

    var props = PropertiesService.getScriptProperties();
    var expectedSecret = props.getProperty("GOOGLE_FORM_WEBHOOK_SECRET");
    if (!expectedSecret || payload.secret !== expectedSecret) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: false, error: "Unauthorized" })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    var formId = props.getProperty("VIGYAN_TIRTHA_FORM_ID");
    if (!formId) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: false, error: "Form not initialized. Run setupVigyanTirthaGoogleForm first." })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    var form = FormApp.openById(formId);
    var items = form.getItems();
    var formResponse = form.createResponse();
    var fields = payload.fields || {};

    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var title = item.getTitle();
      var value = fields[title] !== undefined && fields[title] !== null ? String(fields[title]) : "";
      if (!value) continue;

      if (item.getType() === FormApp.ItemType.PARAGRAPH_TEXT) {
        formResponse.withItemResponse(item.asParagraphTextItem().createResponse(value));
      } else if (item.getType() === FormApp.ItemType.TEXT) {
        formResponse.withItemResponse(item.asTextItem().createResponse(value));
      }
    }

    var submitted = formResponse.submit();

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, responseId: submitted.getId() })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err && err.message ? err.message : err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
