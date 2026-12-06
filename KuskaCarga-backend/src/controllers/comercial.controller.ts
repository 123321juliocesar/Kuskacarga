import { ComercialService } from '../services/comercial.service';
import { endpoint, listing, listingId } from './base.controller';
import { empty } from '../dtos/common.dto';
import { ahorroDto, demandaDto, matchingDto, ofertaDto, updateOfertaDto } from '../dtos/comercial.dto';
const s = new ComercialService();
export const controller = {
    get_ofertas: listing((a, p) => s.ofertas(a, p)),
    post_ofertas: endpoint(ofertaDto, (a, b, id) => s.createOferta(a, b), 201),
    patch_ofertas_id: endpoint(updateOfertaDto, (a, b, id) => s.updateOferta(a, id, b), 200),
    post_ofertas_id_cancelar: endpoint(empty, (a, b, id) => s.cancelOffer(a, id), 200),
    get_demandas: listing((a, p) => s.demandas(a, p)),
    post_demandas: endpoint(demandaDto, (a, b, id) => s.createDemanda(a, b), 201),
    post_demandas_id_cancelar: endpoint(empty, (a, b, id) => s.cancelDemand(a, id), 200),
    get_coincidencias: listing((a, p) => s.coincidencias(a, p)),
    post_coincidencias_generar: endpoint(matchingDto, (a, b, id) => s.generate(b.limite), 201),
    post_coincidencias_id_aceptar: endpoint(empty, (a, b, id) => s.accept(a, id), 200),
    post_coincidencias_id_rechazar: endpoint(empty, (a, b, id) => s.reject(a, id), 200),
    get_pedidos: listing((a, p) => s.pedidos(a, p)),
    post_pedidos_id_cancelar: endpoint(empty, (a, b, id) => s.cancelPedido(a, id), 200),
    patch_pedidos_id_costo_individual: endpoint(ahorroDto, (a, b, id) => s.costo(a, id, b), 200),
    get_ahorros: listing((a, p) => s.ahorro(a, p)),
};
