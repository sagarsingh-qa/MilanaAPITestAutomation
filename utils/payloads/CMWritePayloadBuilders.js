function buildSaveClientPayload(uniqueId) {
  return {
    clientName: "Test Client " + uniqueId,
    clientId: uniqueId,
    clientStatusSysId: -1089,
    clientNotes: "Created via API automation test",
    inActionType: "I",
    standardPartySysId: 1,
    clientSysId: 1,
    standardPartyId: "R234",
    closeAllMatters: false,
    warnNewMatter: false,
    inUSerSysId: -1,
    companyId: 1
  };
}

function buildCaseInformationPayload(uniqueExtension, index = 0) {
  // Generate a formatted date in the format DMMYYYY (e.g., 6102025 for October 6, 2025)
  const today = new Date();
  const day = today.getDate(); // Day of the month (1-31)
  const month = today.getMonth() + 1; // Month (1-12)
  const year = today.getFullYear(); // Full year (e.g., 2025)
  
  // Create formatted timestamp: DMMYYYY (e.g., 6102025)
  const formattedTimestamp = `${day}${month}${year}`;
  
  // Keep case ID fixed as per requirement
  const fixedCaseId = `${formattedTimestamp}.1`;
  
  return {
    willDocketAndEventsUpdate: false,
    caseId: fixedCaseId, // Fixed case ID for all records with formatted date
    caseExtention: uniqueExtension, // Only the extension changes to ensure uniqueness
    clientSysId: 440524,
    inMatterSysID: 2005418,
    caseLocationSysId: 352,
    divisionSysId: 0,
    caseSummaryNavigationUrl: null,
    crJurisdictionID: "$IL:10TH",
    inActionType: "I",
    caseSysId: 0,
    isCustomCourtRuleSet: false,
    caseTitle: `API Bulk Test Case ${index + 1} - ${formattedTimestamp}`, // Unique title with index and formatted date
    courtCaseNumber: null,
    jurisdiction: 7082,
    docketingOfficeSysId: null,
    docketDirectEnabled: false,
    inStatusSysId: 1,
    inUserSysID: -1,
    companyId: 1,
    returnCode: 0,
    milanaDefaultCaseCustomField2: "DefaultValue for FieldID: 2",
    milanaDefaultCaseCustomField5: 92,
    milanaDefaultCaseCustomField4: "001",
    milanaDefaultCaseCustomField9: 94,
    milanaDefaultCaseCustomField11: "41,42",
    milanaDefaultCaseCustomField1: "MY"
  };
}

function buildCaseFactsPayload(savedCaseSysId) {
  return {
    areaOfLawSysId: 558,
    caseTypeSysId: 1015,
    caseSysId: savedCaseSysId,
    companyId: 1,
    caseNotes: "<p>QA API Test for Case Facts</p>",
    dateClosed: null,
    dateFiled: "",
    dateOpen: "Mon Sep 01 2025",
    dispositionDate: "",
    departmentSysId: 0,
    description: "Test for Case Facts API through Test Automation",
    referenceNumber: "",
    inActionSysId: 0,
    inStatusSysId: 1,
    inUserSysID: -2,
    isHighImportance: true,
    natureOfSuit: 8107,
    CauseOfAction: null,
    saveDMSFilePath: false,
    clearDMSFilePath: false,
    milanaDefaultCaseCustomField10: null,
    milanaDefaultCaseCustomField6: null
  };
}

