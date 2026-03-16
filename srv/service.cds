using my.company as db from '../db/Datamodel';

service PurchaseApproval @(path: 'PurchaseApproval'){
    entity Requests as projection on db.Requests;

    action sendforapproval(
        requestid : Integer
     ) returns String;

  action approveRequest(
  requestid : Integer,
  status    : String
) returns String;
}