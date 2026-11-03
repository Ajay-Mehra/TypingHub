const Publication = require('../models/CertificatePassagePublication');
const {CATEGORY,isReservedPassage,validateBank} = require('../utils/certificateBank');
const {createBankRevisionController} = require('./generalPracticeRevisionController');
const controller = createBankRevisionController({Publication,CATEGORY,isReservedPassage,validateBank,
  format:'typinghub-certificate-revision-v1',minPassages:30,publicationId:'certificate',bankId:'certificate-assessment'});
module.exports = {certificatePassageRevision:controller.applyRevision,exportCertificateBank:controller.exportRevision};