function buildInsertCaseAttorneysPayload(savedCaseSysId, attySysId, attorneyId) {
  return {
    attorneys: [
      {
        inSysId: attySysId,
        attorneySysId: attySysId,
        attySysId: attySysId,
        attorneyId: attorneyId,
        attyId: null,
        attorneyName: "autoattorney",
        attyName: "autoattorney",
        atInit: null,
        attorneyEmail: "sagar.aderant@gmail.com",
        attyEmail: null,
        alDesc: null,
        attorneyTypeSysId: 11505,
        attyTypeSysId: 11505,
        attorneyType: "Billing Attorney",
        attyTypeDesc: "Billing Attorney",
        attyNetworkAlias: "AAT",
        attyExchangeAlias: null,
        createUser: -1,
        createDate: "2023-04-13T08:56:58.9",
        companyId: 99,
        officeSysId: 10413,
        officeId: "01",
        officeDescription: "New York",
        officeDesc: "New York",
        purgeId: false,
        titleDesc: "Senior Partner",
        titleSysId: 2768,
        attorneyGroupSysId: 0,
        locationSysId: 284,
        caseLocSysId: 284,
        busyStatus: "Tentative",
        doNotNotify: false,
        doNotEmail: false,
        cc: null,
        roleSysId: null,
        role: null,
        status: "Active",
        statusDesc: "Active",
        comments: "",
        inActionType: "I",
        dpDept: null,
        colorCode: "9f75e9",
        attyGroupDesc: null,
        attyCalendarColor: null,
        atComment: null
      }
    ],
    CompanyId: 1,
    IsEfiledDocumentAlertsEnabled: true,
    inUserSysId: -2,
    CaseSysId: savedCaseSysId,
    IsCaseOnlyUpdate: false
  };
}
function buildInsertCaseJudgePayload(savedCaseSysId, judgeSysId) {
  return {
    JudgesList: [
      {
        judgeName: "Automation Judge",
        judgeNotes: "Test Notes",
        status: "Active",
        judgeId: 18585,
        caseSysId: 0,
        companyId: 0,
        createDate: null,
        judgeSysId: judgeSysId,
        isPrimary: false,
        isJudgeOnCase: false,
        judgeTypeSysId: 0,
        inActionType: "I",
        isExists: true
      }
    ],
    CompanyId: 1,
    CaseSysId: savedCaseSysId,
    InUserSysId: -2
  };
}
function buildInsertCaseStandardPartyPayload(savedCaseSysId, standardPartySysId, standardPartyTypeSysId) {
  return {
    standardParties: [
        {
            standardPartySysId: standardPartySysId,
            standardPartyId: "15",
            name: "Automation Standard Party",
            notes: null,
            // Using companyId 1 to match other write operations; 99 caused failures in QA.
            companyId: 1,
            dateOpen: null,
            inActionType: "I",
            comments: "Plaintiff",
            standardPartyTypeSysId: standardPartyTypeSysId,
            isRepresent: true,
            dateOpened: null,
            standardPartyName: "Automation Standard Party",
            isExists: true,
            inSysId: standardPartySysId
        }
    ],
    CompanyId: 1,
    CaseSysId: savedCaseSysId,
    InUserSysId: -2
  };
}

function buildCloneCasePayload(randomSize, savedCaseSysId) {
  return {
    caseId: "12082025.1",
    caseExtention: randomSize,
    clientSysId: 440525,
    matterSysID: 2005426,
    caseLocationSysId: 284,
    caseSysId: 0,
    caseTitle: "API Case For Test Clone Case",
    caseDescription: "Test for Clone Case API through Test Automation",
    courtCaseNumber: null,
    jurisdiction: 1000,
    courtRuleSetId: "$AL:13TH",
    docketDirectEnabled: false,
    statusSysId: 3,
    caseTypeSysId: 1015,
    sourceCaseSysId: savedCaseSysId,
    inUserSysID: -1,
    companyId: 1,
    returnCode: 0,
    judgeSysIds: "18585",
    docketSysIds: "",
    eventSysIds: "",
    attachmentSysIds: "",
    udfieldsRequest: []
  };
}

function buildNatureOfSuitLookUpPayload() {
  return {
    IsPurged: false,
    CompanyId: 1
  };  
}


