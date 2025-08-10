import {
  CatalogProcessor,
  processingResult,
  CatalogProcessorEmit,
} from '@backstage/plugin-catalog-node';
import { LoggerService } from '@backstage/backend-plugin-api';
import { getCompoundEntityRef, parseEntityRef } from '@backstage/catalog-model';

export class ResourceRelationsProcessor implements CatalogProcessor {
  constructor(
    private readonly logger: LoggerService,
    private readonly mappings: { type: string; inverse?: string }[],
  ) {}
  getProcessorName(): string {
    return 'ResourceRelationsProcessor';
  }

  async postProcessEntity(entity: any, _loc: any, emit: CatalogProcessorEmit) {
    if (entity.kind?.toLowerCase() !== 'resource') return entity;
    const source = getCompoundEntityRef(entity);
    const rels = entity.spec?.relations ?? [];

    for (const r of rels) {
      this.logger.info(`receive type: ${r.type}, target: ${r.target}`)
      if (!r.type || !r.targetRef) continue;
      let target;
      try {
        target = parseEntityRef(r.targetRef);
      } catch {
        this.logger.warn(`Invalid targetRef ${r.targetRef}`);
        continue;
      }

      emit(processingResult.relation({ source, type: r.type, target }));
      const m = this.mappings.find(mapping => mapping.type === r.type);
      if (m?.inverse)
        emit(
          processingResult.relation({
            source: target,
            type: m.inverse,
            target: source,
          }),
        );
    }
    return entity;
  }
}
