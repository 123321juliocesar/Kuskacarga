import { ViajeService } from '../services/viaje.service';
import { endpoint, listing, listingId } from './base.controller';
import { empty } from '../dtos/common.dto';
import { asignarDto, estadoViajeDto, programarDto, viajeDto } from '../dtos/viaje.dto';
const s = new ViajeService();
export const controller = {
    get_viajes: listing((a, p) => s.list(a, p)),
    get_viajes_id: endpoint(empty, (a, b, id) => s.detail(a, id), 200),
    post_viajes: endpoint(viajeDto, (a, b, id) => s.create(a, b), 201),
    post_viajes_id_cargas: endpoint(asignarDto, (a, b, id) => s.assign(a, id, b.pedido_id), 201),
    post_viajes_id_consolidar: endpoint(empty, (a, b, id) => s.fill(a, id), 200),
    post_viajes_id_programar: endpoint(programarDto, (a, b, id) => s.program(a, id, b), 200),
    post_viajes_id_estado: endpoint(estadoViajeDto, (a, b, id) => s.change(a, id, b), 200),
    post_cargas_id_recojo: endpoint(empty, (a, b, id) => s.pickup(a, id), 200),
};