/*** July  ***/
function buildSaveDocketInformationPayload(savedCaseSysId, options = {}) {
  const {
    triggerDate = new Date(Date.now() + 24 * 60 * 60 * 1000), // default: tomorrow
    docketTitle = `Date of trial. Docket2AP.${Date.now()}`,
    keyCode = "$TR",
    keyCodeDescription = "Date of trial.",
    caseLocSysId = 352,
    companyId = 1,
    inUserSysId = -1,
    docketGroupID = "cdfa0e20-07fd-8ac5-7afd-8c86bdd2f46d"
  } = options;

  const triggerDateString = triggerDate instanceof Date ? triggerDate.toDateString() : triggerDate;

  return {
    "CaseSysId": savedCaseSysId,
    "crJurisdictionID": "$IL:24THWA",
    "keyCode": keyCode,
    "DocketTitle": docketTitle,
    "inDocumentNumber": null,
    "TriggerDate": triggerDateString,
    "DateTypeSysId": null,
    "inStatusSysID": 1,
    "inPriority": 1,
    "CaseLocSysId": caseLocSysId,
    "CompanyId": companyId,
    "inUserSysId": inUserSysId,
    "isCustomCourtRuleSet": false,
    "InActionType": "I",
    "inBarcode": "",
    "DocketSysId": 0,
    "keyCodeDescription": keyCodeDescription,
    "docketGroupID": docketGroupID,
    "purgeId": false,
    "isTriggerEventOnly": false,
    "isTriggerDateModified": false,
    "isDocketFact": false,
    "MilanaDefaultDocketCustomField1": "Text1",
    "MilanaDefaultDocketCustomField2": "2",
    "MilanaDefaultDocketCustomField3": null,
    "MilanaDefaultDocketCustomField4": "4",
    "MilanaDefaultDocketCustomField5": "181",
    "MilanaDefaultDocketCustomField6": "140",
    "MilanaDefaultDocketCustomField7": "191",
    "MilanaDefaultDocketCustomField8": "194",
    "MilanaDefaultDocketCustomField9": "134,135",
    "MilanaDefaultDocketCustomField10": "184,185",
    "MilanaDefaultDocketCustomField11": "171,172",
    "MilanaDefaultDocketCustomField12": "195,198,199"
  };
}

