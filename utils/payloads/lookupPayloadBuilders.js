function buildStandardPartyTypesPayload() {
  return {
    IsPurged: false
  };
}
function buildJurisdictionsPayload() {
  return {
    "IsPurged": false,
    "StringId": "",
    "CompanyId": 1
};
}
    
module.exports = {
  buildStandardPartyTypesPayload,
  buildJurisdictionsPayload
};
