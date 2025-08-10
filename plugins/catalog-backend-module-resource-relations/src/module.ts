import {
  coreServices,
  createBackendModule,
} from '@backstage/backend-plugin-api';
import { catalogProcessingExtensionPoint } from '@backstage/plugin-catalog-node/alpha';
import { ResourceRelationsProcessor } from './processor/ResourceRelationsProcessor';

export const catalogModuleResourceRelations = createBackendModule({
  pluginId: 'catalog',
  moduleId: 'resource-relations',
  register(reg) {
    reg.registerInit({
      deps: {
        catalog: catalogProcessingExtensionPoint,
        logger: coreServices.logger,
        config: coreServices.rootConfig,
     },
      async init({ catalog, logger, config }) {
        logger.info('Hello World!');
        const mappings = (config.getOptionalConfigArray('resourceRelations.mappings') ?? [])
            .map(c => ({ type: c.getString('type'), inverse: c.getOptionalString('inverse') }));

        mappings.forEach((mapping) => {
            logger.info(mapping.type)
        });
        catalog.addProcessor(new ResourceRelationsProcessor(logger, mappings));
      },
    });
  },
});