function buildSendEmailPayload(emailAddress) {
  const defaultRecipient = "attorney1@alncorp.net";
  const recipient = (emailAddress || "").trim() || defaultRecipient;
  const additionalCcRecipients = ["bharat.kannikanti@aderant.com", "kannikantibharat@gmail.com"];
  const ccRecipients = [recipient, ...additionalCcRecipients].join("|");

  return {
    "fromMail": "MilanaDocketing_DoNotReply@aderant.com",
    "attachment": "",
    "body": "<html><head></head><body><p><strong>Docketing Advisory Notice</strong></p><p>Please email to abc@aderant.com for any questions</p><p>&nbsp;</p><p><br><strong>Case Name : </strong>AutoCaseAPI1</p><p><strong>Case ID : </strong>1104.1A-1020</p><p><br>We have added the following critical dates to your calendar:</p><p>&nbsp;</p><p><strong>Events List:</strong> </p><div><table border=\"0\" cellpadding=\"3\" cellspacing=\"3\"><tbody><tr><td><strong>Event Date</strong></td><td>08-14-2026</td></tr><tr><td><strong>Authority</strong></td><td>SCR 222(f)(5)</td></tr><tr><td><strong>Calculation</strong></td><td>Count backward 60 calendar days, if this date lands on a non-court day move the date backward to the previous court day.</td></tr><tr><td><strong>Event Description</strong></td><td>Re case subject to SCR 222: LCD to file request pursuant to SCR 216. SCR 222(f)(5)</td></tr></tbody></table><hr><table border=\"0\" cellpadding=\"3\" cellspacing=\"3\"><tbody><tr><td><strong>Event Date</strong></td><td>09-16-2026</td></tr><tr><td><strong>Authority</strong></td><td>SCR 202</td></tr><tr><td><strong>Calculation</strong></td><td>Count backward 28 calendar days, if this date lands on a non-court day move the date backward to the previous court day.</td></tr><tr><td><strong>Event Description</strong></td><td>RDR: If evidence depo to be taken within 21 days of trial, a discovery depo is not permitted unless parties stipulate or Crt orders otherwise. SCR 202</td></tr></tbody></table><hr><table border=\"0\" cellpadding=\"3\" cellspacing=\"3\"><tbody><tr><td><strong>Event Date</strong></td><td>09-30-2026</td></tr><tr><td><strong>Authority</strong></td><td>SCR 237(a)</td></tr><tr><td><strong>Calculation</strong></td><td>Count backward 14 calendar days, if this date lands on a non-court day move the date backward to the previous court day.</td></tr><tr><td><strong>Event Description</strong></td><td>RDR: Service of subpoena BMAIL may be proved prima facie by a return receipt showing delivery to witness or agent of witness by certified or registered mail at least 7 days b/f date appearance is required, and an affidavit showing mailing was prepaid and was addressed to witness, restricted delivery, with check or money order for fee and mileage enclosed. SCR 237(a)</td></tr></tbody></table><hr><table border=\"0\" cellpadding=\"3\" cellspacing=\"3\"><tbody><tr><td><strong>Event Date</strong></td><td>10-09-2026</td></tr><tr><td><strong>Authority</strong></td><td>CCP 2-403(b)</td></tr><tr><td><strong>Calculation</strong></td><td>Count backward 5 calendar days, if this date lands on a non-court day move the date backward to the previous court day.</td></tr><tr><td><strong>Event Description</strong></td><td>Re action consisting of wages due or to become due: LCD to give written NTC of pendency of action. CCP 2-403(b)</td></tr></tbody></table><hr><table border=\"0\" cellpadding=\"3\" cellspacing=\"3\"><tbody><tr><td><strong>Event Date</strong></td><td>10-13-2026</td></tr><tr><td><strong>Authority</strong></td><td>Policy for Extended Media Coverage, 4.0(d)(ii), (e), Appendix C</td></tr><tr><td><strong>Calculation</strong></td><td>Count backward 1 calendar day, if this date lands on a non-court day move the date backward to the previous court day.</td></tr><tr><td><strong>Event Description</strong></td><td>RDR re trial where extended media coverage requested: Witness may file objection or make oral objection to extended media coverage prior to testifying and as soon as practicable. NTC to be provided to requestor, Crt media liaison, all counsel of record, and parties appearing without counsel. Policy for Extended Media Coverage, 4.0(d)(ii), (e), Appendix C</td></tr></tbody></table><hr><table border=\"0\" cellpadding=\"3\" cellspacing=\"3\"><tbody><tr><td><strong>Event Date</strong></td><td>10-14-2026</td></tr><tr><td><strong>Authority</strong></td><td>Set by Court</td></tr><tr><td><strong>Calculation</strong></td><td>Does not have its own calculation and falls on the date you provide.</td></tr><tr><td><strong>Event Description</strong></td><td>Date of trial. Set by Court</td></tr></tbody></table><hr></div><p></p><p>&nbsp;</p><p>Custom Message Text added&nbsp;</p><p><strong>Docket Date:</strong> 10-14-2026</p><p>&nbsp;</p><p>&nbsp;</p><p><strong>Court Case:</strong> </p><p>Docket title <b>Date of trial. Docket1AP</b></p></body></html>",
    "ToMail": recipient,
    "subject": "Docketing Advisory : 1104.1A-1020,   Date of trial. Docket1AP for  10-14-2026",
    "BccMail": recipient,
    "CCMail": ccRecipients,
    "senderUserEmail": "ppalle@alncorp.com",
    "senderUserName": "Preetham PalleQA",
    "emailSource": 9
  };
}



  
function buildSaveDocketEventsPayload(savedDocketSysId, options = {}) {
  const today = new Date();
  const twoDaysLater = new Date(today);
  twoDaysLater.setDate(today.getDate() + 2);

  const toDateString = (d) => d.toISOString().split('T')[0];

  const {
    startDateObj = toDateString(today),
    endDateObj = toDateString(twoDaysLater),
    locationSysId = 352,
    eventTypeId = "MA250",
    caption = `AutoTestEvent_${Date.now()}`,
    shortName = `AutoTestEvent_${Date.now()}`,
    statusSysId = 1,
    companyId = 1,
    inUserSysId = -2
  } = options;

  return {
    "Events": [
      {
        "InAction": "I",
        "EventId": 1,
        "EventSysId": 0,
        "StartDateObj": startDateObj,
        "EndDateObj": endDateObj,
        "LocationSysId": locationSysId,
        "EventTypeId": eventTypeId,
        "NoticeTypeId": null,
        "InPlace": null,
        "Caption": caption,
        "ShortName": shortName,
        "CourtId": null,
        "StatusSysId": statusSysId,
        "IsOnFirmCalendar": false,
        "IsAllDay": true,
        "UID": null,
        "Priority": 1,
        "IncludeReminders": true,
        "NodeParent": 0,
        "NodeLevel": 0,
        "isManualDateOverride": false,
        "isManualTimeOverride": false,
        "JudgeSysId": null,
        "JudgeTypeSysId": null,
        "MilanaDefaultEventCustomField1": null,
        "MilanaDefaultEventCustomField2": null,
        "MilanaDefaultEventCustomField3": null,
        "MilanaDefaultEventCustomField4": null,
        "MilanaDefaultEventCustomField5": "175",
        "MilanaDefaultEventCustomField6": null,
        "MilanaDefaultEventCustomField7": null,
        "MilanaDefaultEventCustomField8": null,
        "MilanaDefaultEventCustomField9": null,
        "MilanaDefaultEventCustomField10": "25",
        "MilanaDefaultEventCustomField11": null,
        "MilanaDefaultEventCustomField12": "103"
      }
    ],
    "CompanyId": companyId,
    "DocketSysID": savedDocketSysId,
    "Entity": "event",
    "isEventFact": false,
    "InUserSysID": inUserSysId,
    "NewEventSysId": 0,
    "isReminder": true
  };
}


