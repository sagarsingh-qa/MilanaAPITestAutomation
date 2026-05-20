function buildAttorneySearchPayload(attorneyname) {
  return {
    SearchCode: attorneyname,
    attorneys_Filter: "All",
    PurgeID: false,
    EntitySysID: 23709941,
    EntityType: 3
};
}

function buildSaveCalendarAttorney(attySysId) {
  return {
    actionType: "I",
    attySysId: attySysId
    }
  };

  function buildGetAttorneyGroupAttorneys(attorneyGroupSysID) {
    return [
      attorneyGroupSysID
    ];
  };

  function buildGetAttorneyGroupList()
  {
    return {
    purgeId: false,
    pageIndex: 0,
    pageSize: 100,
    sortColumn: "atty_group_desc",
    sortOrder: "asc",
    searchValue: ""
   };
  }
module.exports = {
  buildAttorneySearchPayload,
  buildSaveCalendarAttorney,
  buildGetAttorneyGroupAttorneys,
  buildGetAttorneyGroupList
};