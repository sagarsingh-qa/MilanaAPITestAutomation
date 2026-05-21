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

module.exports = {
  buildSaveClientPayload,
  buildCaseInformationPayload,
  buildCaseFactsPayload,
  buildInsertCaseAttorneysPayload,
  buildInsertCaseJudgePayload,
  buildInsertCaseStandardPartyPayload,
  buildCloneCasePayload,
  buildNatureOfSuitLookUpPayload
};