function buildSaveEventPayload(savedDocketSysId, options = {}) {
  // --- Configurable options (override via the options object) ---
  const {
    primaryEventDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // default: 7 days from now
    locationSysId = 352,
    courtId = "$IL:24THWA",
    companyId = 1,
    inUserSysId = -2
  } = options;

  // --- Date helpers ---
  // Converts a Date to the API-expected format: YYYY-MM-DDTHH:MM:SS
  const toDateTimeString = (d) => {
    const date = d instanceof Date ? d : new Date(d);
    return date.toISOString().split('T')[0] + 'T00:00:00';
  };

  // Returns a new Date that is `days` calendar days before the given date
  const subtractDays = (date, days) => {
    const result = new Date(date);
    result.setDate(result.getDate() - days);
    return result;
  };

  // Ensure primaryEventDate is a Date object
  const trialDate = primaryEventDate instanceof Date ? primaryEventDate : new Date(primaryEventDate);

  // Pre-compute each event's date (calendar days back from the trial date)
  const eventDates = {
    d0:  toDateTimeString(trialDate),                    // trial date itself (primary event)
    d1:  toDateTimeString(subtractDays(trialDate,  1)),  // 1 day before
    d5:  toDateTimeString(subtractDays(trialDate,  5)),  // 5 days before
    d14: toDateTimeString(subtractDays(trialDate, 14)),  // 14 days before
    d28: toDateTimeString(subtractDays(trialDate, 28)),  // 28 days before
    d60: toDateTimeString(subtractDays(trialDate, 60)),  // 60 days before
  };

  // --- buildEvent helper ---
  // Merges shared event defaults with the unique fields for each event.
  // Only fields that differ per event need to be passed in.
  const buildEvent = ({ eventId, text, rule, uniqueFormulaId, calcSummary, eventTypeId, date, isPrimary = false, keyCode = null }) => ({
    EventSysId: 0,
    EventId: eventId,
    Priority: 1,
    LocationSysId: locationSysId,
    ShortName: text,
    Caption: text,
    Description: text,
    Rule: rule,
    CourtId: courtId,
    IsOnFirmCalendar: false,
    NodeLevel: isPrimary ? 0 : 1,              // 0 = root/primary, 1 = derived child event
    IsCustomCourtRuleSet: false,
    parentFormulaId: isPrimary ? "" : "IL:CCP-00007",
    uniqueFormulaId,
    isPrimaryKeyEvent: isPrimary,
    isManualDateOverride: false,
    isManualTimeOverride: false,
    calculationSummary: calcSummary,
    EventTypeId: eventTypeId,
    StatusSysId: 1,
    JudgeSysId: null,
    IncludeReminders: true,
    IsUserRuleSet: false,
    InAction: "I",
    DocketSysId: savedDocketSysId,
    IsAllDay: true,
    NodeParent: 0,
    StartDateObj: date,
    EndDateObj: date,
    keyCode,
  });

  // --- Event definitions (only the fields unique to each event) ---
  // Shared fields (LocationSysId, CourtId, DocketSysId, etc.) are applied by buildEvent above.
  const events = [
    buildEvent({
      eventId: 1,
      text: "Date of trial.",
      rule: "Set by Court",
      uniqueFormulaId: "IL:CCP-00007",
      calcSummary: "Does not have its own calculation and falls on the date you provide.",
      eventTypeId: "$TR",
      date: eventDates.d0,
      isPrimary: true,
      keyCode: "$TR",
    }),
    buildEvent({
      eventId: 6,
      text: "Reminder re trial where extended media coverage requested: Witness may file objection or make oral objection to extended media coverage prior to testifying and as soon as practicable. Notice to be provided to requestor, court media liaison, all counsel of record, and parties appearing without counsel.",
      rule: "Policy for Extended Media Coverage, 4.0(d)(ii), (e), Appendix C",
      uniqueFormulaId: "IL:CCP-00464",
      calcSummary: "Count backward 1 calendar day, if this date lands on a non-court day move the date backward to the previous court day.",
      eventTypeId: "$TR",
      date: eventDates.d1,
    }),
    buildEvent({
      eventId: 4,
      text: "Re action consisting of wages due or to become due: Last court day to give written notice of pendency of action.",
      rule: "CCP 2-403(b)",
      uniqueFormulaId: "IL:CCP-00008",
      calcSummary: "Count backward 5 calendar days, if this date lands on a non-court day move the date backward to the previous court day.",
      eventTypeId: "$NTC",
      date: eventDates.d5,
    }),
    buildEvent({
      eventId: 3,
      text: "Reminder: Service of subpoena by mail may be proved prima facie by a return receipt showing delivery to witness or agent of witness by certified or registered mail at least 7 days before date appearance is required, and an affidavit showing mailing was prepaid and was addressed to witness, restricted delivery, with check or money order for fee and mileage enclosed.",
      rule: "SCR 237(a)",
      uniqueFormulaId: "IL:CCP-00102",
      calcSummary: "Count backward 14 calendar days, if this date lands on a non-court day move the date backward to the previous court day.",
      eventTypeId: "$TR",
      date: eventDates.d14,
    }),
    buildEvent({
      eventId: 2,
      text: "Reminder: If evidence deposition to be taken within 21 days of trial, a discovery deposition is not permitted unless parties stipulate or court orders otherwise.",
      rule: "SCR 202",
      uniqueFormulaId: "IL:CCP-00099",
      calcSummary: "Count backward 28 calendar days, if this date lands on a non-court day move the date backward to the previous court day.",
      eventTypeId: "$DI",
      date: eventDates.d28,
    }),
    buildEvent({
      eventId: 5,
      text: "Re case subject to SCR 222: Last court day to file request pursuant to SCR 216.",
      rule: "SCR 222(f)(5)",
      uniqueFormulaId: "IL:CCP-00400",
      calcSummary: "Count backward 60 calendar days, if this date lands on a non-court day move the date backward to the previous court day.",
      eventTypeId: "$DI",
      date: eventDates.d60,
    }),
  ];

  // --- Top-level payload ---
  return {
    Events: events,
    CompanyId: companyId,
    DocketSysID: savedDocketSysId,
    Entity: "docket",
    InUserSysID: inUserSysId,
    activateDocket: true,
    OmittedEvents: []
  };
}

module.exports = {
  buildSaveClientPayload,
  buildCaseInformationPayload,
  buildCaseFactsPayload,
  buildInsertCaseAttorneysPayload,
  buildInsertCaseJudgePayload,
  buildInsertCaseStandardPartyPayload,
  buildCloneCasePayload,
  buildNatureOfSuitLookUpPayload,
  buildSaveDocketInformationPayload,
  buildSendEmailPayload,
  buildSaveDocketEventsPayload,
  buildSaveEventPayload 
};
