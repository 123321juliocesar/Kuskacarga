import { CatalogoService } from '../services/catalogo.service';
import { endpoint, listing, listingId } from './base.controller';
import { empty } from '../dtos/common.dto';
import { disponibilidadDto, empresaDto, productoDto, transportistaDto, vehiculoDto } from '../dtos/catalogo.dto';
const s = new CatalogoService();
export const controller = {
    get_productos: listing((a, p) => s.productos(a, p)),
    post_productos: endpoint(productoDto, (a, b, id) => s.createProducto(a, b), 201),
    get_empresas: listing((a, p) => s.empresas(a, p)),
    post_empresas: endpoint(empresaDto, (a, b, id) => s.createEmpresa(a, b), 201),
    post_empresas_id_aprobar: endpoint(empty, (a, b, id) => s.approveEmpresa(a, id), 200),
    get_transportistas: listing((a, p) => s.transportistas(a, p)),
    post_transportistas: endpoint(transportistaDto, (a, b, id) => s.createTransportista(a, b), 201),
    post_transportistas_id_aprobar: endpoint(empty, (a, b, id) => s.approveTransportista(a, id), 200),
    get_vehiculos: listing((a, p) => s.vehiculos(a, p)),
    post_vehiculos: endpoint(vehiculoDto, (a, b, id) => s.createVehiculo(a, b), 201),
    post_vehiculos_id_aprobar: endpoint(empty, (a, b, id) => s.approveVehiculo(a, id), 200),
    get_vehiculos_id_disponibilidad: listingId((a, id, p) => s.disponibilidad(a, id, p)),
    post_vehiculos_id_disponibilidad: endpoint(disponibilidadDto, (a, b, id) => s.createDisponibilidad(a, id, b), 201),
};
