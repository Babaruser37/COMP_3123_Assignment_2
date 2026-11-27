const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employee.controller');
const pictureController = require('../controllers/picture.controller');
const verifyToken = require('../middleware/auth.middleware');
const uploadPicture = require('../middleware/upload.middleware');
const {
  validateEmployee,
  validateEmployeeParamId,
  validateEmployeeQueryId,
  validateEmployeeSearch
} = require('../validators/validator');

router.use(verifyToken);

router.get('/employees', validateEmployeeSearch, employeeController.getEmployees);
router.post('/employees', validateEmployee, employeeController.createEmployee);
router.get('/employees/:eid/picture', validateEmployeeParamId, pictureController.getPicture);
router.post('/employees/:eid/picture', validateEmployeeParamId, pictureController.requireOwner, uploadPicture, pictureController.uploadPicture);
router.get('/employees/:eid', validateEmployeeParamId, employeeController.getEmployeeById);
router.put('/employees/:eid', validateEmployeeParamId, validateEmployee, employeeController.updateEmployee);
router.delete('/employees', validateEmployeeQueryId, employeeController.deleteEmployee);
router.delete('/employees/:eid', validateEmployeeParamId, employeeController.deleteEmployee);

module.exports = router;