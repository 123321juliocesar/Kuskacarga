import { IAService } from '../services/ia.service';
import { endpoint, listing, listingId } from './base.controller';
import { empty } from '../dtos/common.dto';
import { interpretarDto, recomendacionDto } from '../dtos/ia.dto';
const s = new IAService();
export const controller = {
    post_ia_interpretar: endpoint(interpretarDto, (a, b, id) => s.interpretar(a, b), 201),
    get_ia_interpretaciones: listing((a, p) => s.list(a, p)),
    post_ia_interpretaciones_id_rechazar: endpoint(empty, (a, b, id) => s.reject(a, id), 200),
    get_recomendaciones: listing((a, p) => s.recommendations(a, p)),
    post_recomendaciones_generar: endpoint(recomendacionDto, (a, b, id) => s.recommend(a, b), 201),
    post_recomendaciones_id_publicar: endpoint(empty, (a, b, id) => s.publish(a, id), 200),
};
