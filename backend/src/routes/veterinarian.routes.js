const { Router } = require('express');
const veterinarianController = require('../controllers/veterinarian.controller');
const validate = require('../middlewares/validate');
const { authenticate, authorize } = require('../middlewares/auth');
const { idParamSchema } = require('../validators/common.validator');
const {
    createVeterinarianSchema,
    updateVeterinarianSchema,
    listVeterinariansQuerySchema,
} = require('../validators/veterinarian.validator');

const router = Router();

router.use(authenticate);

router.get('/', validate(listVeterinariansQuerySchema, 'query'), veterinarianController.list);
router.get('/:id', validate(idParamSchema, 'params'), veterinarianController.getById);

router.post(
    '/',
    authorize('ADMIN'),
    validate(createVeterinarianSchema),
    veterinarianController.create
);
router.patch(
    '/:id',
    authorize('ADMIN'),
    validate(idParamSchema, 'params'),
    validate(updateVeterinarianSchema),
    veterinarianController.update
);
router.delete(
    '/:id',
    authorize('ADMIN'),
    validate(idParamSchema, 'params'),
    veterinarianController.remove
);

module.exports = router;