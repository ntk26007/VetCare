const { Router } = require('express');
const treatmentController = require('../controllers/treatment.controller');
const validate = require('../middlewares/validate');
const { authenticate, authorize } = require('../middlewares/auth');
const { idParamSchema } = require('../validators/common.validator');
const {
    createTreatmentSchema,
    updateTreatmentSchema,
    listTreatmentsQuerySchema,
} = require('../validators/treatment.validator');

const router = Router();

router.use(authenticate);

router.get('/', validate(listTreatmentsQuerySchema, 'query'), treatmentController.list);
router.get('/:id', validate(idParamSchema, 'params'), treatmentController.getById);

router.post(
    '/',
    authorize('ADMIN'),
    validate(createTreatmentSchema),
    treatmentController.create
);
router.patch(
    '/:id',
    authorize('ADMIN'),
    validate(idParamSchema, 'params'),
    validate(updateTreatmentSchema),
    treatmentController.update
);
router.delete(
    '/:id',
    authorize('ADMIN'),
    validate(idParamSchema, 'params'),
    treatmentController.remove
);

module.exports = router;